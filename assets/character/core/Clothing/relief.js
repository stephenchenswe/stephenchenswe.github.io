import * as T from '../vendor/three/build/three.module.js';

const { sin, cos, PI } = Math;
const tau = 2 * PI;
const vector = (x, y, z) => new T.Vector3(x, y, z);

// Keep the jewelry and narrow raised seams in a handful of draw calls.
// Each ornament samples the same garment surface and bend as its stitch.
export function relief({ host, add, id, material, weights, pieces, drape }) {
  const batches = new Map();
  function batch(color, role) {
    const key = role + '-' + color;
    if (!batches.has(key)) {
      const p = [], w = [], joints = [], uv = [], motion = [], faces = [];
      const vertex = (point, u, t, binding, amount) => {
        p.push(point.x, point.y, point.z);
        w.push(...binding[1]);
        joints.push(...binding[0]);
        uv.push(u, t);
        motion.push(amount);
      };
      const grid = (n, rows, sample, center) => {
        const base = p.length / 3;
        for (let j = 0; j <= rows; j++) {
          const t = j / rows;
          const anchor = center(t);
          const binding = weights(anchor.x, anchor.y, anchor.z, false);
          const flex = role === 'bottom' ? drape(t, 0, anchor) : 0;
          for (let i = 0; i <= n; i++) {
            vertex(sample(i / n, t, anchor), i / n, t, binding, flex);
            if (i && j) {
              const r = base + j * (n + 1) + i, b = r - n - 1;
              faces.push(b - 1, b, r - 1, b, r, r - 1);
            }
          }
        }
      };
      const flush = () => {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4));
        g.setAttribute('skinWeight', new T.Float32BufferAttribute(w, 4));
        g.setAttribute('flutter', new T.Float32BufferAttribute(motion, 1));
        g.setIndex(faces);
        g.computeVertexNormals();
        const obj = add(host, g, material(color, 1, 1, 0), id + ' / raised trim ' + key, role);
        obj.userData.garment = id;
        obj.userData.evening = true;
        pieces.push(obj);
      };
      batches.set(key, { grid, flush });
    }
    return batches.get(key);
  }
  function cord(color, path, radius, role = 'top', rows = 38) {
    const samples = Array.from({ length: rows + 1 }, (_, k) => path(k / rows));
    let binormal = vector(0, 0, -1);
    let normal;
    batch(color, role).grid(5, rows, (u, t, p) => {
      const a = tau * u;
      return p.clone().addScaledVector(normal, radius * cos(a)).addScaledVector(binormal, radius * sin(a));
    }, t => {
      const i = Math.round(t * rows);
      const tangent = samples[Math.min(rows, i + 1)].clone().sub(samples[Math.max(0, i - 1)]).normalize();
      normal = tangent.clone().cross(binormal);
      if (normal.lengthSq() < 0.000001) normal = tangent.clone().cross(vector(1, 0, 0));
      normal.normalize();
      binormal = normal.clone().cross(tangent).normalize();
      return samples[i];
    });
  }
  function pearl(color, point, r, role = 'top', stretch = 1) {
    batch(color, role).grid(8, 5, (u, t, p) => {
      const a = u * tau, b = t * PI, h = r * sin(b);
      return p.clone().add(vector(h * cos(a), r * stretch * cos(b), h * sin(a)));
    }, () => point);
  }
  function bloom(color, gem, p, a, r, role = 'bottom', rose = false, phase = 0) {
    const edge = vector(cos(a), 0, sin(a));
    const out = vector(sin(a), 0, -cos(a));
    const up = vector(0, 1, 0);
    const count = rose ? 15 : 6;
    for (let i = 0; i < count; i++) {
      const angle = phase + i * (rose ? 2.39996 : tau / count);
      const scale = rose ? 0.39 + 0.67 * i / count : 1;
      batch(color, role).grid(6, 6, (u, t) => {
        const x = u * 2 - 1;
        const turn = angle + t * (rose ? 0.58 : 0.19);
        const width = x * r * scale * (rose ? 0.74 : 0.38) * Math.pow(sin(t * 2.88), 0.70);
        const len = scale * r * t * (1 - 0.16 * x * x);
        const z = r * (rose ? 0.81 - 0.53 * scale + 0.17 * sin(PI * t)
          : 0.09 + 0.18 * t + 0.08 * x * x) + 0.001 * cos(u * tau);
        return p.clone().addScaledVector(edge, cos(turn) * len - sin(turn) * width)
          .addScaledVector(up, sin(turn) * len + cos(turn) * width).addScaledVector(out, z);
      }, () => p);
    }
    pearl(gem, p.clone().addScaledVector(out, r * (rose ? 0.58 : 0.24)), r * (rose ? 0.12 : 0.18), role);
  }
  return { cord, pearl, bloom, finish() { for (const b of batches.values()) b.flush(); } };
}
