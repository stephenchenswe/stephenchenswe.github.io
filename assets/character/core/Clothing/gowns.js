import { relief } from './relief.js?v=777';
import * as T from '../vendor/three/build/three.module.js';
import { fabricSet } from './moonlight.js?v=777';

const { sin, cos, PI, abs, pow, max, min } = Math,
  tau = PI * 2;
const { smoothstep, lerp, clamp } = T.MathUtils;
const colours = {
  damask: { main: 0x701529, accent: 0x19141f, thread: 0x957982, shine: 0xf8baca, span: 0.317 },
  chantilly: { main: 0x100e16, accent: 0x272331, thread: 0xa899ad, shine: 0xc6c5eb, span: 0.26 },
  carmine: { main: 0x741322, accent: 0x15121a, thread: 0x70504c, shine: 0xffc9bb, span: 0.277 },
  mantilla: { main: 0x16141c, accent: 0x201e24, thread: 0x514b55, shine: 0xe2c6fc, span: 0.275 },
  rubellite: { main: 0x740c1a, accent: 0x4d0813, thread: 0xad4250, shine: 0xffc9c8, span: 0.238 },
  selene: { main: 0x151728, accent: 0x222639, thread: 0x757289, shine: 0xc9defa, span: 0.374 },
  vesper: { main: 0x19172b, accent: 0x302b43, thread: 0xede1de, shine: 0xc9ccff, span: 0.409 },
  nocturneLace: { main: 0x141325, accent: 0x221f33, thread: 0xd7cadb, shine: 0xb3bffa, span: 0.427 },
  alabaster: { main: 0xe1ccc2, accent: 0xc7b9b6, thread: 0xffdf95, shine: 0xe3e7ff, span: 0.425 },
  blueHour: { main: 0x182346, accent: 0x2b355d, thread: 0xe1d8ef, shine: 0xabbffa, span: 0.418 },
  garnet: { main: 0x55152b, accent: 0x350f21, thread: 0xeac0a7, shine: 0xf79abc, span: 0.238 },
};
const V = (...args) => new T.Vector3(...args);

// Cross-sections of the current torso are read after the usual avatar fit.
// No source position, joint weight, normal or material is written to here.
function tailor(host) {
  const geometry = host.geometry;
  const s = host.skeleton.bones.map((b) => b.name);
  const { position: p, skinIndex: joint, skinWeight: weight } = geometry.attributes;
  const core = [],
    arm = [];
  for (const i of new Set(geometry.index.array)) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    if (y < 0.57) continue;
    const group = /Arm|Hand|Shoulder/.test(s[joint.getX(i)]) && abs(x) > 0.111 ? arm : core;
    group.push({ i, x, y, z });
  }
  const hip = s.indexOf('J_Bip_C_Hips'),
    spine = s.indexOf('J_Bip_C_Spine');
  function weights(x, y, z, sleeve) {
    if (!sleeve && y < 1.126) {
      const f = smoothstep(y, 1.04, 1.192);
      return [
        [hip, spine, 0, 0],
        [1 - f, f, 0, 0],
      ];
    }
    // A wide hanging cuff inherits the arm beneath it. Locating weights
    // at its outer radius can put a fold beyond the nearest skin sample.
    if (sleeve) {
      x = Math.sign(x) * clamp(abs(x), 0.145, 0.526);
      y = 1.446 + (y - 1.446) * 0.22;
      z = -0.012 + (z + 0.012) * 0.22;
    }
    const near = [];
    for (const item of sleeve ? arm : core) {
      if (abs(x - item.x) > 0.108 || abs(item.y - y) > 0.108) continue;
      const d = (item.x - x) ** 2 + (item.y - y) ** 2 + (item.z - z) ** 2;
      if (near.length === 4 && near[3].d <= d) continue;
      near.push({ i: item.i, d });
      near.sort((a, b) => a.d - b.d);
      near.length = Math.min(4, near.length);
    }
    const acc = new Map();
    for (const { i, d } of near) {
      for (let k = 0; k < 4; k++) {
        const b = joint.getComponent(i, k),
          w = weight.getComponent(i, k);
        if (w > 0) acc.set(b, (acc.get(b) || 0) + w / (d + 0.00014));
      }
    }
    const top = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4);
    if (!top.length) top.push([spine, 1]);
    while (top.length < 4) top.push([0, 0]);
    const sum = top.reduce((n, p) => n + p[1], 0);
    return [top.map((p) => p[0]), top.map((p) => p[1] / sum)];
  }
  // Intersect real edges with each section plane. The thigh and hip rings
  // can be 60 mm apart, so a near-vertex window alone can collapse to zero.
  const body = new Map(core.map((v) => [v.i, v]));
  const edges = [];
  const seen = new Set();
  const faces = geometry.index.array;
  for (let i = 0; i < faces.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      let a = body.get(faces[i + k]), b = body.get(faces[i + (k + 1) % 3]);
      if (!a || !b || a.y === b.y) continue;
      if (a.y > b.y) [a, b] = [b, a];
      const key = a.i * p.count + b.i;
      if (!seen.has(key)) edges.push([a, b]);
      seen.add(key);
    }
  }
  const sections = new Map();
  function ring(y) {
    const key = Math.round(y * 1000);
    if (sections.has(key)) return sections.get(key);
    const points = [];
    for (const [a, b] of edges) {
      if (a.y > y || b.y < y) continue;
      const t = (y - a.y) / (b.y - a.y);
      const x = lerp(a.x, b.x, t);
      if (abs(x) < (y > 1.35 ? 0.146 : 0.174)) points.push({ x, y, z: lerp(a.z, b.z, t) });
    }
    if (points.length < 8) {
      for (const v of core) if (abs(v.y - y) < 0.038 && abs(v.x) < 0.17) points.push(v);
    }
    const front = min(-0.047, ...points.map((p) => p.z)),
      back = max(0.018, ...points.map((p) => p.z));
    const cz = (front + back) / 2;
    // Support planes of the convex envelope leave room for the seam.
    const hull = Array.from({ length: 80 }, (_, i) => {
      const a = (i * tau) / 80,
        u = sin(a),
        v = -cos(a);
      let r = 0.039;
      for (const p of points) r = max(r, u * p.x + v * (p.z - cz) - 0.23 * abs(y - p.y));
      return { u, v, r: r + 0.0022 };
    });
    const result = { cz, hull };
    sections.set(key, result);
    return result;
  }
  function shell(a, y, ease = 0) {
    const { cz, hull } = ring(y),
      u = sin(a),
      v = -cos(a);
    let r = 0.25;
    for (const b of hull) {
      const t = b.u * u + b.v * v;
      if (t > 0) r = min(r, b.r / t);
    }
    return V(u * (r + ease), y, cz + v * (r + ease));
  }
  return { weights, shell };
}

