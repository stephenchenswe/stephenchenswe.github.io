import * as T from '../vendor/three/build/three.module.js';

// Millimetres, y up. A separate batch per joint allows the settings, prongs
// and stones to articulate together without one draw call per tiny link.
const tau = Math.PI * 2;
const silver = [0x737b86, 0xf9f6ed, 0xaeb6c0, 0xffffff, 0x808594, 0xe7e4dc];
const gold = [0xb57228, 0xffe2a1, 0xc98631, 0xffefb5, 0xc4903f, 0xf9d687];
const ice = [0xecf4ff, 0x97a4bf, 0xffffff, 0xd5d6e3, 0xfff5e3, 0x848da7, 0xf2f6ff, 0xc3cfe3];
const colours = new Map();
function rgb(value) {
  if (!colours.has(value)) colours.set(value, new T.Color(value).toArray());
  return colours.get(value);
}

export function contour(shape, i, n) {
  const a = (i * tau) / n,
    x = Math.sin(a),
    y = Math.cos(a);
  switch (shape) {
    case 'marquise':
      return [x * Math.abs(x) ** 0.62, y];
    case 'pear':
      return [x * (0.93 - 0.4 * y), y];
    case 'heart':
      return [x ** 3, (13 * y - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) / 14.5];
    case 'baguette':
      return [
        [-0.74, 1],
        [0.74, 1],
        [1, 0.81],
        [1, -0.81],
        [0.74, -1],
        [-0.74, -1],
        [-1, -0.81],
        [-1, 0.81],
      ][i];
    case 'kite':
      return [
        [0, 1],
        [1, 0.36],
        [0, -1],
        [-1, 0.36],
      ][i];
    case 'trillion':
      return [
        [0, 1],
        [1, -0.8],
        [-1, -0.8],
      ][i];
    case 'princess':
      return [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ][i];
    default:
      return [x, y];
  }
}

export function mount(kit, parent, warm = false) {
  const metal = warm ? gold : silver;
  const vertices = [],
    normals = [],
    colors = [];
  const a = new T.Vector3(),
    b = new T.Vector3();
  function triangle(p, q, r, color, shine = 1) {
    a.subVectors(q, p).cross(b.subVectors(r, p)).normalize();
    const [red, green, blue] = rgb(color);
    for (const v of [p, q, r]) {
      vertices.push(0.001 * v.x, 0.001 * v.y, 0.001 * v.z);
      normals.push(a.x, a.y, a.z);
      colors.push(red * shine, green * shine, blue * shine);
    }
  }

  function line(points, radius, sides = 6) {
    let previous,
      normal = new T.Vector3(0, 0, 1);
    const dir = new T.Vector3(),
      binormal = new T.Vector3();
    for (let i = 0; i < points.length; i++) {
      const position = points[i];
      dir.subVectors(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]).normalize();
      if (Math.abs(dir.dot(normal)) > 0.98) normal.set(1, 0, 0);
      binormal.crossVectors(dir, normal).normalize();
      normal.crossVectors(binormal, dir);
      const ring = [];
      for (let j = 0; j < sides; j++) {
        const angle = (j * tau) / sides;
        ring.push(
          position
            .clone()
            .addScaledVector(normal, radius * Math.cos(angle))
            .addScaledVector(binormal, radius * Math.sin(angle))
        );
      }
      if (previous)
        for (let j = 0; j < sides; j++) {
          const k = (j + 1) % sides,
            tint = metal[j % metal.length];
          triangle(previous[j], previous[k], ring[j], tint);
          triangle(ring[j], previous[k], ring[k], tint);
        }
      previous = ring;
    }
  }

  function wire(points, r, smooth = false) {
    const curve = points.map((v) => new T.Vector3(...v));
    line(smooth ? new T.CatmullRomCurve3(curve).getPoints(24) : curve, r);
  }

  function loop(x, y, z, w, h, radius, tilt = 0, count = 12) {
    const points = [];
    for (let i = 0; i <= count; i++) {
      const t = (tau * i) / count;
      const dx = w * 0.5 * Math.sin(t);
      points.push(
        new T.Vector3(x + Math.cos(tilt) * dx, y + h * 0.5 * Math.cos(t), z + Math.sin(tilt) * dx)
      );
    }
    line(points, radius, 5);
  }

  function gem(x, y, z, w, h, shape = 'round', rotation = 0, plain = false, tintColor = null) {
    const n = { kite: 4, princess: 4, trillion: 3, baguette: 8, heart: 24 }[shape] || (w < 4 ? 8 : 14);
    const ca = Math.cos(rotation),
      sa = Math.sin(rotation);
    const radius = Math.min(w, h),
      rim = [],
      table = [],
      seat = [],
      skirt = [];
    const center = new T.Vector3(x, y, z + 0.31 * radius);
    const back = new T.Vector3(x, y, z - 0.19 * radius);
    for (let i = 0; i < n; i++) {
      const [u, v] = contour(shape, i, n);
      const dx = (u * w) / 2,
        dy = (v * h) / 2;
      const point = (k, dz) =>
        new T.Vector3(x + k * (ca * dx - sa * dy), y + k * (sa * dx + ca * dy), z + dz * radius);
      rim.push(point(1, 0.08));
      table.push(point(shape === 'baguette' ? 0.72 : 0.57, 0.28));
      seat.push(point(1.1, 0.047));
      skirt.push(point(0.89, -0.15));
    }
    const tint = tintColor
      ? [0x461883, 0xb191ff, tintColor, 0x652690, 0xb670ed, 0x41225a, 0xe4cbff, 0x60409a]
      : plain
        ? metal
        : ice;
    const shift = Math.floor(Math.abs(17 * x + 13 * y)) % tint.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      triangle(rim[i], rim[j], table[i], tint[(shift + i) % tint.length], 1.2);
      triangle(table[i], rim[j], table[j], tint[(shift + i + 3) % tint.length], 1.42);
      triangle(table[i], table[j], center, tint[(i + shift + 5) % tint.length], 1.6);
      const m = metal[(shift + i) % metal.length];
      triangle(seat[i], seat[j], rim[i], m);
      triangle(rim[i], seat[j], rim[j], m);
      triangle(skirt[i], skirt[j], seat[i], m);
      triangle(seat[i], skirt[j], seat[j], m);
      triangle(skirt[j], skirt[i], back, m);
    }
    // Raised metal claws hold the larger stones at the girdle.
    if (radius >= 4.5 && !plain) {
      const count = n === 3 ? 3 : 4;
      for (let j = 0; j < count; j++) {
        const i = Math.floor((n * j) / count);
        line([skirt[i], seat[i], seat[i].clone().lerp(table[i], 0.35)], Math.min(0.55, radius * 0.054), 5);
      }
    }
  }

  function finish() {
    if (!vertices.length) return;
    const g = new T.BufferGeometry();
    for (const [name, data] of [
      ['position', vertices],
      ['normal', normals],
      ['color', colors],
    ]) {
      g.setAttribute(name, new T.Float32BufferAttribute(data, 3));
    }
    const material = new T.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.24,
      roughness: 0.17,
      side: T.DoubleSide,
    });
    const mesh = kit.mesh(parent, g, material);
    mesh.userData.diamond = true;
    mesh.name = 'Faceted setting';
  }
  return { wire, line, loop, gem, finish };
}
