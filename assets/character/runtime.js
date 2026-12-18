const { openGraphics } = (() => {
// The CPU prepares the bone texture. WebGL 2 runs the original material shaders,
// including MToon, multisampling, the full texture chain and scene lighting.
const isWindows =
  /^Win/i.test(navigator.userAgentData?.platform || '') ||
  /^Win/i.test(navigator.platform || '') ||
  /Windows NT/i.test(navigator.userAgent);

async function loadGeometry() {
  if (typeof WebAssembly !== 'object') return null;
  try {
    const url = new URL('./geometry.wasm?v=144', import.meta.url);
    const response = await fetch(url, { credentials: 'omit' });
    if (!response.ok) return null;
    // This works on static hosts even without an explicit WASM MIME type.
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
    const kernel = instance.exports;
    if (kernel.scale(100, 100, 200, 4096, 1000000) !== 2) return null;
    return kernel;
  } catch {
    // A restricted browser can continue with the original Three.js math.
    return null;
  }
}

function bindSkeletons(root, kernel) {
  if (!kernel) return;
  const storage = kernel.memory.buffer;
  const capacity = Math.floor(storage.byteLength / 320);
  const seen = new WeakSet();

  function install(skeleton) {
    if (seen.has(skeleton)) return;
    seen.add(skeleton);
    const n = skeleton.bones.length;
    if (!n || n > capacity || skeleton.bones.some(bone => !bone)) return;

    // Views share one scratch area. Each update completes synchronously and
    // copies the result to that skeleton before another skeleton can use it.
    const length = n * 16;
    const world = new Float64Array(storage, 0, length);
    const inverse = new Float64Array(storage, 128 * n, length);
    const product = new Float32Array(storage, 256 * n, length);
    const nativeUpdate = skeleton.update;
    let check = true;

    skeleton.update = function updatePalette() {
      if (this.bones.length !== n) {
        this.update = nativeUpdate;
        return nativeUpdate.call(this);
      }
      for (let i = 0; i < n; i++) {
        world.set(this.bones[i].matrixWorld.elements, i * 16);
        inverse.set(this.boneInverses[i].elements, i * 16);
      }
      kernel.palette(0, 128 * n, 256 * n, n);
      if (check) {
        // Validate the very first pose of each new set of bones against
        // the original implementation before allowing the kernel to take over.
        nativeUpdate.call(this);
        for (let i = 0; i < length; i++) {
          if (product[i] !== this.boneMatrices[i]) {
            this.update = nativeUpdate;
            return;
          }
        }
        check = false;
        return;
      }
      this.boneMatrices.set(product);
      if (this.boneTexture) this.boneTexture.needsUpdate = true;
    };
  }

  function bind() {
    root.traverse(object => {
      if (object.isSkinnedMesh && object.skeleton) install(object.skeleton);
    });
  }
  bind();
  return bind;
}

// A detached drawing surface on supported Windows browsers holds the working
// frame. Only a completed GPU bitmap is presented. No CPU image conversion.
function openSurface(canvas) {
  const options = {
    alpha: true,
    antialias: true,
    powerPreference: isWindows ? 'default' : 'high-performance',
    failIfMajorPerformanceCaveat: false
  };
  if (
    isWindows &&
    typeof OffscreenCanvas === 'function' &&
    typeof OffscreenCanvas.prototype.transferToImageBitmap === 'function'
  ) {
    try {
      const probe = document.createElement('canvas').getContext('bitmaprenderer');
      if (probe) {
        const surface = new OffscreenCanvas(canvas.width, canvas.height);
        const gl = surface.getContext('webgl2', options);
        if (gl && !gl.isContextLost()) {
          const display = canvas.getContext('bitmaprenderer');
          if (display) return { gl, surface, display };
        }
      }
    } catch {
      // Some browsers implement OffscreenCanvas for 2D contexts only.
    }
  }
  try {
    return { gl: canvas.getContext('webgl2', options), surface: canvas, display: null };
  } catch {
    throw Error('WEBGL2_UNAVAILABLE');
  }
}

function openGraphics(T, canvas, report) {
  const { gl, surface, display } = openSurface(canvas);
  if (!gl || gl.isContextLost()) throw Error('WEBGL2_UNAVAILABLE');
  const viewport = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const limit = Math.min(
    gl.getParameter(gl.MAX_TEXTURE_SIZE),
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    viewport[0],
    viewport[1]
  );
  if (limit < 1024 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 2048) {
    throw Error('WEBGL2_UNAVAILABLE');
  }

  const renderer = new T.WebGLRenderer({ canvas: surface, context: gl, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;

  let disposed = false;
  let paused = false;
  let losses = 0;
  let timer = 0;
  let redraw = true;
  let shaderError = false;
  let firstFrame = true;
  let bindClothing;
  let kernel = null;
  const pending = loadGeometry();
  canvas.dataset.presentation = display ? 'bitmap' : 'direct';
  canvas.dataset.renderer = 'webgl2';
  renderer.debug.onShaderError = () => {
    shaderError = true;
  };

  function stop() {
    if (disposed) return;
    paused = true;
    clearTimeout(timer);
    // Never recreate graphics contexts in a failure loop.
    report('unavailable');
  }

  function pause(event) {
    event?.preventDefault();
    if (paused || disposed) return;
    paused = true;
    canvas.dataset.graphicsState = 'paused';
    if (++losses > 1) return stop();
    timer = setTimeout(stop, 12000);
  }

  function resume() {
    if (disposed || !paused || gl.isContextLost()) return;
    clearTimeout(timer);
    // Three.js reinitializes its WebGL resources on the same context first.
    // Keep the camera, lighting, clothing, gesture and current spell intact.
    shaderError = false;
    firstFrame = redraw = true;
    paused = false;
    canvas.dataset.graphicsState = 'restoring';
  }

  surface.addEventListener('webglcontextlost', pause);
  surface.addEventListener('webglcontextrestored', resume);

  return {
    renderer,

    async attach(root) {
      let timeout;
      kernel = await Promise.race([
        pending,
        new Promise(resolve => {
          timeout = setTimeout(() => resolve(null), 1200);
        })
      ]);
      clearTimeout(timeout);
      bindClothing = bindSkeletons(root, kernel);
      canvas.dataset.geometry = kernel ? 'wasm' : 'native';
    },

    bindClothing() {
      bindClothing?.();
    },

    get paused() {
      if (!disposed && !paused && gl.isContextLost()) pause();
      return disposed || paused;
    },

    needsFrame() {
      const requested = redraw;
      redraw = false;
      return requested;
    },

    resize(w, h, edge, area) {
      const scale = kernel
        ? kernel.scale(w, h, edge, limit, area)
        : Math.min(edge / h, limit / w, limit / h, Math.sqrt(area / (w * h)));
      const width = Math.round(w * scale);
      const height = Math.round(h * scale);
      if (surface.width !== width || surface.height !== height) {
        renderer.setSize(width, height, false);
      }
    },

    present(scene, camera, validate = false) {
      if (paused || disposed || gl.isContextLost()) return false;
      renderer.render(scene, camera);
      if (gl.isContextLost()) return false;
      if (validate) {
        // Synchronize a small portion of the real multisampled drawing buffer.
        // Opaque torso pixels rule out a successful but blank shader pass.
        const w = gl.drawingBufferWidth;
        const h = gl.drawingBufferHeight;
        if (!w || !h) throw Error('Graphics initialization failed');
        const rw = Math.max(1, Math.floor(w * 0.08));
        const rh = Math.max(1, Math.floor(h * 0.18));
        const pixels = new Uint8Array(rw * rh * 4);
        gl.readPixels(
          Math.floor((w - rw) / 2), Math.floor((h - rh) / 2),
          rw, rh, gl.RGBA, gl.UNSIGNED_BYTE, pixels
        );
        if (gl.isContextLost()) return false;
        let coverage = 0;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i] > 127) coverage++;
        }
        if (coverage < rw * rh * 0.05) throw Error('Graphics initialization failed');
      }
      if (shaderError || ((firstFrame || validate) && gl.getError() !== gl.NO_ERROR)) {
        throw Error('Graphics initialization failed');
      }
      if (display) {
        const bitmap = surface.transferToImageBitmap();
        if (gl.isContextLost()) {
          bitmap.close();
          return false;
        }
        if (canvas.width !== bitmap.width) canvas.width = bitmap.width;
        if (canvas.height !== bitmap.height) canvas.height = bitmap.height;
        display.transferFromImageBitmap(bitmap);
      }
      if (firstFrame) canvas.dataset.graphicsState = 'ready';
      firstFrame = false;
      return true;
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      clearTimeout(timer);
      surface.removeEventListener('webglcontextlost', pause);
      surface.removeEventListener('webglcontextrestored', resume);
      renderer.dispose();
    }
  };
}
  return { openGraphics };
})();