function laceSlit(id) {
  return ['chantilly', 'rubellite', 'carmine'].includes(id);
}

export function eveningDress(id, host, add, textileTime, cape, lift = 0) {
  const palette = colours[id],
    fabric = fabricSet(palette, textileTime, lift, laceSlit(id)),
    { material } = fabric;
  const { weights, shell } = tailor(host),
    pieces = [],
    anchors = [];
  const tiers = id === 'nocturneLace',
    ivory = id === 'alabaster',
    blue = id === 'blueHour',
    red = id === 'garnet',
    black = id === 'vesper',
    damask = id === 'damask',
    lace = id === 'chantilly',
    ruby = id === 'carmine',
    mini = id === 'mantilla',
    rose = id === 'rubellite',
    night = id === 'selene',
    sweetheart = night || black || rose || lace,
    puffed = tiers || mini || damask || lace || ruby;

  const { main, accent, thread, span } = palette;
  function panel(
    name,
    role,
    mat,
    n,
    rows,
    point,
    { arm = false, flex = () => 0, closed = true, reverse = false } = {}
  ) {
    const pos = [],
      idx = [],
      uv = [],
      joints = [],
      mix = [],
      fall = [];
    for (let row = 0; row <= rows; row++) {
      const t = row / rows;
      for (let col = 0; col <= n; col++) {
        const u = col / n,
          a = u * tau;
        const v = point(a, t, u);
        const [ids, w] = weights(v.x, v.y, v.z, arm);
        pos.push(v.x, v.y, v.z);
        uv.push(u, t);
        joints.push(...ids);
        mix.push(...w);
        fall.push(flex(t, a, v));
        if (row && col) {
          const r = row * (n + 1) + col,
            b = r - n - 1;
          if (reverse) idx.push(b - 1, r - 1, b, b, r - 1, r);
          else idx.push(b - 1, b, r - 1, b, r, r - 1);
        }
      }
    }
    const g = new T.BufferGeometry();
    for (const [key, arr, d] of [
      ['position', pos, 3],
      ['skinWeight', mix, 4],
      ['uv', uv, 2],
      ['flutter', fall, 1],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(arr, d));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    if (closed) {
      const norm = g.attributes.normal;
      for (let row = 0; row <= rows; row++) {
        const i = row * (n + 1),
          avg = V()
            .fromBufferAttribute(norm, i)
            .add(V().fromBufferAttribute(norm, i + n))
            .normalize();
        norm.setXYZ(i, avg.x, avg.y, avg.z);
        norm.setXYZ(i + n, avg.x, avg.y, avg.z);
      }
    }
    if (
      /^(underskirt|gore |scallop |draped satin|high-low overskirt|chiffon flounce|embroidered bodice|lace yoke|lace neckline|floral net|petal sleeve|waist binding|train inset)/.test(
        name
      )
    ) {
      const [repeat, aspect] = mat.userData.embroidery;
      for (let k = 0; k < repeat; k++) {
        const u = (k + 0.5) / repeat;
        const row = Math.round(rows * (1 - 0.212 / aspect));
        const j = row * (n + 1) + Math.round(u * n);
        anchors.push({
          p: pos.slice(j * 3, j * 3 + 3),
          j: joints.slice(j * 4, j * 4 + 4),
          w: mix.slice(j * 4, j * 4 + 4),
          f: fall[j],
          u,
        });
      }
    }
    const o = add(host, g, mat, id + ' / ' + name, role);
    o.userData.garment = id;
    o.userData.evening = true;
    if (mat.transparent) o.renderOrder = 8;
    pieces.push(o);
  }
  const princess = black || tiers || ivory || blue;
  const floorY = 0.005 - lift;
  const waist = rose ? 1.125 : 1.188;
  const cut = ruby || rose || lace;
  const opening = ruby ? -0.63 : rose ? 0.48 : -0.18;
  const startCut = ruby ? 0.89 : rose ? 0.82 : 0.774;
  const underskirt = ruby ? accent : main;
  const gold = ivory ? 0xe4b478 : red ? 0xca8e86 : 0xbbafca;
  const drape = (t, a, p) => smoothstep(0.956 - p.y, 0.05, 0.90);
  const { cord, pearl, bloom, finish } = relief({ host, add, id, material, weights, pieces, drape });

  // The slit has two independently cut lips. The panels share a seam above
  // the opening, then spread along the leg and around the back of the shoe.
  function cutAngle(u, t) {
    const height = lerp(waist, floorY, t);
    const drop = clamp((startCut - height) / startCut, 0, 1);
    const gap = (ruby ? 1.48 : rose ? 0.99 : 0.69) * pow(drop, ruby ? 0.62 : 0.86);
    const center = opening * (1 - (ruby ? 1.65 : 1) * drop);
    return center + gap + u * (tau - 2 * gap);
  }
  function hem(a) {
    const front = (1 + cos(a)) * 0.5;
    if (mini) return 0.771 + 0.054 * cos(a) - 0.019 * cos(3 * a) + 0.011 * sin(7 * a);
    return floorY + 0.0024 * (1 + cos(8 * a)) + (blue ? 0.025 : 0.013) * front;
  }
  function skirt(a, t, extra = 0) {
    t = clamp(t, 0, 1);
    const rear = 0.5 - 0.5 * cos(a);
    const sweep = mini ? 0 : pow(rear, 3);
    // Fold the last part of each rear gore onto the floor. Its centerline
    // remains monotone from the waist to the hem, with no lifted hoop.
    const contact = 0.95 * sweep * smoothstep(t, 0.61, 0.99);
    const y = lerp(waist, hem(a), t + (1 - t) * contact);
    const length = max(0, (waist - y) / (waist + lift));
    const release = clamp((0.708 - y) / 0.708, 0, 1);
    const angle = a + (black ? 0.61 * sin(2.48 * length) : ivory ? -0.46 * length : 0.077 * length);
    const folds = 0.56 * cos(14 * angle) + 0.24 * cos(27 * angle + 0.45)
      + 0.13 * sin(9 * a - t * 2) + 0.07 * cos(39 * angle + 5 * t);
    const ease = extra * (0.28 + 0.72 * smoothstep(length, 0.08, 0.45));
    let width, depth, fit;
    if (princess || night || mini) {
      const bell = mini ? 0.071 * pow(t, 1.3) : (span - 0.128) * pow(length, night ? 1.64 : 1.29);
      const amplitude = mini ? 0.017 * t : (0.005 + 0.044 * length) * smoothstep(length, 0, 0.21);
      width = 0.133 + bell + ease + folds * amplitude;
      depth = 0.119 + bell * 0.79 + ease + folds * amplitude;
      fit = 1 - smoothstep(length, 0.014, mini ? 0.245 : 0.212);
      // Allow the hands to clear the side gores during a relaxed pose.
      width -= 0.015 * pow(abs(sin(a)), 6) * Math.exp(-pow((y - 0.878) / 0.105, 2));
    } else {
      const flare = (span - 0.144) * pow(release, red ? 2.78 : 2.1);
      const flutes = folds * (0.002 + 0.028 * release) * smoothstep(length, 0.25, 0.67);
      width = 0.15 - 0.008 * sin(PI * release) + flare + ease + flutes;
      depth = 0.117 + 0.027 * release + 0.67 * flare + ease + flutes;
      fit = smoothstep(y, 0.58, 0.829);
    }
    const tail = (night ? 0.65 : red ? 0.53 : cut ? 0.34 : 0.4) * sweep * pow(t, 5.1);
    const p = V(width * sin(a) * (1 + 0.44 * tail), y, 0.005 - depth * cos(a) + tail);
    if (fit > 0) p.lerp(shell(a, y, 0.0022 + ease), fit);
    return p;
  }
  function cutPoint(u, t, extra = 0) {
    return skirt(cutAngle(u, t), t, extra);
  }
  panel('underskirt', 'bottom',
    material(underskirt, red ? 10 : princess ? 15 : 12, princess ? 3.1 : 2.55, cut || mini ? 0.08 : 0.85),
    192, 76, (a, t, u) => cut ? cutPoint(u, t) : skirt(a, t), { flex: drape, closed: !cut });

  // The flounce is a separate gathered piece with a rolled edge and a
  // narrow facing. Its ornaments use the very same surface function.
  function layer(name, start, end, ease, mat, lace = false, count = 0, gather = 1) {
    function surface(a, u) {
      const top = typeof start === 'function' ? start(a) : start;
      const t = lerp(top, end(a), u);
      const angle = a + (black ? 0.48 * t : ivory ? -0.45 * t : 0.037 * u);
      const pleats = gather * (0.0078 * sin(21 * angle) + 0.0033 * sin(37 * angle + 0.7));
      const q = 0.005 + ease * (0.16 + 0.72 * u + 0.12 * sin(PI * u))
        + (0.15 + 0.85 * u) * pleats + 0.002 * u * cos(32 * a);
      const p = skirt(a, t, q);
      p.y = max(floorY, p.y - 0.004 * u ** 2 * cos(17 * a));
      return p;
    }
    panel(name, 'bottom', mat, 168, lace ? 10 : 28, surface, { flex: drape });
    if (!count) return;
    const edge = t => surface(t * tau, 1);
    cord(mini ? 0x655668 : gold, edge, mini ? 0.0009 : 0.00165, 'bottom', 264);
    for (let i = 0; i < count; i++) {
      const a = (i + 0.25) * tau / count, p = surface(a, 0.90);
      const r = mini ? 0.0021 : (0.017 + 0.009 * (i % 2)) * (tiers ? 0.93 : 1);
      const n = V(sin(a), 0, -cos(a));
      p.addScaledVector(n, 0.003);
      if (mini) pearl(0xada0af, p, r, 'bottom');
      else {
        bloom(ivory ? 0xffeddb : blue ? 0xa89ccc : 0xb89cb0, thread, p, a, r, 'bottom', false, a);
        for (const side of [-1, 1]) {
          cord(gold, t => {
            const b = a + side * (tau / count) * t * 0.42;
            const v = surface(b, 0.91 + 0.063 * sin(PI * t * 1.77));
            return v.addScaledVector(V(sin(b), 0, -cos(b)), 0.002);
          }, 0.0011, 'bottom', 12);
        }
      }
    }
  }
  if (damask) {
    layer('black floral tulle', 0, () => 0.99, 0.011, material(accent, 15, 3, 0.6, true), true);
    for (const [i, stop] of [0.36, 0.631, 0.97].entries()) {
      const edge = a => stop + 0.018 * cos(a * 3 + i) - 0.01 * cos(a);
      layer('scallop ' + i, stop - 0.132, edge, 0.034, material(accent, 17, 1, 0.53));
      layer('guipure ' + i, a => edge(a) - 0.054, a => edge(a) + 0.021,
        0.042, material(accent, 20, 1, 0.88, true), true);
    }
  } else if (mini) {
    for (let i = 3; i >= 0; i--) {
      const edge = a => 0.457 + 0.173 * i + 0.082 * cos(2 * a + 0.38 * i) + 0.016 * sin(9 * a);
      layer('gathered silk ' + i, a => edge(a) - 0.27, edge, 0.039 - i * 0.003,
        material(i % 2 ? main : accent, 19, 1.8, 0.025), false, 44, 2.25);
    }
    for (const side of [-1, 1]) for (const k of [0, 1]) {
      const a = PI + side * (0.54 + k * 0.76);
      const first = skirt(a, 0.71, 0.014);
      const ribbon = (u, t) => {
        const f = min(1, t / 0.782);
        const tail = smoothstep(t, 0.73, 1);
        const wave = sin(26 * t + side + k);
        const r = (u - 0.5) * (0.042 + 0.01 * cos(86 * t));
        return V(first.x + side * (0.052 * f + 0.017 * wave + tail * (0.14 + 0.081 * k))
          + r * cos(4 * t + k), lerp(first.y, floorY + 0.003, 1 - pow(1 - f, 1.21))
          + 0.002 * (1 + sin(71 * t)), first.z + 0.044 * f + 0.018 * sin(12 * t + k)
          + 0.26 * tail + r * sin(4 * t + k));
      };
      panel('long lace ribbon', 'bottom', material(main, 2, 8, 0.15, true), 12, 97,
        (_, t, u) => ribbon(u, t), { closed: false, flex: drape });
      cord(accent, t => ribbon(0.5, t), 0.002, 'bottom', 98);
    }
  } else if (cut) {
    if (lace) {
      panel('black lace overlay', 'bottom', material(accent, 15, 3, 0.72, true),
        152, 48, (_, t, u) => cutPoint(u, t, 0.012), { closed: false, flex: drape });
    }
    const start = (waist - startCut) / (waist - floorY);
    const ribbonColor = lace ? accent : main;
    for (let row = 0; row < (lace ? 1 : 2); row++) {
      for (const side of [0, 1]) {
        const ruche = (u, t) => {
          const h = lerp(start - 0.009, 1, t);
          const a = cutAngle(side, h);
          const wave = 42 * PI * t + 3 * u + row * PI * 0.7;
          const flare = smoothstep(t, 0, 0.096);
          const q = (u * (0.038 + (1 - row) * 0.023)) * flare;
          const p = skirt(a, h, 0.006 + 0.012 * row);
          p.x += (side ? 1 : -1) * q * cos(a) * (1 + 0.18 * cos(wave));
          p.z -= q * (0.59 + 0.45 * sin(wave)) + 0.004 * row;
          p.y = max(floorY, p.y - q * (0.44 + 0.21 * cos(wave)));
          return p;
        };
        panel('cascading flounce', 'bottom', material(ribbonColor, 3, 3, lace ? 0.46 : 0.016, lace),
          12, 152, (_, t, u) => ruche(u, t), { flex: drape, closed: false });
        cord(rose ? 0xb22438 : ruby ? 0xa7253b : 0x413343, t => ruche(1, t), 0.0017, 'bottom', 156);
      }
    }
    panel('gathered hem', 'bottom', material(ribbonColor, 22, 1.4, 0.018), 224, 11,
      (_, t, u) => cutPoint(u, 0.918 + 0.08 * t, 0.004 + 0.024 * t * (1 + 0.71 * cos(47 * u * tau))),
      { flex: drape, closed: false });
    if (rose || ruby) {
      const a = opening, p = skirt(a, rose ? 0.026 : start, 0.045);
      bloom(main, 0xac535e, p, a, 0.035, 'bottom', true);
      if (ruby) bloom(main, 0xbc3849, p.clone().add(V(0.041, -0.012, -0.006)), a, 0.027, 'bottom', true);
      if (rose) {
        for (const row of [0, 1]) {
          const path = t => skirt(0.48 - t * 1.86, 0.025 + (0.065 + row * 0.048) * sin(t * PI), 0.036);
          cord(0xcfaa91, path, 0.001, 'bottom');
          for (let i = 0; i <= 32; i++) pearl(0xffeee0, path(i / 32), 0.0045, 'bottom');
        }
        panel('hip waterfall', 'bottom', material(main, 3, 1, 0.015), 16, 75,
          (_, t, u) => skirt(0.49 + (u - 0.54) * 0.46 * (1 - 0.49 * t),
            0.016 + start * t, 0.036 + 0.025 * sin(11 * PI * t + 3 * u)), { closed: false, flex: drape });
      }
    }
  } else if (night) {
    layer('draped satin', 0.008, a => 0.62 + 0.34 * sin(a + 0.41), 0.019, material(main, 10, 1.4, 0.26));
    layer('scallop train', 0.91, () => 1, 0.023, material(accent, 22, 1, 0.57, true), true);
  } else if (tiers) {
    for (let k = 3; k >= 0; k--) {
      const end = a => 0.255 + k * 0.202 + 0.045 * (1 - cos(4 * a + k * 0.49)) - 0.025 * cos(a);
      layer('scallop ' + k, max(0.009, k * 0.192 - 0.025), end, 0.055,
        material(k % 2 ? accent : main, 10 + 2 * k, 1.06, 0.86), false, 8 + k * 2, 1.35);
      layer('lace ' + k, a => end(a) - 0.046, a => end(a) + 0.024 + 0.007 * sin(24 * a),
        0.062, material(accent, 15 + k * 2, 1, 0.95, true), true);
    }
  } else if (black || ivory) {
    for (let row = ivory ? 2 : 1; row >= 0; row--) {
      const edge = a => ivory
        ? 0.37 + row * 0.208 + (0.23 - 0.043 * row) * (0.5 - 0.5 * sin(a - 0.84)) + 0.042 * sin(5 * a + row)
        : 0.55 + 0.208 * row + 0.21 * sin(a - 0.6) + 0.028 * cos(4 * a + row);
      layer(row ? 'chiffon flounce' : 'draped satin', 0.008 + row * 0.204, edge, 0.041 - row * 0.006,
        material(ivory ? (row % 2 ? 0xd1bfb7 : main) : (row ? accent : main), 9 + 3 * row, 1.72, 0.84),
        false, 9 + row * 2);
      layer('floral edging', a => edge(a) - 0.068, a => edge(a) + 0.027 + 0.007 * cos(a * 18),
        0.045 - row * 0.006, material(main, 17, 1, 0.98, true), true);
    }
    // Folded swags gathered to the hip rosette or ivory sash.
    for (let j = 0; j < 4; j++) {
      panel('ruched bias fold', 'bottom', material(black ? accent : 0xe4d1c6, 1, 2, 0.02),
        76, 13, (_, t, u) => {
          const a = (black ? -1 : 1) * (0.74 - 2.77 * u);
          const d = 0.032 + u * (0.44 + 0.072 * j) + 0.068 * sin(PI * u);
          return skirt(a, d + 0.082 * t * sin(PI * u),
            0.027 + sin(PI * u) * (0.021 + 0.023 * sin(PI * t) + j * 0.002));
        }, { closed: false, flex: drape });
    }
  } else if (blue) {
    for (let k = 2; k >= 0; k--) {
      const edge = a => 0.35 + k * 0.181 + 0.252 * pow(0.5 - 0.5 * cos(a), 0.56) + 0.045 * cos(6 * a + k);
      layer(k ? 'organza' : 'high-low overskirt', 0.014 + k * 0.119, edge, 0.047 - k * 0.007,
        material(k === 1 ? accent : main, 10 + 2 * k, 1.54, 0.81, k === 1), false, 9 + 3 * k);
      layer('silver border', a => edge(a) - 0.048, a => edge(a) + 0.011, 0.052 - k * 0.007,
        material(accent, 19, 1, 0.84, true), true);
    }
  } else if (red) {
    for (let k = 0; k < 10; k++) {
      const point = (u, t) => skirt(tau * (k + (u - 0.5) * (0.43 + 0.49 * t)) / 10,
        0.436 + 0.56 * t, 0.003 + 0.009 * t + 0.022 * t * sin(PI * u));
      panel('gore ' + k, 'bottom', material(k % 2 ? main : accent, 1, 1.38, 0.77),
        22, 41, (_, t, u) => point(u, t), { closed: false, flex: drape });
      const a = k * tau / 10;
      bloom(0xc28a93, thread, point(0.5, 0.78), a, 0.027, 'bottom', false, a);
    }
    for (const side of [-1, 1]) {
      const vine = t => skirt(side * (0.71 + 0.31 * sin(t * 2.75 * PI)), 0.07 + t * 0.59, 0.025);
      cord(gold, vine, 0.0015, 'bottom', 66);
      for (let i = 1; i < 6; i++) {
        const t = i / 6;
        bloom(0xbb747d, thread, vine(t), side * 0.71, 0.018, 'bottom', false, t * 7);
      }
    }
  }
  // Two independently moving embroidered back godets settle at the floor.
  if (!mini && !cut) for (let i = 0; i < 2; i++) {
    panel('train inset ' + i, 'bottom', material(i ? main : accent, 12 + 2 * i, 1.95, 0.77, true),
      96, 24, (_, t, u) => {
        const a = PI + (2 * u - 1) * (0.85 + 0.46 * t - i * 0.16);
        const depth = 0.62 + i * 0.105 + 0.083 * cos(2 * a);
        const q = lerp(depth, 1, t);
        const p = skirt(a, q, 0.008 + i * 0.006);
        const feather = pow(sin(PI * u), 2);
        p.z += (0.041 + 0.076 * i) * feather * pow(t, 3);
        p.y += (0.003 + 0.004 * i) * t * (1 + 0.42 * cos(a * 21));
        return p;
      }, { closed: false, flex: (t, a, p) => drape(t, a, p) * (1 + 0.024 * i) });
  }
  // Keep garment coverage independent from the body material. The red
  // wrap has an opaque gathered bust and a separate open net waist.
  function neck(a) {
    const front = pow(max(0, cos(a)), 6);
    const side = pow(abs(sin(a)), 5);
    if (ruby) return 1.475 - 0.202 * pow(max(0, cos(a)), 26) - 0.042 * side;
    if (blue) return 1.419 + 0.017 * side;
    if (mini) return 1.405 - 0.015 * side;
    if (rose) return 1.416 - 0.017 * front + 0.006 * cos(2 * a);
    if (sweetheart || tiers || red) return 1.421 + 0.012 * abs(sin(2 * a)) - (tiers ? 0.039 : 0.029) * front;
    return 1.441 - 0.018 * side;
  }
  const waistTip = a => {
    if (rose) return 1.116;
    if (ruby) return 1.112 + 0.043 * pow(abs(cos(a)), 6);
    if (mini) return 1.085 - 0.047 * pow(abs(cos(a)), 4);
    return 1.159 - (red ? 0.028 : 0.064) * pow(abs(cos(a)), 9);
  };
  function corset(a, y, ease = 0) {
    const base = 0.0038 + 0.00064 * cos(10 * a) + 0.007 * (1 - smoothstep(y, 1.114, 1.18));
    return shell(a, y, base + ease);
  }
  function bodice(a, t) {
    const end = rose ? 1.278 - 0.012 * cos(a) : ruby ? 1.24 : waistTip(a);
    const y = lerp(neck(a), end, t);
    const gathering = rose ? 0.007 * (1.07 + sin(8 * PI * t + 2.4 * cos(a * 2))) * pow(max(0, cos(a)), 2)
      : ruby ? (0.002 + 0.004 * sin(12 * a + 0.6 * t)) * sin(t * PI) : 0;
    return corset(a, y, gathering);
  }
  panel('embroidered bodice', 'top',
    material(main, red || ivory ? 4 : 6, 1, rose || ruby || mini ? 0.014 : night ? 0.2 : 0.71), 132, 45, bodice);
  if (rose || ruby) {
    panel('waist corselet', 'top', material(rose ? 0x720c24 : accent, 9, 1.54, rose ? 0.56 : 0.035, rose),
      112, 28, (a, t) => corset(a, lerp(rose ? 1.296 : 1.261, waistTip(a), t), ruby ? 0.006 : 0));
  }
  if (!rose && !ruby && !red && !ivory) {
    panel('lace neckline', 'top', material(accent, 14, 1, 0.83, true), 144, 7, (a, t) =>
      corset(a, neck(a) + 0.016 + 0.004 * sin(a * 14) - t * 0.032, 0.004));
  }
  if (!rose && !red && !ruby) {
    panel('waist binding', 'top', material(accent, 14, 1, mini ? 0.025 : 0.65), 128, 6, (a, t) =>
      corset(a, waistTip(a) + 0.024 * (1 - t), 0.009));
  }
  const seam = mini ? 0x38323c : rose ? accent : ruby ? 0x282128 : gold;
  if (!red) {
    for (const side of [-1, 1]) for (const offset of [0, PI]) {
      for (let j = 0; j < 2; j++) {
        const line = t => {
          const a = offset + side * (0.57 + 0.56 * j - 0.22 * sin(t * PI / 2));
          return corset(a, lerp(rose ? 1.282 : ruby ? 1.256 : neck(a) - 0.004, waistTip(a) + 0.004, t),
            ruby ? 0.009 : 0.003);
        };
        cord(seam, line, rose ? 0.00185 : 0.0011);
        if (mini) for (let k = 0; k < 21; k++) pearl(0x48404a, line((k + 0.5) / 21), 0.00275);
      }
    }
  }
  if (black || night || rose || blue) {
    for (const s of [-1, 1]) {
      const strap = (t, u) => {
        const a = t * PI;
        const x = s * (0.095 + 0.009 * sin(a) + (u - 0.5) * (blue ? 0.039 : rose ? 0.009 : 0.006));
        return V(x, 1.401 + 0.099 * sin(a), -0.031 - 0.103 * cos(a) + 0.013 * sin(2 * a));
      };
      panel('shoulder strap', 'top', material(main, 1, 2, 0.03), 6, 34,
        (_, t, u) => strap(t, u), { closed: false });
      if (rose) {
        const p = strap(0.046, 0.5);
        bloom(main, 0x881e2b, p, 0.35 * s, 0.018, 'top', true);
        for (const side of [-1, 1]) {
          cord(0x23141b, t => p.clone().add(V(side * 0.023 * sin(PI * t), 0.01 * sin(2 * PI * t),
            -0.003 * sin(t * PI))), 0.0032, 'top', 16);
        }
      }
    }
  }
  if (tiers || mini || lace || damask) {
    panel('lace yoke', 'top', material(main, 12, 1, mini ? 0.34 : 0.77, true), 116, 21, (a, t) => {
      const p = corset(a, neck(a) - 0.016, 0.005);
      const r = 0.045 + 0.006 * t;
      const surface = V(r * sin(a), 1.523, 0.007 - r * cos(a)).lerp(p, t);
      surface.z -= 0.012 * max(0, cos(a)) * sin(t * PI);
      return surface;
    });
  }
  if (tiers || mini || lace || damask || rose) {
    const r = rose ? 0.04 : 0.049;
    panel('collar', 'top', material(rose ? 0x1e121b : main, 15, 1, rose || mini ? 0.1 : 0.85), 80, 6,
      (a, t) => V(r * sin(a), 1.534 - (rose || mini ? 0.016 : 0.032) * t, 0.006 - r * cos(a)));
    if (rose) bloom(main, accent, V(-0.017, 1.524, -0.035), -0.25, 0.019, 'top', true);
    if (tiers || lace) {
      pearl(gold, V(0, 1.514, -0.048), 0.009, 'top', 1.25);
      pearl(0x423155, V(0, 1.514, -0.052), 0.007, 'top', 1.24);
      for (let i = 0; i < 2; i++) {
        cord(0x95859d, t => {
          const a = (2 * t - 1) * 1.1;
          return corset(a, 1.484 - (0.061 - i * 0.019) * sin(PI * t), 0.012);
        }, 0.0011);
      }
    }
  }

  if (puffed || blue || ivory) {
    for (const s of [-1, 1]) {
      const sleeve = (a, t, ease = 0) => {
        const x = 0.118 + (blue || ivory ? 0.388 : 0.418) * t;
        const cap = mini ? 0 : (puffed || blue ? 0.023 : 0.011) * Math.exp(-((t - 0.09) ** 2) / 0.006);
        const bell = blue || ivory || ruby
          ? (ruby ? 0.066 : 0.084) * pow(smoothstep(t, 0.44, 1.14), 1.15) : mini ? 0.013 * t : 0;
        const r = 0.046 - 0.014 * t + cap + bell + (0.0016 + cap * 0.19 + bell * 0.14) * sin(10 * a + t) + ease;
        return V(s * x, 1.446 + r * cos(a), -0.002 - 0.013 * t + r * sin(a));
      };
      const capOnly = lace || damask;
      const flexible = { arm: true, flex: t => (capOnly ? 0.24 : 0.13) * t };
      if (!capOnly) {
        panel('sleeve', 'top', material(main, 6, 2.55, mini || ruby ? 0.12 : tiers ? 0.76 : 0.41, tiers || mini),
          72, 38, (a, t) => sleeve(a, t), flexible);
      }
      if (tiers || capOnly || blue) {
        for (let layer = 0; layer < (blue ? 1 : 2); layer++) {
          panel('petal sleeve', 'top', material(layer ? accent : main, 9, 1, 0.58, layer === 1 || lace), 72, 14,
            (a, t) => sleeve(a, 0.031 + (layer ? 0.204 : 0.25) * t + 0.012 * t * cos(9 * a),
              0.006 + 0.021 * t * (1 + 0.47 * cos(8 * a)) + layer * 0.004), flexible);
        }
      }
      if (capOnly) continue;
      if (blue || ivory || ruby) {
        for (let k = 0; k < (ruby ? 3 : 2); k++) {
          const d = (ruby ? 0.69 + k * 0.132 : 0.82 + k * 0.165);
          const bell = (a, t) => sleeve(a, d - 0.19 + t * 0.23 + 0.027 * cos(6 * a) * t,
            0.004 + 0.024 * t + 0.011 * t * sin(12 * a + k));
          panel('bell flounce', 'top', material(main, 10, 1.1, ruby ? 0.04 : 0.81),
            88, 19, bell, { arm: true, flex: t => 0.13 + 0.17 * t });
          panel('scalloped cuff', 'top', material(ruby ? main : accent, 10, 1, ruby ? 0.06 : 0.97, !ruby),
            88, 8, (a, t) => bell(a, 0.82 + 0.26 * t + 0.025 * sin(20 * a)),
            { arm: true, flex: t => 0.29 + 0.03 * t });
        }
      } else {
        panel('lace cuff', 'top', material(accent, 8, 1, mini ? 0.16 : 0.91, true), 64, 12,
          (a, t) => sleeve(a, 0.82 + 0.2 * t + 0.011 * cos(8 * a), 0.003 + 0.008 * t), flexible);
      }
    }
  }
  if (red || ivory) {
    // Overlapping, off-shoulder satin. The cloth folds back on itself
    // at the neckline, including on the rear of the garment.
    for (const face of [0, PI]) for (const side of [-1, 1]) {
      const fold = (u, t) => {
        const a = face + side * (-0.17 + u * 2.02);
        const y = 1.43 + 0.055 * sin(PI * 0.78 * u) - 0.066 * t + 0.007 * sin(2 * PI * t);
        const p = corset(a, y, 0.008 + 0.014 * sin(PI * t) + 0.025 * u + 0.005 * side + 0.003 * cos(5 * PI * t));
        p.x += cos(face) * side * 0.018 * smoothstep(u, 0.59, 1);
        p.z -= cos(face) * 0.018 * (1 - u);
        return p;
      };
      panel('satin fold', 'top', material(main, 4, 1, 0.09), 54, 22,
        (_, t, u) => fold(u, t), { closed: false });
      panel('embroidered fold', 'top', material(accent, 7, 1, 0.61, true), 54, 9,
        (_, t, u) => fold(u, -0.17 + 0.32 * t), { closed: false });
      cord(gold, t => fold(t, 0), 0.00165);
    }
  }
  if (black || night) {
    const p = skirt(-0.81, 0.043, 0.081);
    p.z -= 0.018;
    bloom(accent, 0x6c5366, p, -0.64, 0.049, 'top', true);
  }
  if (black) {
    // Two curved paths make a tapered crescent with an open center.
    const at = t => corset(-0.17 + t * 0.32, 1.283, 0.014);
    panel('silver crescent', 'top', material(0xf3dbbf, 1, 1, 0), 6, 53, (_, t, u) => {
      const angle = (t - 0.5) * PI * 1.25;
      const p = at(0.46);
      p.x += 0.004 - 0.024 * cos(angle) + u * 0.009 * sin(PI * t);
      p.y += 0.028 * sin(angle);
      p.z -= 0.002 * sin(PI * u);
      return p;
    }, { closed: false });
  }
  if (black || ivory || red || tiers) {
    for (const s of [-1, 1]) {
      const path = t => corset(s * (0.12 + 0.67 * t + 0.132 * sin(4 * PI * t)),
        1.148 + 0.245 * t, 0.011);
      cord(gold, path, 0.00145, 'top', 48);
      for (const t of [0.27, 0.73, 0.95]) {
        const p = path(t);
        pearl(thread, p, 0.0038);
        if (ivory || red) bloom(ivory ? 0xffe8ca : 0xcf8f97, thread, p, s * 0.59, 0.013, 'top', false, t);
      }
    }
  }
  if (ruby) {
    for (const side of [-1, 1]) {
      panel('turned collar', 'top', material(main, 1, 1, 0.01), 34, 9,
        (_, t, u) => corset(side * (0.17 + 1.54 * u + 0.21 * t),
          1.498 - 0.029 * u - t * (0.093 - 0.064 * u), 0.009 + 0.013 * sin(PI * t)),
        { closed: false });
      panel('pleated placket', 'top', material(accent, 2, 1, 0.028), 12, 72, (_, t, u) => {
        const a = side * (0.022 + 0.46 * t + 0.13 * u);
        return corset(a, neck(side * (0.022 + 0.46 * t)) - 0.008 - 0.011 * u,
          0.012 + 0.009 * u * cos(28 * PI * t));
      }, { closed: false });
    }
    for (let i = 0; i < 5; i++) pearl(0xbf934d, corset(0, 1.253 - i * 0.024, 0.017), 0.0049);
  }
  if (blue) {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const a = s * (0.47 - i * 0.05), y = 1.394 - 0.049 * i;
      const p = corset(a, y, 0.012);
      pearl(0xd5b994, p, 0.0058);
      cord(0xeddbcc, t => corset(a + 0.084 * sin(t * tau), y + 0.0052 * cos(t * tau), 0.014),
        0.0017, 'top', 16);
    }
  }
  if (mini || lace || damask) {
    panel('floral net', 'top', material(accent, 9, 1.8, mini ? 0.11 : 0.45, true), 100, 30,
      (a, t) => bodice(a, t).add(V(0.0021 * sin(a), 0, -0.0021 * cos(a))));
  }
  if (lace || damask || tiers || black || mini) {
    for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
      cord(mini ? 0x29232f : gold, t => corset(PI + side * (0.41 * t - 0.205),
        1.381 - (i + t) * 0.028, 0.008 + side * 0.0016), 0.0014, 'top', 8);
    }
  }
  if (cape) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        panel(k ? 'cape lace' : 'cape', 'top', material(0x140f1b, 10, 1, k ? 0.88 : 0.21, k === 1),
          88, k ? 10 : 33, (_, v, u) => {
            const a = side * (u * (PI + 0.05) + 0.17 * v);
            const t = k ? 0.85 + 0.192 * v : v;
            const r = 0.092 + 0.154 * pow(t, 0.57) + 0.012 * sin(a * 18) * t + 0.005 * k;
            return V(r * sin(a) * 1.34, 1.543 - 0.414 * t + 0.054 * t * cos(a), -r * cos(a));
          }, { closed: false, flex: (t) => k ? 0.45 + 0.09 * t : 0.52 * t });
      }
    }
  }
  finish();
  const { geometry, material: light } = fabric.glints(anchors);
  const glints = add(host, geometry, light, id + ' / embroidery highlights', 'detail');
  glints.renderOrder = 10;
  glints.userData.evening = true;
  glints.userData.garment = id;
  pieces.push(glints);
  return { pieces, advance: fabric.step, dispose: fabric.dispose };
}
