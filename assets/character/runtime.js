const { softwareRenderer } = (() => {
// Orthographic CPU rasterizer for the live VRM scene. The animation system owns
// the skeleton, morph weights and camera in both rendering modes.
function softwareRenderer(T, canvas) {
  const context = canvas.getContext('2d', { alpha: true, willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D unavailable');

  const textures = new WeakMap();
  const work = new WeakMap();
  const view = new T.Matrix4();
  const world = new T.Matrix4();
  const bone = new T.Matrix4();
  const normal = new T.Matrix3();
  const color = new T.Color();
  const queue = [];
  let frame, depth, width, height;
  let light = 1;

  function setSize(w, h) {
    if (width === w && height === h) return;
    width = canvas.width = w;
    height = canvas.height = h;
    frame = context.createImageData(w, h);
    depth = new Float32Array(w * h);
  }

  // Keep the original asset intact. Cache a CPU sampling copy only for visible
  // surfaces. Weak keys let discarded wardrobe images be collected.
  function texture(map) {
    const source = map?.image;
    if (!source?.width || !source.height) return null;
    let tex = textures.get(source);
    if (tex) return tex;
    const scale = Math.min(1, 1024 / Math.max(source.width, source.height));
    const copy = document.createElement('canvas');
    const w = Math.max(1, Math.round(source.width * scale));
    const h = Math.max(1, Math.round(source.height * scale));
    copy.width = w;
    copy.height = h;
    const ctx = copy.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, 0, 0, w, h);
    tex = { w, h, data: ctx.getImageData(0, 0, w, h).data };
    copy.width = copy.height = 1;
    textures.set(source, tex);
    return tex;
  }

  // Combine bind transforms once per joint. Vertex positions and normals
  // can then be skinned directly in world space without allocating vectors.
  function palette(mesh, record) {
    const skin = mesh.skeleton;
    if (!skin) return null;
    if (!record.bones) record.bones = new Float32Array(skin.bones.length * 16);
    const matrices = record.bones;
    world.multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse);
    for (let i = 0; i < skin.bones.length; i++) {
      bone.multiplyMatrices(world, skin.bones[i].matrixWorld);
      bone.multiply(skin.boneInverses[i]).multiply(mesh.bindMatrix);
      bone.toArray(matrices, i * 16);
    }
    return matrices;
  }

  function project(mesh) {
    const g = mesh.geometry;
    const { position, normal: normals, skinWeight, skinIndex } = g.attributes;
    let record = work.get(mesh);
    if (!record) {
      record = { vertices: new Float32Array(position.count * 4) };
      work.set(mesh, record);
    }
    const values = record.vertices;
    const bones = palette(mesh, record);
    const mat = mesh.matrixWorld.elements;
    const nm = normal.getNormalMatrix(mesh.matrixWorld).elements;
    const vp = view.elements;
    const active = [];
    const targets = g.morphAttributes.position;
    if (targets) {
      for (let i = 0; i < targets.length; i++) {
        const weight = mesh.morphTargetInfluences[i];
        if (weight) active.push({ target: targets[i], weight });
      }
    }
    const range = g.drawRange;
    const start = range.start;
    const end = Math.min(g.index?.count ?? position.count, start + range.count);
    const indices = g.index?.array;
    // The VRM uses several indexed primitives sharing full vertex arrays.
    // Visit only the vertices referenced by this primitive.
    if (!record.stamps) record.stamps = new Uint32Array(position.count);
    const stamps = record.stamps;
    const stamp = record.stamp = (record.stamp || 0) + 1;
    for (let k = start; k < end; k++) {
      const i = indices ? indices[k] : k;
      if (stamps[i] === stamp) continue;
      stamps[i] = stamp;
      const px = position.getX(i), py = position.getY(i), pz = position.getZ(i);
      let x = px, y = py, z = pz;
      for (let m = 0; m < active.length; m++) {
        const { target, weight } = active[m];
        x += (target.getX(i) - (g.morphTargetsRelative ? 0 : px)) * weight;
        y += (target.getY(i) - (g.morphTargetsRelative ? 0 : py)) * weight;
        z += (target.getZ(i) - (g.morphTargetsRelative ? 0 : pz)) * weight;
      }
      const nx = normals?.getX(i) || 0;
      const ny = normals?.getY(i) || 0;
      const nz = normals?.getZ(i) || 0;
      let a = 0, b = 0, c = 0, u = 0, v = 0, w = 0;
      if (bones) {
        for (let j = 0; j < 4; j++) {
          const weight = skinWeight.getComponent(i, j);
          if (!weight) continue;
          const n = skinIndex.getComponent(i, j) * 16;
          a += weight * (bones[n] * x + bones[n + 4] * y + bones[n + 8] * z + bones[n + 12]);
          b += weight * (bones[n + 1] * x + bones[n + 5] * y + bones[n + 9] * z + bones[n + 13]);
          c += weight * (bones[n + 2] * x + bones[n + 6] * y + bones[n + 10] * z + bones[n + 14]);
          u += weight * (bones[n] * nx + bones[n + 4] * ny + bones[n + 8] * nz);
          v += weight * (bones[n + 1] * nx + bones[n + 5] * ny + bones[n + 9] * nz);
          w += weight * (bones[n + 2] * nx + bones[n + 6] * ny + bones[n + 10] * nz);
        }
      } else {
        a = mat[0] * x + mat[4] * y + mat[8] * z + mat[12];
        b = mat[1] * x + mat[5] * y + mat[9] * z + mat[13];
        c = mat[2] * x + mat[6] * y + mat[10] * z + mat[14];
        u = nm[0] * nx + nm[3] * ny + nm[6] * nz;
        v = nm[1] * nx + nm[4] * ny + nm[7] * nz;
        w = nm[2] * nx + nm[5] * ny + nm[8] * nz;
      }
      const at = 4 * i;
      values[at] = width * (0.5 + 0.5 * (vp[0] * a + vp[4] * b + vp[8] * c + vp[12]));
      values[at + 1] = height * (0.5 - 0.5 * (vp[1] * a + vp[5] * b + vp[9] * c + vp[13]));
      values[at + 2] = vp[2] * a + vp[6] * b + vp[10] * c + vp[14];
      const length = Math.sqrt(u * u + v * v + w * w) || 1;
      const key = Math.max(0, (-0.324 * u + 0.487 * v + 0.811 * w) / length);
      const rim = Math.max(0, (0.696 * u + 0.174 * v - 0.696 * w) / length);
      values[at + 3] = (0.76 + 0.26 * key + 0.1 * rim + 0.04 * v / length) * light;
    }
    return values;
  }

  function surface(mesh, material, group) {
    if (!material?.visible || material.isOutline || material.opacity <= 0) return;
    const g = mesh.geometry;
    const start = Math.max(g.drawRange.start, group?.start || 0);
    const end = Math.min(
      g.index?.count ?? g.attributes.position.count,
      g.drawRange.start + g.drawRange.count,
      group ? group.start + group.count : Infinity
    );
    if (start >= end) return;
    const map = g.attributes.uv ? material.map : null;
    const tex = texture(map);
    if (map?.matrixAutoUpdate) map.updateMatrix();
    color.copy(material.color || { r: 1, g: 1, b: 1 });
    if (material.emissive) {
      const gain = material.emissiveIntensity ?? 1;
      color.r += gain * material.emissive.r;
      color.g += gain * material.emissive.g;
      color.b += gain * material.emissive.b;
    }
    color.convertLinearToSRGB();
    queue.push({
      mesh,
      material,
      start,
      end,
      tex,
      map,
      r: color.r,
      g: color.g,
      b: color.b,
      order: (material.transparent ? 10000 : 0) + mesh.renderOrder
    });
  }

  // Screen-space barycentric weights are exact for the orthographic camera.
  // A per-pixel depth test resolves fingers, hair, clothing and book overlap.
  function draw(batch, vertices) {
    const { mesh, material, start, end, tex, map, r, g, b } = batch;
    const index = mesh.geometry.index?.array;
    const uv = mesh.geometry.attributes.uv;
    const pixels = frame.data;
    const cutoff = Math.max(1, material.alphaTest * 255);
    const transform = map?.matrix.elements;
    const repeatX = map?.wrapS === T.RepeatWrapping;
    const repeatY = map?.wrapT === T.RepeatWrapping;
    const winding = mesh.matrixWorld.determinant() < 0 ? -1 : 1;
    for (let i = start; i + 2 < end; i += 3) {
      const j = index ? index[i] : i;
      const k = index ? index[i + 1] : i + 1;
      const l = index ? index[i + 2] : i + 2;
      const A = j * 4, B = k * 4, C = l * 4;
      const ax = vertices[A], ay = vertices[A + 1];
      const bx = vertices[B], by = vertices[B + 1];
      const cx = vertices[C], cy = vertices[C + 1];
      const abx = bx - ax, aby = by - ay;
      const acx = cx - ax, acy = cy - ay;
      const area = abx * acy - aby * acx;
      if (Math.abs(area) < 0.0001) continue;
      const backFacing = area * winding > 0;
      if (material.side !== T.DoubleSide && backFacing === (material.side === T.FrontSide)) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5));
      const x1 = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
      const y1 = Math.min(height - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
      if (x1 < x0 || y1 < y0) continue;
      const du = acy / area, dv = -aby / area;
      const ua = tex ? uv.getX(j) : 0, va = tex ? uv.getY(j) : 0;
      const ub = tex ? uv.getX(k) : 0, vb = tex ? uv.getY(k) : 0;
      const uc = tex ? uv.getX(l) : 0, vc = tex ? uv.getY(l) : 0;
      for (let y = y0; y <= y1; y++) {
        let u = du * (x0 + 0.5 - ax) - acx / area * (y + 0.5 - ay);
        let v = dv * (x0 + 0.5 - ax) + abx / area * (y + 0.5 - ay);
        for (let x = x0; x <= x1; x++, u += du, v += dv) {
          const w = 1 - u - v;
          if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
          const offset = y * width + x;
          const z = vertices[A + 2] * w + vertices[B + 2] * u + vertices[C + 2] * v;
          if (z > depth[offset] + 1e-7) continue;
          let red = 255, green = 255, blue = 255, alpha = 255 * material.opacity;
          if (tex) {
            const s = ua * w + ub * u + uc * v;
            const t = va * w + vb * u + vc * v;
            let tx = transform[0] * s + transform[3] * t + transform[6];
            let ty = transform[1] * s + transform[4] * t + transform[7];
            if (repeatX) tx -= Math.floor(tx);
            if (repeatY) ty -= Math.floor(ty);
            if (map.flipY) ty = 1 - ty;
            const ix = Math.max(0, Math.min(tex.w - 1, (tx * tex.w) | 0));
            const iy = Math.max(0, Math.min(tex.h - 1, (ty * tex.h) | 0));
            const p = (iy * tex.w + ix) * 4;
            alpha *= tex.data[p + 3] / 255;
            if (alpha < cutoff) continue;
            red = tex.data[p];
            green = tex.data[p + 1];
            blue = tex.data[p + 2];
          }
          const shade = vertices[A + 3] * w + vertices[B + 3] * u + vertices[C + 3] * v;
          const q = offset * 4;
          const blend = material.transparent ? alpha / 255 : 1;
          const under = (1 - blend) * pixels[q + 3] / 255;
          const total = blend + under;
          if (!total) continue;
          pixels[q] = (red * r * shade * blend + pixels[q] * under) / total;
          pixels[q + 1] = (green * g * shade * blend + pixels[q + 1] * under) / total;
          pixels[q + 2] = (blue * b * shade * blend + pixels[q + 2] * under) / total;
          pixels[q + 3] = total * 255;
          if (material.depthWrite || blend > 0.5) depth[offset] = z;
        }
      }
    }
  }

  function render(scene, camera) {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    queue.length = 0;
    scene.traverseVisible(obj => {
      if (obj.isHemisphereLight) light = Math.sqrt(obj.intensity / 1.32);
      if (!obj.isMesh || !obj.geometry?.attributes.position) return;
      if (Array.isArray(obj.material)) {
        for (const group of obj.geometry.groups) surface(obj, obj.material[group.materialIndex], group);
      } else surface(obj, obj.material);
    });
    frame.data.fill(0);
    depth.fill(Infinity);
    queue.sort((a, b) => a.order - b.order);
    let previous, vertices;
    for (const batch of queue) {
      if (batch.mesh !== previous) vertices = project(batch.mesh);
      previous = batch.mesh;
      draw(batch, vertices);
    }
    queue.length = 0;
    context.putImageData(frame, 0, 0);
  }

  return {
    capabilities: { getMaxAnisotropy: () => 1 },
    setSize,
    render,
    dispose() {
      frame = depth = null;
      queue.length = 0;
    }
  };
}
  return { softwareRenderer };
})();

