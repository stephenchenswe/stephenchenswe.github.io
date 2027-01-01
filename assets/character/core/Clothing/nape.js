import { MathUtils } from '../vendor/three/build/three.module.js';

const { smoothstep, clamp } = MathUtils;
const surfaces = new WeakMap();

// The rear of the face and the neck share an XY projection in bind space.
// Rasterise only their rear triangles, taking the outermost intersection.
function envelope(face) {
  if (surfaces.has(face)) return surfaces.get(face);
  const c = face.skull.center, pitch = .001, width = 245, rows = 148;
  const pixels = new Float32Array(rows * width);
  for (const mesh of [...face.groups.face, ...face.groups.body]) {
    const m = [mesh.material].flat()[0];
    if (!/SKIN|Face_Reference/i.test(m.name)) continue;
    const g = mesh.geometry, p = g.attributes.position, index = g.index?.array;
    if (!index) continue;
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i], b = index[i + 1], d = index[i + 2];
      const y = (p.getY(a) - c.y) / pitch + 54;
      if (y < -40 || y > rows + 40) continue;
      const z = p.getZ(a) - c.z;
      if (z < -.016) continue;
      const x = (p.getX(a) - c.x) / pitch + 122;
      const u = (p.getX(b) - p.getX(a)) / pitch, v = (p.getY(b) - p.getY(a)) / pitch;
      const w = (p.getX(d) - p.getX(a)) / pitch, t = (p.getY(d) - p.getY(a)) / pitch;
      const det = u * t - w * v;
      if (Math.abs(det) < 1e-6) continue;
      const lo = Math.max(0, Math.ceil(x + Math.min(0, u, w))), hi = Math.min(width - 1, Math.floor(x + Math.max(0,
        u, w)));
      const bottom = Math.max(0, Math.ceil(y + Math.min(0, v, t))), top = Math.min(rows - 1, Math.floor(y + Math.max(0,
        v, t)));
      for (let iy = bottom; iy <= top; iy++) for (let ix = lo; ix <= hi; ix++) {
        const f = ((ix - x) * t - (iy - y) * w) / det, h = ((iy - y) * u - (ix - x) * v) / det;
        if (f < 0 || h < 0 || f + h > 1) continue;
        const k = iy * width + ix;
        pixels[k] = Math.max(pixels[k], z + f * (p.getZ(b) - p.getZ(a)) + h * (p.getZ(d) - p.getZ(a)));
      }
    }
  }
  const sample = (x, y) => {
    const ix = Math.round(x / pitch) + 122, iy = Math.round(y / pitch) + 54;
    if (ix < 0 || ix >= width || iy < 0 || iy >= rows) return 0;
    return pixels[iy * width + ix];
  };
  surfaces.set(face, sample);
  return sample;
}

// Conform the cap at the nape, never the freely suspended ponytail.
// Work on the original indexed points, so dye and hat changes cannot accumulate offsets.
export function seatNape(hair, face) {
  const sample = envelope(face), c = hair.skull.center;
  const scale = hair.root.scale.clone().divide(face.root.scale);
  const seen = new Map();
  for (const mesh of hair.groups.hair) {
    const g = mesh.geometry, p = g.attributes.position;
    const cap = /HairBack/i.test([mesh.material].flat()[0].name);
    const rawHead = hair.vrm.humanoid.getRawBoneNode('head');
    if (!seen.has(p)) seen.set(p, new Set());
    const done = seen.get(p);
    for (const i of g.index?.array || []) {
      if (done.has(i)) continue;
      const y = (p.getY(i) - c.y) * scale.y;
      if (y < -.047 || y > .077) continue;
      const x = (p.getX(i) - c.x) * scale.x, z = (p.getZ(i) - c.z) * scale.z;
      if (z < .009 || Math.abs(x) > .103) continue;
      const joint = mesh.skeleton?.bones[g.attributes.skinIndex?.getX(i)];
      if (!cap && (joint !== rawHead || y < -.016)) continue;
      let at = x, back = sample(x, y);
      // At the outline the nearest texel may no longer contain the skull.
      // Pull the rigid rim laterally to its nearest valid cross-section.
      if (back < .004 && y < .035 && z < .089) {
        for (let j = 1; j <= 16 && back < .004; j++) {
          at = x - Math.sign(x) * .001 * j;
          back = sample(at, y);
        }
      }
      if (back < .004) continue;
      const gap = z - back;
      if (!cap && (gap < 0 || gap > .041)) continue;
      const f = (1 - smoothstep(y, .009, .077)) * (cap ? 1 : 1 - smoothstep(gap, .021, .041));
      if (at !== x) p.setX(i, p.getX(i) + f * (at - x) / scale.x);
      const offset = clamp(gap - (cap ? .00035 : .00125), -.007, cap ? .042 : .029);
      p.setZ(i, p.getZ(i) - f * offset / scale.z);
      done.add(i);
    }
    p.needsUpdate = true;
  }
}
