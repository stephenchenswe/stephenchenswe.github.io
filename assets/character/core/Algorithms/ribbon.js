import * as T from '../vendor/three/build/three.module.js';

function collar(sets, look) {
  const levels = 48,
    y0 = 1.318,
    dy = 0.0035;
  const depth = Array.from({ length: levels }, (_, k) =>
    Math.max(0.026, 0.087 - (y0 + k * dy - 1.336) * 0.55)
  );
  const seen = new Set();
  for (const s of sets) {
    if (s.id !== look.top && s.id !== look.scarf) continue;
    s.group.traverseVisible((obj) => {
      const g = obj.geometry;
      if (!g?.userData.pieces || seen.has(g) || !g.index) return;
      if (!g.userData.pieces.top && !g.userData.pieces.scarf) return;
      seen.add(g);
      const p = g.attributes.position,
        idx = g.index.array;
      for (let i = 0; i < idx.length; i += 3) {
        for (let j = 0; j < 3; j++) {
          const a = idx[i + j],
            b = idx[i + ((j + 1) % 3)];
          const ya = p.getY(a),
            yb = p.getY(b);
          if (Math.min(ya, yb) > 1.49 || Math.max(ya, yb) < y0 || Math.abs(ya - yb) < 1e-7) continue;
          const lo = Math.max(0, Math.ceil((Math.min(ya, yb) - y0) / dy));
          const hi = Math.min(levels - 1, Math.floor((Math.max(ya, yb) - y0) / dy));
          for (let k = lo; k <= hi; k++) {
            const y = y0 + k * dy,
              t = (y - ya) / (yb - ya);
            const x = T.MathUtils.lerp(p.getX(a), p.getX(b), t);
            if (Math.abs(x) > 0.031 + Math.max(0, 1.447 - y) * 0.45) continue;
            depth[k] = Math.max(depth[k], -T.MathUtils.lerp(p.getZ(a), p.getZ(b), t));
          }
        }
      }
    });
  }
  const env = depth.map((_, i) => Math.max(...depth.map((v, j) => v - 0.0035 * Math.abs(i - j))));
  const profile = env.map((v, i) => (2 * v + (env[i - 1] ?? v) + (env[i + 1] ?? v)) * 0.25);
  return (y) => {
    const s = T.MathUtils.clamp((y - y0) / dy, 0, levels - 1.001),
      k = Math.floor(s);
    return T.MathUtils.lerp(profile[k], profile[k + 1], s - k) + (look.scarf ? 0.015 : 0.007);
  };
}

export function makeRibbon(body, sets, look) {
  const profile = collar(sets, look);
  const pos = [],
    indices = [],
    colors = [],
    joints = [],
    weights = [];
  const bone = body.skeleton.bones.findIndex((b) => b.name === 'J_Bip_C_UpperChest');
  const { sin, cos, PI } = Math;
  function loft(rows, cols, shape) {
    const first = pos.length / 3;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j < cols; j++) {
        const t = i / rows,
          a = (2 * PI * j) / cols;
        const [x, y, lift, shade] = shape(t, cos(a), sin(a));
        pos.push(x, y, -profile(y) - lift);
        colors.push(shade, shade, shade);
        joints.push(bone, 0, 0, 0);
        weights.push(1, 0, 0, 0);
        if (i === rows) continue;
        const v = first + i * cols + j,
          u = first + i * cols + ((j + 1) % cols);
        indices.push(v, u, v + cols, u, u + cols, v + cols);
      }
    }
    const end = first + rows * cols;
    for (let j = 1; j < cols - 1; j++)
      indices.push(first, first + j + 1, first + j, end, end + j, end + j + 1);
  }
  for (const side of [-1, 1]) {
    loft(42, 32, (t, u, v) => {
      const bow = sin(PI * t),
        f = 1 - (1 - t) ** 2;
      const width = 0.005 + 0.009 * f + 0.003 * t;
      const x = side * (0.006 + 0.043 * t + 0.004 * bow) + u * width;
      const y = 1.451 - 0.098 * t - 0.013 * side * u * t * t + 0.0018 * side * bow;
      const fold = 0.0022 * cos(PI * (1.66 * u + 0.18 * t)) * (0.55 + 0.45 * bow);
      const edge = Math.abs(u) ** 12;
      const z = 0.005 + 0.003 * bow + fold + 0.0022 * v + 0.003 * side * u * t + 0.002 * t ** 5;
      return [x, y, z, 0.76 + 0.49 * edge + 0.19 * cos(4 * u + 0.5 * t)];
    });
  }
  loft(22, 48, (t, u, v) => {
    const power = (x) => Math.sign(x) * Math.abs(x) ** 0.54;
    const r = 0.76 + 0.24 * (1 - (2 * t - 1) ** 6);
    return [
      0.016 * r * power(u),
      1.462 - 0.023 * t,
      0.012 + 0.009 * r * power(v) + 0.0008 * cos(14 * t),
      1.04 + 0.14 * cos(t * 13),
    ];
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4));
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({
    color: 0x292935,
    vertexColors: true,
    roughness: 0.49,
    metalness: 0.038,
    side: T.DoubleSide,
  });
  const bow = new T.SkinnedMesh(g, mat);
  bow.name = 'Butler bow';
  bow.frustumCulled = false;
  bow.bind(body.skeleton, body.bindMatrix);
  return bow;
}
