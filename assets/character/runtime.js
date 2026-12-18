import * as T from './vendor/three/build/three.module.js';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from './vendor/three-vrm/three-vrm.module.js';
import { createPose, fade } from './Animation/pose.js?v=142';
import { wardrobeFor, tuneSurfaces } from './Algorithms/wardrobe.js?v=142';
import { assetBytes, releaseBytes } from './Algorithms/assets.js';
import { clampViewTilt, orbitPosition, orbitUp } from './Algorithms/view.js';
import { makeSeminar } from './Clothing/seminar.js';
import { makeRegalia } from './Clothing/regalia.js';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const degrees = Math.PI / 180;
import { duration as durations } from './Animation/actions.js?v=142';

export async function createCharacter(canvas, source, visible, report, bytes, chosen, profile) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: false
  });
  if (!gl || gl.isContextLost()) throw Error('WEBGL2_UNAVAILABLE');
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true
  });
  canvas.style.visibility = 'hidden';
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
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
  // A separate outfit's 4K fabric and book must never block the default avatar.
  let academic = null, pendingRegalia = null, selection = 0;
  let disposed = false;
  async function prepareRegalia() {
    if (!pendingRegalia) {
      pendingRegalia = makeRegalia(turn, renderer).then(layer => {
        if (disposed) {
          layer.dispose();
          return;
        }
        layer.set.visible = false;
        academic = layer;
      }).catch(error => {
        pendingRegalia = null;
        throw error;
      });
    }
    await pendingRegalia;
  }
  const [{ vrm, wardrobe }] = await Promise.all([
    model(),
    chosen.id === 'doctoral' ? prepareRegalia() : null,
    assetBytes(new URL('./Clothing/' + chosen.file, import.meta.url), chosen.bytes, 'high')
  ]);
  const rig = createPose(vrm, turn),
    seminar = makeSeminar(turn),
    smile = [];
  vrm.scene.traverse(o => {
    const i = o.morphTargetDictionary?.Fcl_MTH_Fun;
    if (Number.isInteger(i)) smile.push([o, i]);
  });
  let dirty = true,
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
      const fx = await module.prepare(canvas, scene);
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
  // Read GPU limits only on a live context, including after an asynchronous
  // download. A lost context may return null instead of viewport dimensions.
  let limit = 0;
  function measureLimit() {
    const vp = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
    if (!vp || gl.isContextLost()) return 0;
    return Math.min(renderer.capabilities.maxTextureSize,
      gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), vp[0], vp[1]);
  }

  // A transparent copy of a fully drawn resting pose covers brief GPU outages.
  // Never read pixels back every frame or enable preserveDrawingBuffer.
  let still = null, stillKey = '', pendingKey = '', stableAt = 0;
  let suspended = false, failures = 0;
  function rememberPose(now) {
    if (cast || loadingSpell || lastAlpha !== 1 || blink > 0.01 || action !== 'idle') return;
    const key = [wardrobe.current, yaw, pitch, roll, soft.intensity, lastSize].join('/');
    if (key === stillKey) return;
    if (pendingKey !== key) {
      pendingKey = key;
      stableAt = now + 250;
    }
    if (still && stillKey.startsWith(wardrobe.current + '/') && now < stableAt) return;
    try {
      const next = document.createElement('canvas');
      next.className = 'scholar-still';
      next.hidden = true;
      next.setAttribute('aria-hidden', 'true');
      const scale = Math.min(1, 1024 / Math.max(canvas.width, canvas.height));
      next.width = Math.max(1, Math.round(canvas.width * scale));
      next.height = Math.max(1, Math.round(canvas.height * scale));
      const copy = next.getContext('2d');
      if (!copy) return;
      copy.drawImage(canvas, 0, 0, next.width, next.height);
      if (gl.isContextLost()) return;
      still?.remove();
      still = next;
      canvas.after(still);
      stillKey = key;
    } catch {
      // Snapshot support is optional. Keep the live renderer running.
      stillKey = key;
    }
  }

  function pause() {
    suspended = true;
    previous = 0;
    cancelAnimationFrame(raf);
    raf = 0;
    if (still) {
      canvas.style.visibility = 'hidden';
      still.style.opacity = String(lastAlpha);
      still.hidden = false;
    }
  }

  function resume() {
    if (disposed || gl.isContextLost()) return;
    suspended = false;
    previous = failures = limit = 0;
    lastSize = '';
    dirty = true;
    if (!raf) raf = requestAnimationFrame(tick);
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
    const scale = Math.min(
      edge / h,
      limit / w,
      limit / h,
      Math.sqrt((quality === '4k' ? 12582912 : 6291456) / (w * h))
    );
    const width = Math.round(w * scale), height = Math.round(h * scale);
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
    else renderer.setViewport(0, 0, width, height);
    canvas.dataset.quality = quality;
    dirty = true;
  }
  const point = new T.Vector3(),
    worldGrip = new T.Vector3();

  function render(now) {
    if (disposed || suspended) return;
    if (gl.isContextLost()) return pause();
    if (!limit) limit = measureLimit();
    if (!limit) return;
    const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
    previous = now;
    if (document.hidden || !visible()) {
      previous = 0;
      return;
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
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
        const rect = canvas.getBoundingClientRect();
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
        alpha(state.opacity);
      }
    }
    blink = lid;
    vrm.expressionManager?.setValue('blink', Math.max(lid, state?.eyes || 0));
    vrm.expressionManager?.setValue('relaxed', 0.14);
    vrm.expressionManager?.update();
    for (const [o, i] of smile) o.morphTargetInfluences[i] = 0.68;
    renderer.render(scene, camera);
    if (gl.isContextLost()) return pause();
    failures = 0;
    dirty = false;
    rememberPose(now);
    if (still && !still.hidden) still.hidden = true;
    if (canvas.dataset.complete !== 'true') canvas.dataset.complete = 'true';
    if (canvas.style.visibility !== 'visible') canvas.style.visibility = 'visible';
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
    get hasStill() {
      return Boolean(still);
    },
    onContextLost: pause,
    onContextRestored: resume,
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
    async wear(item) {
      const order = ++selection;
      if (item.id === 'doctoral') await prepareRegalia();
      if (disposed || order !== selection) return false;
      const ok = await wardrobe.wear(item);
      dirty = true;
      return ok;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelCast();
      wardrobe.dispose();
      academic?.dispose();
      still?.remove();
      seminar.dispose();
      VRMUtils.deepDispose(vrm.scene);
      renderer.dispose();
    }
  };

  function tick(now) {
    raf = 0;
    try {
      render(now);
    } catch (e) {
      if (gl.isContextLost()) return pause();
      previous = 0;
      dirty = true;
      if (cast) {
        const finish = cast.events.finish;
        cancelCast();
        finish();
        console.warn('Effect ended early', e);
      } else if (++failures >= 3) {
        // Bound non-context failures. A later real restore can restart this loop.
        pause();
        console.error('Avatar rendering failed', e);
        report(e);
      }
    } finally {
      if (!disposed && !suspended && !raf) raf = requestAnimationFrame(tick);
    }
  }
  raf = requestAnimationFrame(tick);
  return api;
}