import * as T from './vendor/three/build/three.module.js';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from './vendor/three-vrm/three-vrm.module.js';
import { createPose, fade } from './Animation/pose.js?v=144';
import { wardrobeFor, tuneSurfaces } from './Algorithms/wardrobe.js?v=144';
import { assetBytes, releaseBytes } from './Algorithms/assets.js?v=144';
import { clampViewTilt, orbitPosition, orbitUp } from './Algorithms/view.js';
import { makeSeminar } from './Clothing/seminar.js';
import { makeRegalia } from './Clothing/regalia.js';
import { duration as durations } from './Animation/actions.js?v=144';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const degrees = Math.PI / 180;

export async function createCharacter(
  canvas, source, visible, report, bytes, chosen, profile, startup
) {
  canvas.style.visibility = 'hidden';
  let failed = false;
  function unavailable() {
    if (failed) return;
    failed = true;
    report('unavailable');
  }
  const graphics = openGraphics(T, canvas, unavailable);
  const { renderer } = graphics;
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12),
    scene = new T.Scene(),
    turn = new T.Group();
  const soft = new T.HemisphereLight(0xfffaff, 0xc7c4d5, 1.32),
    key = new T.DirectionalLight(0xfff6ee, 1.72),
    rim = new T.DirectionalLight(0xc9ddff, 0.82);
  key.position.set(-2, 3, 5);
  rim.position.set(4, 2, -4);
  scene.add(soft, key, rim, turn);
  const load = new GLTFLoader().register(p => new VRMLoaderPlugin(p));
  const model = async () => {
    const data = await assetBytes(source, bytes, 'high');
    const gltf = await load.parseAsync(data, new URL('.', source).href);
    releaseBytes(source);
    const vrm = gltf.userData.vrm;
    if (!vrm || gltf.parser.json.extras.saviRig !== profile) throw Error('Unknown avatar rig');
    VRMUtils.rotateVRM0(vrm);
    const { materials } = tuneSurfaces(vrm.scene, renderer);
    for (const m of materials) {
      if (m.isOutline || !m.color) continue;
      if (/_HAIR/.test(m.name)) {
        m.color.multiply(new T.Color(2.01, 1.2, 0.66));
        if (m.shadeColorFactor) m.shadeColorFactor.multiply(new T.Color(1.04, 0.88, 0.73));
      }
      if (/_SKIN/.test(m.name)) m.color.multiply(new T.Color(0.955, 0.813, 0.737));
    }
    turn.add(vrm.scene);
    turn.updateMatrixWorld(true);
    const wardrobe = wardrobeFor(vrm, renderer, canvas, profile);
    await wardrobe.wear(chosen);
    return {
      vrm,
      wardrobe
    };
  };
  // Do not upload the large ceremonial textures for an unrelated outfit.
  let academic;
  let preparing;
  let outfitRequest = 0;
  async function prepareRegalia() {
    if (academic) return;
    if (!preparing) {
      preparing = makeRegalia(turn, renderer).finally(() => {
        preparing = null;
      });
    }
    academic = await preparing;
  }
  const [{ vrm, wardrobe }] = await Promise.all([
    model(),
    chosen.id === 'doctoral' ? prepareRegalia() : null,
    assetBytes(new URL('./Clothing/' + chosen.file, import.meta.url), chosen.bytes, 'high')
  ]).catch(error => {
    graphics.dispose();
    throw error;
  });
  await graphics.attach(turn);
  if (failed) {
    graphics.dispose();
    throw Error('WEBGL2_UNAVAILABLE');
  }
  const rig = createPose(vrm, turn),
    seminar = makeSeminar(turn),
    smile = [];
  vrm.scene.traverse(o => {
    const i = o.morphTargetDictionary?.Fcl_MTH_Fun;
    if (Number.isInteger(i)) smile.push([o, i]);
  });
  let disposed = false,
    dirty = true,
    raf = 0,
    previous = 0,
    clock = 0,
    blinkAt = 3.85,
    blink = 0;
  let yaw = 0,
    pitch = 0,
    roll = 0,
    quality = 'auto',
    action = 'idle',
    start = 0,
    duration = 0,
    direction = 1;
  let stagedEntrance = null;
  let verifying = null;

  function releaseEntrance() {
    stagedEntrance?.fx.dispose();
    stagedEntrance = null;
  }

  let cast = null,
    castId = 0,
    loadingSpell = false,
    priorPose = '',
    lastSize = '',
    lastPhase = '',
    lastAlpha = 1;
  let gaze = [0, 0],
    target = [0, 0];
  const updateView = (p, r) => {
    [pitch, roll] = clampViewTilt(p, r);
    dirty = true;
  };
  const setRotation = value => {
    yaw = ((value % 360) + 360) % 360;
    dirty = true;
  };
  const setLighting = value => {
    soft.intensity = 1.32 * value;
    key.intensity = 1.72 * value;
    rim.intensity = 0.82 * value;
    dirty = true;
  };
  const setGaze = (x = 0, y = 0) => {
    target = [clamp(x, -1, 1), clamp(y, -1, 1)];
    if (!x && !y) gaze = [0, 0];
    dirty = true;
  };

  function play(name, options = {}) {
    action = name;
    start = clock;
    duration = options.duration ?? durations[name] ?? 0;
    direction = options.direction || 1;
    canvas.dataset.action = name;
    dirty = true;
  }

  function alpha(value) {
    if (lastAlpha === value) return;
    lastAlpha = value;
    // Composite the single finished RGBA frame, including face, clothes and accessories.
    canvas.style.opacity = String(value);
  }

  function cancelCast() {
    ++castId;
    loadingSpell = false;
    cast?.fx.dispose();
    cast = null;
    lastPhase = '';
    alpha(1);
    dirty = true;
  }

  async function performCast(spec, events) {
    if (cast || loadingSpell || disposed) return;
    if (events.arrivalOnly) alpha(0);
    play('idle');
    setGaze();
    const id = castId;
    loadingSpell = true;
    try {
      const module = await spec.load();
      if (disposed || id !== castId) return;
      const prepared = events.arrivalOnly && stagedEntrance?.module === module;
      const fx = prepared ? stagedEntrance.fx : await module.prepare(canvas, scene);
      if (prepared) stagedEntrance = null;
      if (disposed || id !== castId) {
        fx.dispose();
        return;
      }
      cast = {
        module,
        events,
        fx,
        elapsed: events.arrivalOnly ? module.transfer : 0,
        moved: !!events.arrivalOnly
      };
      dirty = true;
    } catch (e) {
      if (id === castId) {
        cancelCast();
        events.finish();
        console.warn('Could not prepare the effect', e);
      }
    } finally {
      if (id === castId) loadingSpell = false;
    }
  }
  // A wide transparent stage gives hands clearance without expanding the hit target.
  function resize(w, h) {
    const key = [w, h, devicePixelRatio, quality, !!cast].join('/');
    if (lastSize === key) return;
    lastSize = key;
    const dpr = Math.max(1, devicePixelRatio || 1);
    const edge =
      quality === 'native'
        ? h * dpr
        : quality === '4k'
          ? 3840
          : quality === '2k'
            ? 2048
            : Math.min(cast ? 1100 : 1440, h * Math.max(2.25, dpr));
    graphics.resize(w, h, edge, quality === '4k' ? 12582912 : 6291456);
    canvas.dataset.quality = quality;
    dirty = true;
  }
  const point = new T.Vector3(),
    worldGrip = new T.Vector3();

  function render(now) {
    if (disposed || failed) return;
    if (!verifying) raf = requestAnimationFrame(tick);
    if (graphics.paused) {
      previous = 0;
      return;
    }
    if (graphics.needsFrame()) {
      previous = 0;
      lastSize = '';
      dirty = true;
    }
    const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
    previous = now;
    if (!verifying && (document.hidden || !visible())) {
      previous = 0;
      return;
    }
    const w = verifying?.width || canvas.clientWidth,
      h = verifying?.height || canvas.clientHeight;
    if (!w || !h) return;
    clock += Math.max(0, dt);
    const t = clock - start;
    if (action !== 'idle' && t >= duration) play('idle');
    if (clock > blinkAt + 0.21) blinkAt = clock + 3.7 + Math.random() * 1.9;
    const lid =
      fade(clock, blinkAt, blinkAt + 0.082) * (1 - fade(clock, blinkAt + 0.09, blinkAt + 0.21));
    const change = Math.abs(gaze[0] - target[0]) + Math.abs(gaze[1] - target[1]);
    if (change > 1e-4) {
      const lag = 1 - Math.exp(-dt * 10);
      gaze = gaze.map((v, i) => v + (target[i] - v) * lag);
      dirty = true;
    }
    resize(w, h);
    if (!dirty && !cast && action === 'idle' && lid === blink) return;
    let state = null,
      age = 0,
      view = 1;
    if (cast) {
      // Advance on rendered, visible frames. Tab suspension, slow hardware
      // and a busy main thread cannot skip the gathering or return phases.
      age = Math.min(cast.module.duration, cast.elapsed);
      cast.elapsed += Math.max(0, dt);
      state = cast.module.pose(age, cast.events.direction);
      if (!cast.moved && age >= cast.module.transfer) {
        alpha(0);
        cast.moved = true;
        cast.events.relocate();
      }
      if (lastPhase !== state.phase) {
        lastPhase = state.phase;
        cast.events.onPhase(state.phase);
      }
      view = 1 - state.view;
      if (age >= cast.module.duration) {
        const end = cast.events.finish;
        cancelCast();
        end();
        state = null;
        view = 1;
      }
    }
    const frameKey = [action, wardrobe.current, ...gaze].join(',');
    if (dirty || cast || action !== 'idle' || frameKey !== priorPose) {
      const body = rig.apply({
        key: action,
        time: t,
        duration,
        direction,
        gaze,
        spell: state,
        book: ['doctoral', 'seminar'].includes(wardrobe.current)
      });
      priorPose = frameKey;
      turn.rotation.y = body.yaw + (T.MathUtils.euclideanModulo(yaw + 180, 360) - 180) * degrees * view;
      turn.position.y = body.lift;
      seminar.update(body, wardrobe.current === 'seminar', state?.book ?? 1);
      academic?.update(body, wardrobe.current === 'doctoral', state?.book ?? 1);
      const hh = 0.984 + Math.abs(Math.sin(roll * view * degrees)) * 0.03;
      camera.left = (-hh * w) / h;
      camera.right = (hh * w) / h;
      camera.top = hh;
      camera.bottom = -hh;
      camera.position.set(...orbitPosition(0.918, 5, pitch * view));
      camera.up.set(...orbitUp(pitch * view, roll * view));
      camera.lookAt(0, 0.918, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      turn.updateMatrixWorld(true);
      vrm.humanoid.update();
      turn.updateMatrixWorld(true);
      if (state) {
        const rect = verifying || canvas.getBoundingClientRect();
        worldGrip.copy(body.joints.grip).applyMatrix4(turn.matrixWorld);
        point.copy(worldGrip).project(camera);
        const center = rect.left + rect.width / 2,
          ground = rect.top + rect.height * (0.5 + 0.918 / (hh * 2));
        cast.fx.draw(age, state, {
          worldGrip,
          x: center,
          y: ground,
          H: (rect.height * 1.792) / (2 * hh),
          grip: [center + (point.x * rect.width) / 2, rect.top + (0.5 - 0.5 * point.y) * rect.height],
          direction: cast.events.direction
        });
        if (!verifying) {
          cast.fx.reveal?.();
          alpha(state.opacity);
        }
      }
    }
    blink = lid;
    vrm.expressionManager?.setValue('blink', Math.max(lid, state?.eyes || 0));
    vrm.expressionManager?.setValue('relaxed', 0.14);
    vrm.expressionManager?.update();
    for (const [o, i] of smile) o.morphTargetInfluences[i] = 0.68;
    if (!graphics.present(scene, camera, Boolean(verifying))) {
      previous = 0;
      dirty = true;
      return;
    }
    if (verifying) return true;
    dirty = false;
    canvas.dataset.complete = 'true';
    canvas.style.visibility = 'visible';
  }
  // Test the actual rig on its final graphics context. No visible clock,
  // transfer callback, layout change or welcome message is consumed here.
  async function checkStartup() {
    const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const check = async label => {
      canvas.dataset.preflight = label;
      for (;;) {
        await nextFrame();
        if (failed || disposed) throw Error('WEBGL2_UNAVAILABLE');
        if (graphics.paused) continue;
        dirty = true;
        const ok = render(0);
        await nextFrame();
        if (ok && !graphics.paused) return;
      }
    };

    verifying = startup.bounds();
    if (!verifying.width || !verifying.height) throw Error('Graphics initialization failed');
    await check('model');
    if (startup.entrance) {
      const module = await startup.entrance.load();
      const fx = await module.prepare(canvas, scene, true);
      stagedEntrance = { module, fx };
      cast = {
        module,
        fx,
        events: { direction: 1, onPhase() {} },
        elapsed: 3.68,
        moved: true
      };
      await check('entrance');
      cast.elapsed = 4.52;
      await check('wand');
      fx.conceal();
      cast = null;
    }

    // Exercise the first post-arrival pose and book before exposing controls.
    action = 'wave';
    start = -0.82;
    duration = durations.wave;
    await check('wave');
    action = 'idle';
    previous = clock = start = duration = 0;
    lastPhase = priorPose = '';
    await check('rest');
    verifying = null;
    dirty = true;
    canvas.dataset.preflight = 'passed';
  }

  const api = {
    get ready() {
      return !disposed;
    },
    get rotation() {
      return yaw;
    },
    get tilt() {
      return pitch;
    },
    get roll() {
      return roll;
    },
    get action() {
      return cast || loadingSpell ? 'teleport' : action;
    },
    get outfit() {
      return wardrobe.current;
    },
    setGaze,
    setLighting,
    setRotation,
    setViewTilt: updateView,
    setQuality(mode) {
      quality = mode;
      dirty = true;
    },
    setTilt(v) {
      updateView(v, roll);
    },
    setRoll(v) {
      updateView(pitch, v);
    },
    rotateBy(v) {
      setRotation(yaw + v);
    },
    tiltBy(v) {
      updateView(pitch + v, roll);
    },
    tiltViewBy(p, r) {
      updateView(pitch + p, roll + r);
    },
    play,
    cast: performCast,
    releaseEntrance,
    async wear(item) {
      const ticket = ++outfitRequest;
      if (item.id === 'doctoral') await prepareRegalia();
      if (disposed || ticket !== outfitRequest) return false;
      const ok = await wardrobe.wear(item);
      if (ok && !disposed) graphics.bindClothing();
      dirty = true;
      return ok;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelCast();
      releaseEntrance();
      wardrobe.dispose();
      academic?.dispose();
      seminar.dispose();
      VRMUtils.deepDispose(vrm.scene);
      graphics.dispose();
    }
  };

  function tick(now) {
    try {
      render(now);
    } catch (e) {
      if (graphics.paused) {
        dirty = true;
        previous = 0;
        return;
      }
      if (cast && !/Graphics initialization failed/.test(String(e))) {
        const finish = cast.events.finish;
        cancelCast();
        finish();
        console.warn('Effect ended early', e);
      } else {
        cancelAnimationFrame(raf);
        unavailable();
      }
    }
  }
  if (startup) {
    try {
      await checkStartup();
    } catch (error) {
      if (cast?.fx === stagedEntrance?.fx) cast = null;
      api.dispose();
      canvas.dataset.preflight = 'failed';
      throw error;
    }
  }
  raf = requestAnimationFrame(tick);
  return api;
}