import * as T from './vendor/three/build/three.module.js';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from './vendor/three-vrm/three-vrm.module.js';
import { createPose, fade } from './Animation/pose.js?v=143';
import { wardrobeFor, tuneSurfaces } from './Algorithms/wardrobe.js?v=143';
import { assetBytes, releaseBytes } from './Algorithms/assets.js?v=143';
import { clampViewTilt, orbitPosition, orbitUp } from './Algorithms/view.js';
import { makeSeminar } from './Clothing/seminar.js';
import { makeRegalia } from './Clothing/regalia.js';
import { duration as durations } from './Animation/actions.js?v=143';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const degrees = Math.PI / 180;

export async function createCharacter(canvas, source, visible, report, bytes, chosen, profile) {
  // Do not start a GPU context on Windows. A context that initially succeeds
  // can still fail while compiling the arrival effect or drawing the model.
  const windows =
    /^Win/i.test(navigator.userAgentData?.platform || '') ||
    /^Win/i.test(navigator.platform || '') ||
    /Windows NT/i.test(navigator.userAgent);
  let gl, renderer;
  let lost = false;
  let firstDraw = true;
  let limit = 4096;
  canvas.style.visibility = 'hidden';

  function contextLost(event) {
    // Continue with the existing scene on the next frame. Keep the page,
    // wardrobe, position and active spell alive. Never loop on GPU recovery.
    event.preventDefault();
    lost = true;
  }

  function useSoftware() {
    // Canvas context types cannot be changed in place. Keep WebGL attempts
    // on their original element even if the driver refused initialization.
    if (!windows) {
      const old = canvas;
      old.removeEventListener('webglcontextlost', contextLost);
      canvas = old.cloneNode(false);
      old.replaceWith(canvas);
      try {
        renderer?.dispose();
      } catch {
        // A lost device can reject cleanup commands.
      }
    }
    gl = null;
    limit = 4096;
    renderer = softwareRenderer(T, canvas);
    canvas.dataset.renderer = 'software';
    report(canvas);
  }

  if (!windows) {
    try {
      gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false
      });
      if (gl && !gl.isContextLost()) {
        const vp = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
        limit = Math.min(
          gl.getParameter(gl.MAX_TEXTURE_SIZE),
          gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
          vp[0],
          vp[1]
        );
        if (limit >= 2048) {
          renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
          renderer.setClearColor(0, 0);
          renderer.outputColorSpace = T.SRGBColorSpace;
          renderer.debug.onShaderError = () => {
            lost = true;
          };
          canvas.addEventListener('webglcontextlost', contextLost);
          canvas.dataset.renderer = 'webgl2';
          report(canvas);
        }
      }
    } catch {
      lost = true;
    }
  }
  if (!renderer || lost) useSoftware();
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
    if (gl && (lost || gl.isContextLost())) useSoftware();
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
    const wardrobe = wardrobeFor(vrm, renderer, () => canvas, profile);
    await wardrobe.wear(chosen);
    return {
      vrm,
      wardrobe
    };
  };
  const [{ vrm, wardrobe }, academic] = await Promise.all([
    model(),
    makeRegalia(turn, renderer),
    assetBytes(new URL('./Clothing/' + chosen.file, import.meta.url), chosen.bytes, 'high')
  ]);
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
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
    canvas.dataset.quality = quality;
    dirty = true;
  }
  const point = new T.Vector3(),
    worldGrip = new T.Vector3();

  function render(now) {
    if (disposed) return;
    raf = requestAnimationFrame(tick);
    const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
    previous = now;
    if (document.hidden || !visible()) {
      previous = 0;
      return;
    }
    if (gl && (lost || gl.isContextLost())) {
      useSoftware();
      lastSize = '';
      dirty = true;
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
      academic.update(body, wardrobe.current === 'doctoral', state?.book ?? 1);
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
    if (gl) {
      try {
        renderer.render(scene, camera);
        if (firstDraw && gl.getError() !== gl.NO_ERROR) lost = true;
        firstDraw = false;
      } catch {
        lost = true;
      }
      if (lost || gl.isContextLost()) {
        useSoftware();
        lastSize = '';
        resize(w, h);
      }
    }
    if (!gl) renderer.render(scene, camera);
    dirty = false;
    canvas.dataset.complete = 'true';
    canvas.style.visibility = 'visible';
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
    async wear(item) {
      const ok = await wardrobe.wear(item);
      dirty = true;
      return ok;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelCast();
      wardrobe.dispose();
      academic.dispose();
      seminar.dispose();
      VRMUtils.deepDispose(vrm.scene);
      canvas.removeEventListener('webglcontextlost', contextLost);
      renderer.dispose();
    }
  };

  function tick(now) {
    try {
      render(now);
    } catch (e) {
      if (gl) {
        // Size or state changes can fail before the draw call.
        lost = true;
        dirty = true;
        return;
      }
      if (cast) {
        const finish = cast.events.finish;
        cancelCast();
        finish();
        console.warn('Effect ended early', e);
      } else {
        cancelAnimationFrame(raf);
        disposed = true;
        report(canvas, e);
      }
    }
  }
  raf = requestAnimationFrame(tick);
  return api;
}
