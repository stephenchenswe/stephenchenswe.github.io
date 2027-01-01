import * as T from '../vendor/three/build/three.module.js';

// Trace the ankle and the calf in the same bind space as the shoe. The
// section comes from the posed surface, so the cord has no fixed radius.
export function calfContour(body, side) {
  const edges = [];
  for (const { geometry } of body.groups.body) {
    const p = geometry.attributes.position,
      ids = geometry.index.array;
    const seen = new Set();
    for (let offset = 0; offset < ids.length; offset += 3) {
      for (let j = 0; j < 3; j++) {
        let a = ids[offset + j],
          b = ids[offset + ((j + 1) % 3)];
        if (p.getY(a) > p.getY(b)) [a, b] = [b, a];
        const bottom = p.getY(a),
          top = p.getY(b);
        if (top < 0.098 || bottom > 0.325 || bottom === top || p.getX(a) * side <= 0) continue;
        const key = a * p.count + b;
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({
          bottom,
          top,
          x: p.getX(a) * side,
          z: p.getZ(a),
          dx: ((p.getX(b) - p.getX(a)) * side) / (top - bottom),
          dz: (p.getZ(b) - p.getZ(a)) / (top - bottom),
        });
      }
    }
  }
  const cache = new Map();
  function section(y) {
    if (cache.has(y)) return cache.get(y);
    const points = [];
    let left = Infinity,
      right = -Infinity,
      front = Infinity,
      back = -Infinity;
    for (const e of edges) {
      if (y < e.bottom || y >= e.top) continue;
      const x = e.x + e.dx * (y - e.bottom),
        z = e.z + e.dz * (y - e.bottom);
      left = Math.min(left, x);
      right = Math.max(right, x);
      front = Math.min(front, z);
      back = Math.max(back, z);
      points.push({ x, z });
    }
    if (points.length < 3) throw Error('No lower leg section at ' + y);
    const cx = (left + right) / 2,
      cz = (front + back) / 2;
    for (const p of points) {
      p.x -= cx;
      p.z -= cz;
      p.a = Math.atan2(p.z, p.x);
    }
    points.sort((a, b) => a.a - b.a);
    const result = { cx, cz, points };
    cache.set(y, result);
    return result;
  }
  return (y, a, gap = 0.00155) => {
    const { cx, cz, points } = section(y);
    const u = Math.cos(a),
      v = Math.sin(a);
    let r = 0;
    for (let i = 0; i < points.length; i++) {
      const p = points[i],
        q = points[(i + 1) % points.length];
      const dx = q.x - p.x,
        dz = q.z - p.z,
        det = u * dz - v * dx;
      if (Math.abs(det) < 1e-9) continue;
      const t = (p.x * v - p.z * u) / det;
      if (t >= -1e-5 && t <= 1.00001) r = Math.max(r, (p.x * dz - p.z * dx) / det);
    }
    return new T.Vector3(side * (cx + (r + gap) * u), y, cz + (r + gap) * v);
  };
}
export function laceSandal(body, side, P, cord, finish) {
  const at = calfContour(body, side),
    tau = 2 * Math.PI,
    height = 0.291;
  for (const sign of [-1, 1]) {
    const path = [P(40 + sign * 32, 34, 47), P(42 + sign * 34, 84, 49)];
    for (let i = 0; i <= 144; i++) {
      const t = i / 144,
        angle = (sign === 1 ? 0 : Math.PI) + sign * t * tau * 2.25;
      path.push(at(0.108 + (height - 0.108) * t, angle, 0.00148));
    }
    cord(path, 1.62, finish);
  }
  // A closed turn around the entire leg, then a small bow on the outer side.
  const circle = Array.from({ length: 81 }, (_, i) => at(height, (tau * i) / 80, 0.0017));
  circle[80].copy(circle[0]);
  cord(circle, 1.7, finish);
  const knot = at(height, 0.32, 0.003);
  for (const sign of [-1, 1]) {
    cord(
      [
        knot,
        at(0.302, 0.32 + 0.38 * sign, 0.005),
        at(0.303, 0.32 + 0.77 * sign, 0.005),
        at(0.294, 0.32 + 0.62 * sign, 0.004),
        knot,
      ],
      1.34,
      finish
    );
    const end = 0.242 + 0.01 * sign;
    cord(
      [
        knot,
        at(0.281, 0.32 + 0.1 * sign, 0.0035),
        at(0.269, 0.32 + 0.23 * sign, 0.0045),
        at(end, 0.32 + 0.34 * sign, 0.004),
      ],
      1.23,
      finish
    );
  }
}
