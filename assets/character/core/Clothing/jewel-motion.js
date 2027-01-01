import * as T from '../vendor/three/build/three.module.js';
import { VRMSpringBoneJoint, VRMSpringBoneManager } from '../vendor/three-vrm/three-vrm.module.js';
import { reference } from './hem-data.js?v=777';

const { clamp } = T.MathUtils;
const step = 1 / 60;
// Lengths from Maid's eight successive hair bones below joint 31.
const segments = [
  0.05345657, 0.05349353, 0.0535379, 0.05303169, 0.05353875, 0.05322379, 0.05327216, 0.05197151,
];
const up = new T.Vector3(0, 1, 0);

// A small soft diffraction cross. No new scene lights or post-processing.
function flare() {
  const n = 64,
    data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const x = Math.abs((((i % n) + 0.5) * 2) / n - 1);
    const y = Math.abs(((Math.floor(i / n) + 0.5) * 2) / n - 1);
    const r = Math.hypot(x, y);
    const beams = Math.exp(-25 * x) + 0.86 * Math.exp(-30 * y);
    const alpha = (beams + 0.49 * Math.exp(-r * 5)) * Math.max(0, 1 - r) ** 1.6;
    data.set([255, 249, 228, Math.min(255, 340 * alpha)], i * 4);
  }
  const map = new T.DataTexture(data, n, n);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function movement() {
  const manager = new VRMSpringBoneManager(),
    guides = [],
    limits = [],
    lights = [];
  const angles = new T.Euler(),
    world = new T.Quaternion(),
    sun = new T.Vector3(),
    view = new T.Vector3();
  const normal = new T.Vector3(),
    half = new T.Vector3();
  let clock = 0,
    elapsed = 0,
    ready = false,
    map;

  function gleam(node, x, y, z, size = 20) {
    map ??= flare();
    const spark = new T.Sprite(
      new T.SpriteMaterial({
        map,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        toneMapped: false,
      })
    );
    spark.name = 'Facet highlight';
    spark.visible = false;
    spark.userData.glint = true;
    spark.position.set(x, y, z).multiplyScalar(0.001);
    node.add(spark);
    const phase = lights.length * 2.399;
    lights.push({
      node,
      spark,
      size,
      phase,
      start: 0.14 + Math.random() * 1.6,
      length: 0.33,
      axis: new T.Vector3(0.47 * Math.cos(phase), 0.23 + 0.32 * Math.sin(phase), 1).normalize(),
    });
  }

  // Use the Maid VRM short lock (25) and long lock (31) presets. Keep the
  // solver at hair scale; the visible linked bones use the actual drop length.
  // A separate root prevents a solver reset from affecting any avatar joints.
  function suspend(anchor, spans, necklace = false) {
    const preset = reference.hair[spans.length > 1 ? 3 : 0];
    const { x, y, z } = preset.gravityDir;
    const settings = {
      stiffness: preset.stiffiness,
      gravityPower: preset.gravityPower,
      gravityDir: new T.Vector3(x, y, z),
      dragForce: preset.dragForce,
      hitRadius: preset.hitRadius,
    };
    const referenceRoot = new T.Group();
    guides.push({ anchor, referenceRoot, previous: new T.Vector3() });
    let guide = referenceRoot,
      link = anchor;
    const chain = [];
    for (let i = 0; i < spans.length; i++) {
      const sim = new T.Bone(),
        part = new T.Bone();
      const tail = new T.Bone();
      guide.add(sim);
      link.add(part);
      if (i) part.position.y = -spans[i - 1] * 0.001;
      part.name = (necklace ? 'Pendant ' : 'Earring ') + (i + 1);
      sim.add(tail);
      tail.position.y = -(spans.length === 1 ? preset.length : segments[i % segments.length]);
      manager.addJoint(new VRMSpringBoneJoint(sim, tail, settings, []));
      chain.push(part);
      limits.push({ sim, part, necklace, first: i === 0 });
      guide = tail;
      link = part;
    }
    return chain;
  }

  function animate(dt, fall, camera, key) {
    if (!guides.length && !lights.length) return;
    let reset = !ready || !(dt > 0) || dt > 0.23;
    for (const { anchor, referenceRoot, previous } of guides) {
      anchor.updateWorldMatrix(true, false);
      anchor.matrixWorld.decompose(referenceRoot.position, referenceRoot.quaternion, referenceRoot.scale);
      referenceRoot.scale.setScalar(1);
      if (referenceRoot.position.distanceToSquared(previous) > 0.0225) reset = true;
      previous.copy(referenceRoot.position);
      referenceRoot.updateMatrixWorld(true);
    }
    if (!ready) {
      manager.setInitState();
      ready = true;
    }
    if (reset) {
      manager.reset();
      elapsed = 0;
    } else {
      elapsed += Math.min(dt, 0.1);
      while (elapsed + 1e-8 >= step) {
        manager.update(step);
        elapsed -= step;
      }
    }
    for (const { sim, part, necklace, first } of limits) {
      angles.setFromQuaternion(sim.quaternion, 'ZXY');
      const range = necklace ? 0.12 : first ? 0.25 : 0.105;
      const drag = fall * (first ? 0.85 : 0.19);
      // Stop a pendant at the chest. An earring has room on both axes.
      part.rotation.set(
        clamp(angles.x, necklace ? -0.12 : -range, necklace ? 0.012 : range),
        clamp(angles.y, -0.09, 0.09),
        clamp(angles.z + drag, -range, range),
        'ZXY'
      );
    }
    clock += Math.min(Math.max(dt || 0, 0), 0.1);
    sun.copy(key?.position || up).normalize();
    if (camera) camera.getWorldDirection(view).negate();
    else view.set(0, 0, 1);
    half.copy(view).add(sun).normalize();
    for (const light of lights) {
      const { node, spark, axis, phase } = light;
      const t = (clock - light.start) / light.length;
      if (t >= 1) {
        light.start = clock + 0.95 + 3.9 * Math.random();
        light.length = 0.22 + 0.25 * Math.random();
      }
      spark.visible = t > 0 && t < 1;
      if (!spark.visible) continue;
      node.getWorldQuaternion(world);
      normal.copy(axis).applyQuaternion(world);
      const incidence = Math.max(0, normal.dot(half));
      const strength = clamp((key?.intensity ?? 1.98) * 0.54, 0, 1);
      const energy = Math.sin(Math.PI * t) ** 2 * (0.18 + 0.82 * incidence ** 3) * strength;
      spark.material.opacity = energy;
      spark.material.rotation = phase + t * 0.4;
      spark.scale.setScalar(light.size * 0.001 * (0.32 + 0.98 * energy));
    }
  }

  return { suspend, gleam, animate };
}
