import { edgeSprings } from './hem.js?v=777';
import { makeOrnament } from './ornaments.js?v=777';
import { ornaments } from '../../../atelier/evening.js?v=777';
import { bracelet } from './bracelets.js?v=777';
import { gemstones } from './jewellery.js?v=777';
import { jewels } from '../../../atelier/faculty.js?v=777';
import { chairTrajectory } from './chair-motion.js?v=777';
import * as T from '../vendor/three/build/three.module.js';
import { volumes } from '../../../atelier/catalog.js?v=777';
import { equipment } from './equipment.js?v=777';
import { v, fade } from '../Animation/pose.js?v=777';

const tau = Math.PI * 2,
  gold = 0xe5be75;
export function kit(root) {
  const mats = new Map();
  function mat(c, metalness = 0, roughness = 0.61) {
    if (c?.isMaterial) return c;
    const k = [c, metalness, roughness].join();
    if (!mats.has(k))
      mats.set(k, new T.MeshStandardMaterial({ color: c, roughness, metalness, side: T.DoubleSide }));
    return mats.get(k);
  }
  function mesh(parent, geo, c, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(geo, mat(c));
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function group(parent = root, x = 0, y = 0, z = 0) {
    const o = new T.Group();
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function box(p, c, x, y, z, w, h, d) {
    return mesh(p, new T.BoxGeometry(w, h, d), c, x, y, z);
  }
  function ball(p, c, x, y, z, w, h = w, d = w) {
    const o = mesh(p, new T.SphereGeometry(1, 20, 12), c, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function tube(p, c, path, r, n = 28) {
    return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(path.map((a) => v(...a))), n, r, 8, false), c);
  }
  function ring(p, c, x, y, z, r, b) {
    return mesh(p, new T.TorusGeometry(r, b, 10, 44), c, x, y, z);
  }
  function surface(p, w, h, paint) {
    const canvas =
      typeof OffscreenCanvas === 'function'
        ? new OffscreenCanvas(512, 640)
        : document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    ctx.translate(0, 640);
    ctx.scale(1, -1);
    paint(ctx);
    const map = new T.DataTexture(
      new Uint8Array(ctx.getImageData(0, 0, 512, 640).data.buffer),
      512,
      640,
      T.RGBAFormat
    );
    map.needsUpdate = true;
    map.generateMipmaps = true;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return mesh(p, new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: 0.68 }));
  }
  return { mat, mesh, box, ball, tube, ring, group, surface };
}

export function clear(root) {
  const materials = new Set(),
    geometries = new Set();
  root.traverse((o) => {
    if (o.geometry) geometries.add(o.geometry);
    if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m);
  });
  materials.forEach((m) => {
    m.map?.dispose();
    m.dispose();
  });
  geometries.forEach((g) => g.dispose());
  root.clear();
}

function bindBook(parent, id, k) {
  const { mat, box, ball, ring, surface } = k;
  const [title, sub, col, foil, w, h, d] = volumes[id],
    screen = id === 'tablet',
    board = id === 'board';
  const brass = mat(foil, 0.43, 0.32),
    cover = mat(col, 0.12, 0.49);
  box(parent, screen || board ? cover : 0xe7d4ae, 0, 0, 0, w - 0.006, h - 0.009, d - 0.006);
  for (const s of [-1, 1]) box(parent, cover, 0, 0, s * (d / 2 - 0.002), w, h, 0.004);
  if (!screen && !board) {
    ball(parent, cover, -w * 0.484, 0, 0, 0.008, h * 0.503, d * 0.54);
    for (let i = -2; i <= 2; i++) box(parent, brass, -w * 0.477, h * 0.196 * i, 0, 0.012, 0.004, d + 0.001);
    for (let i = 1; i < 9; i++)
      box(parent, 0xbca783, w / 2 - 0.0027, 0, (i / 10 - 0.5) * (d - 0.006), 0.001, h - 0.01, 0.0007);
    box(parent, 0xb95239, w * 0.31, -h * 0.511, 0.002, 0.012, 0.03, 0.002);
  }
  const panel = surface(parent, w * 0.956, h * 0.975, (c) => {
    const hex = (x) => '#' + x.toString(16).padStart(6, '0');
    c.fillStyle = hex(col);
    c.fillRect(0, 0, 512, 640);
    if (!screen && !board) {
      let s = 73;
      const rand = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 53000; i++) {
        c.fillStyle = i % 2 ? '#ffebc012' : '#00000014';
        c.fillRect(512 * rand(), 640 * rand(), 0.9 + rand(), 0.9 + rand());
      }
      const gradient = c.createLinearGradient(0, 0, 512, 0);
      for (const [x, k] of [
        [0, '#00000066'],
        [0.016, '#fff6d627'],
        [0.04, '#0903056a'],
        [0.065, '#ffffff05'],
        [0.91, '#ffe7cd07'],
        [1, '#00000044'],
      ])
        gradient.addColorStop(x, k);
      c.fillStyle = gradient;
      c.fillRect(0, 0, 512, 640);
      c.strokeStyle = hex(foil);
      c.lineWidth = 1.8;
      c.strokeRect(23, 24, 465, 588);
      for (const x of [35, 476])
        for (const y of [37, 602]) {
          c.save();
          c.translate(x, y);
          c.rotate(Math.PI / 4);
          c.fillStyle = hex(foil);
          c.fillRect(-6, -6, 12, 12);
          c.restore();
        }
    }
    c.fillStyle = c.strokeStyle = hex(foil);
    c.lineWidth = 4;
    c.strokeRect(14, 15, 483, 607);
    if (board) {
      c.lineWidth = 3;
      for (let i = 0; i < 18; i++) {
        const y = 60 + i * 26;
        c.beginPath();
        c.moveTo(32, y);
        c.lineTo(80, y);
        c.lineTo(124, y + 23);
        c.lineTo(482, y + 23);
        c.stroke();
      }
      for (const [x, y, w0, h0] of [
        [113, 120, 172, 172],
        [314, 60, 97, 111],
        [322, 210, 120, 79],
        [135, 328, 256, 96],
      ]) {
        c.fillStyle = '#19282a';
        c.fillRect(x, y, w0, h0);
        c.strokeRect(x + 14, y + 14, w0 - 28, h0 - 28);
      }
      c.fillStyle = '#efdf75';
      for (let i = 0; i < 24; i++) c.fillRect(28 + 19 * i, 560, 10, 59);
      return;
    }
    c.textAlign = 'center';
    c.font = '600 23px sans-serif';
    c.fillText('G R A D U A T E   C S', 256, 69);
    c.font = 'bold 70px serif';
    c.fillText(title, 256, 169, 431);
    c.font = 'bold 47px sans-serif';
    c.fillText(sub, 256, 235, 428);
    c.fillRect(68, 268, 376, 3);
    c.lineWidth = 4;
    for (let j = 0; j < 5; j++) {
      c.beginPath();
      for (let i = 0; i < 61; i++) {
        const x = 66 + i * 6.3,
          y =
            369 + 15 * j + (screen ? Math.sin(i * 0.4 + j * 0.3) * 41 : Math.sin(i * 0.14 + j * 0.42) * 37);
        if (!i) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    c.font = '25px serif';
    c.fillText(screen ? 'CPU    /    64 samples' : 'Computer Science', 256, 578);
  });
  panel.position.z = d * 0.5 + 0.0006;
  if (screen) ring(parent, 0x9ea8ad, 0, -0.107, d / 2 + 0.002, 0.004, 0.001);
  if (board)
    for (let i = -2; i <= 2; i++)
      box(
        parent,
        mat(i === 1 ? 0xb9fc56 : 0xc8d4c8, 0.28),
        i * 0.021,
        0.084,
        d / 2 + 0.002,
        0.013,
        0.009,
        0.007
      );
}

function scarf(parent, id, depth, k, book) {
  const { mat, mesh, group, tube } = k;
  const cloth = {
    quad: [0x542232, 0xd5a164, 0x18233b],
    sand: [0xd9c6a4, 0xf6e8cf, 0x998068],
    ocean: [0x19375a, 0x83b2c0, 0x152a47],
    oxblood: [0x81283b, 0xd8906b, 0x49112b],
  }[id];
  const colour = new T.Color(),
    wool = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.96 });
  const knitted = (m, n, fn, tail = false) => {
    const pos = [],
      colors = [],
      index = [];
    for (let i = 0; i <= m; i++)
      for (let j = 0; j <= n; j++) {
        const a = i / m,
          b = j / n,
          p = fn(a, b);
        pos.push(...p);
        const band = id === 'quad' && (i % 27 < 3 || j % 21 < 2),
          edge = tail && (j === 2 || j === n - 2 || i === m - 5 || i === m - 8);
        colour.set(cloth[edge ? 1 : band ? 2 : id === 'quad' && (i % 27 === 5 || j % 21 === 5) ? 1 : 0]);
        colour.multiplyScalar(0.91 + 0.09 * Math.cos(j * 2.81) + 0.055 * Math.sin(i * 2.7));
        colors.push(...colour.toArray());
        const ix = i * (n + 1) + j;
        if (i && j) index.push(ix - n - 2, ix - 1, ix, ix - n - 2, ix, ix - n - 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return mesh(parent, g, wool);
  };
  const radius = depth(1.405);
  // A hanging end should bridge recesses instead of copying each seam.
  const samples = Array.from({ length: 85 }, (_, i) => {
    const y = 0.82 + i * 0.01;
    let outer = 0;
    for (let j = -8; j <= 8; j++)
      outer = Math.max(outer, depth(y + j * 0.01) - 0.006 * Math.max(0, Math.abs(j) - 2));
    return outer + 0.019;
  });
  const front = (y) => {
    const u = T.MathUtils.clamp((y - 0.82) * 100, 1, 81),
      i = Math.floor(u);
    const z = (k) => (samples[k - 1] + 2 * samples[k] + samples[k + 1]) / 4;
    return T.MathUtils.lerp(z(i), z(i + 1), u - i);
  };
  for (const s of [-1, 1]) {
    knitted(40, 112, (a, b) => {
      const th = tau * b,
        sec = tau * a,
        bulge = 0.022 * Math.cos(sec) + 0.0025 * Math.sin(th * 7 + sec);
      const cosine = Math.cos(th);
      const clearance = depth.shoulder ? 0.066 * (1 - T.MathUtils.smoothstep(cosine, 0.3, 0.93)) : 0;
      const y =
        1.452 + clearance + s * 0.025 + 0.033 * Math.sin(sec) - 0.041 * cosine + 0.011 * s * Math.sin(th);
      const edge =
        Math.min(0.149, depth.rim(th) + 0.01) * (1 - 0.31 * T.MathUtils.smoothstep(y, 1.433, 1.49));
      const side = Math.max(0.106, edge);
      const radial =
        Math.max(0.111, edge, depth.hood ? 0.158 : 0.114) +
        Math.max(0, radius + 0.012 - edge) * T.MathUtils.smoothstep(cosine, -0.12, 0.75);
      const c = Math.cos(th),
        x = (side + bulge) * Math.sin(th);
      const outer = -0.006 + c * (radial + bulge);
      const lift = T.MathUtils.smoothstep(c, 0.08, 0.7) * (1 - T.MathUtils.smoothstep(y, 1.437, 1.5));
      return [x, y, Math.max(outer, T.MathUtils.lerp(outer, front(y) + bulge + 0.025, lift))];
    });
  }
  const tails = [];
  for (const s of [-1, 1]) {
    const l = s < 0 ? 0.44 : book ? 0.184 : 0.353;
    const fn = (a, b) => {
      const x = s * (0.055 + 0.012 * Math.sin(a * 3)) - (s < 0 && book ? 0.019 * a : 0) + (b - 0.5) * 0.083;
      const y = 1.419 - l * a + 0.012 * (b - 0.5) * s;
      return [
        x,
        y,
        Math.max(front(y), radius + 0.02 - 0.148 * a) +
          0.007 * Math.sin(b * Math.PI) +
          0.002 * Math.cos(b * 13 + a * 3) +
          0.005 * a,
      ];
    };
    const tail = knitted(102, 37, fn, true);
    const tassels = group(parent);
    for (let j = 0; j < 16; j++) {
      const [x, y, z] = fn(1, j / 15);
      tube(
        tassels,
        cloth[j % 4 ? 0 : 1],
        [
          [x, y, z],
          [x + 0.001, y - 0.013, z + 0.001],
          [x + 0.003 * Math.sin(j), y - 0.024 - 0.004 * Math.sin(j * 5), z + 0.003],
        ],
        0.0017,
        6
      );
    }
    const pos = tail.geometry.attributes.position;
    tails.push((a, b) => {
      for (let j = 0; j < pos.count; j++) {
        const f = (Math.floor(j / 38) / 102) ** 2;
        const y = rest[3 * j + 1] + f * Math.abs(a) * 0.14;
        pos.setXYZ(j, rest[3 * j] + f * a, y, Math.max(rest[3 * j + 2] + b * f, front(y) - 0.006));
      }
      tassels.position.set(a, Math.abs(a) * 0.14, b);
      pos.needsUpdate = true;
    });
    const rest = pos.array.slice();
  }
  return (a) =>
    tails.forEach((fn, i) =>
      fn(a * (i && book ? 0.12 : i ? 0.69 : 1), Math.abs(a) * (book ? 0.093 : 0.27))
    );
}

// The front envelope is evaluated after mixing garments, in bind space, at 1 cm intervals.
export function clearance(sets, look) {
  const front = new Float32Array(68),
    rim = new Float32Array(48);
  for (const set of sets)
    set.group.traverse((o) => {
      const g = o.geometry;
      if (!o.visible || !g?.userData.pieces) return;
      const p = g.attributes.position;
      for (const i of g.index.array) {
        const x = -p.getX(i),
          y = p.getY(i),
          d = -p.getZ(i);
        if (y >= 1.393 && y < 1.51 && Math.abs(x) < 0.18) {
          const at = Math.round((Math.atan2(x, d) * 48) / tau),
            r = Math.hypot(x, d);
          if (r < 0.215)
            for (let k = -2; k <= 2; k++) {
              const n = (at + k + 48) % 48;
              const line = 1.429 - 0.042 * Math.cos((n * tau) / 48);
              const h = 1 - T.MathUtils.smoothstep(line - y, 0, 0.049);
              rim[n] = Math.max(rim[n], r * h);
            }
        }
        if (Math.abs(p.getX(i)) > 0.136) continue;
        const row = Math.floor((p.getY(i) - 0.88) * 100),
          z = -p.getZ(i);
        if (row < 0 || row >= front.length || z > 0.26) continue;
        for (let j = Math.max(0, row - 3); j <= Math.min(front.length - 1, row + 3); j++)
          front[j] = Math.max(front[j], z);
      }
    });
  const depth = (y) =>
    Math.max(
      0.105,
      look.top === 'doctoral' ? 0.176 : 0,
      front[T.MathUtils.clamp(Math.floor((y - 0.88) * 100), 0, 67)] + 0.005
    );
  depth.hood = ['gray', 'black', 'free'].includes(look.top);
  depth.rim = (a) => {
    const u = (a * 48) / tau,
      i = Math.floor(u);
    return T.MathUtils.lerp(rim[i % 48], rim[(i + 1) % 48], u - i);
  };
  return depth;
}

export function makeAccessories(parent, wardrobe, cast) {
  const root = new T.Group();
  root.name = 'Accessory display';
  parent.add(root);
  let ornament,
    stones,
    wrap,
    gear,
    live,
    book,
    ears,
    wristMotion,
    charm,
    tails,
    lastAngle,
    grip,
    target,
    handVertices,
    bookScale;
  let fall = 0,
    velocity = 0;
  const temp = v(),
    inv = new T.Matrix4(),
    q = new T.Quaternion(),
    up = v(0, 1, 0);
  function fit() {
    const p = wardrobe.pieces;
    if (live === p) return grip;
    clear(root);
    live = p;
    const k = kit(root),
      { mesh, box, mat, group, ring, ball, tube } = k;
    ornament = ornaments[p.hat] ? makeOrnament(k, p.hat, cast) : null;
    const fit = cast?.fit,
      sc = p.scarf;
    const depth = fit?.depth || wardrobe.depth;
    const scale = fit ? cast.bodyHeight / fit.height : 1;
    stones = jewels.neck[p.neck] || jewels.ears[p.ears] ? gemstones(k, cast, parent) : null;
    const id = p.gadget,
      vol = volumes[id];
    grip = null;
    book = ears = wristMotion = charm = tails = null;
    gear = null;
    wrap = null;
    if (sc) {
      wrap = group();
      wrap.name = 'Scarf';
      wrap.scale.setScalar(scale);
      tails = scarf(wrap, sc, depth, k, !!vol);
    }
    if (id && !vol) {
      let pad = 0.157;
      for (let y = 0.82; y <= 1.28; y += 0.015) pad = Math.max(pad, depth(y));
      const level = Math.min(0.278, pad + 0.062 + (sc ? 0.035 : 0) + (p.neck ? 0.008 : 0));
      gear = equipment(group(), id, k);
      grip = { gear: id, level };
    }
    if (vol) {
      book = group();
      book.name = id;
      bindBook(book, id, k);
      const [w, h, d] = vol.slice(4);
      bookScale = fit ? scale : 1;
      let space = p.model ? 0.142 : 0.128;
      for (let y = 1.075; y <= 1.365; y += 0.008) space = Math.max(space, depth(y));
      const z = Math.min(0.273, space + (sc ? 0.038 : 0.012) + (p.neck ? 0.022 : 0) + d / 2);
      target = v(0.012, 1.069 + h / 2, z).multiplyScalar(bookScale);
      book.position.copy(target);
      book.rotation.set(-0.033, 0.022, -0.053);
      // Place the elbow beyond the fore edge, then reach across the front.
      grip = v(0.012 + w / 2 + 0.041, 1.138, z + d / 2 + 0.026).multiplyScalar(bookScale);
      grip.thin = id === 'tablet' || id === 'board';
      handVertices = [];
      const attr = wardrobe.body.geometry.attributes.position;
      for (let i = 0; i < attr.count; i++) if (attr.getX(i) < -0.646) handVertices.push(i);
    }
    if (p.ears || ['elf', 'sylvan'].includes(p.earShape)) {
      ears = group();
      for (const s of [-1, 1]) {
        const face = cast?.portrait;
        const x = s * (face?.sex === 'f' ? 0.079 : face?.id === 'scholar' ? 0.098 : 0.082);
        if (['elf', 'sylvan'].includes(p.earShape)) {
          const long = p.earShape === 'sylvan';
          const outline = new T.Shape();
          outline.moveTo(0, 0);
          outline.quadraticCurveTo(0.028, -0.004, long ? 0.071 : 0.052, long ? 0.059 : 0.031);
          outline.quadraticCurveTo(0.022, 0.038, 0.001, 0.03);
          outline.closePath();
          const shell = mesh(
            ears,
            new T.ExtrudeGeometry(outline, {
              depth: 0.005,
              bevelSize: 0.002,
              bevelThickness: 0.003,
              bevelSegments: 3,
              curveSegments: 12,
            }),
            0xf4cdb9,
            s * 0.072,
            0.017,
            0.005
          );
          shell.scale.x = s;
          const inset = mesh(ears, new T.ShapeGeometry(outline), 0xd79786, s * 0.079, 0.025, 0.014);
          inset.scale.set(s * 0.62, 0.6, 1);
        }
        if (!p.ears) continue;
        if (jewels.ears[p.ears]) {
          stones.earrings(ears, p.ears, s);
          continue;
        }
        ball(ears, mat(p.ears === 'pearl' ? 0xfff7e3 : gold, 0.28), x, 0.027, 0.017, 0.006);
        if (p.ears !== 'pearl') {
          ring(ears, mat(p.ears === 'onyx' ? 0x222338 : gold, 0.5), x, 0.015, 0.016, 0.011, 0.0019);
          if (p.ears === 'orbital') ball(ears, mat(0x287582, 0.3), x, -0.002, 0.016, 0.005, 0.009, 0.005);
        }
      }
    }
    if (jewels.neck[p.neck]) {
      charm = group();
      stones.necklace(charm, p.neck);
    } else if (p.neck) {
      charm = group();
      const pass = p.neck === 'idcard',
        tag = p.neck === 'insignia',
        h = pass ? 1.195 : 1.253;
      const center = sc ? -0.009 : 0,
        z = depth(h) + (sc ? 0.006 : 0.012);
      for (let s of [-1, 1]) {
        const coords = Array.from({ length: 16 }, (_, i) => {
          const a = i / 15,
            y = 1.47 - a * (1.47 - h);
          return [center * a + s * 0.065 * (1 - a), y, depth(y) + 0.008 - 0.062 * (1 - fade(a, 0, 0.22))];
        });
        tube(charm, pass ? 0x293960 : gold, coords, pass ? 0.004 : 0.0015);
      }
      if (tag) {
        const rim = mat(0xcba764, 0.48, 0.32);
        ring(charm, rim, center, h - 0.002, z, 0.008, 0.0016);
        box(charm, rim, center, h - 0.033, z, 0.041, 0.055, 0.005);
        box(charm, 0x9b332a, center, h - 0.033, z + 0.003, 0.035, 0.049, 0.003);
        for (const side of [-1, 1])
          box(charm, rim, center + side * 0.006, h - 0.032, z + 0.005, 0.002, 0.028, 0.001).rotation.z =
            side * 0.34;
        ball(charm, 0xf5d792, center, h - 0.03, z + 0.006, 0.003);
      } else if (pass) {
        box(charm, 0x233e55, center, h - 0.041, z, 0.069, 0.092, 0.006);
        box(charm, 0xf6f1e8, center, h - 0.045, z + 0.004, 0.061, 0.073, 0.002);
        for (let i = 0; i < 4; i++)
          box(
            charm,
            i ? 0x355169 : 0x237e7c,
            center,
            h - 0.024 - 0.013 * i,
            z + 0.006,
            0.045 - 0.004 * i,
            i ? 0.003 : 0.01,
            0.002
          );
      } else {
        ring(charm, gold, center, h - 0.012, z, 0.014, 0.003);
        box(charm, 0x18787c, center, h - 0.012, z, 0.015, 0.015, 0.005).rotation.z = 0.78;
      }
    }
    if (p.wrist) {
      const radius = fit
        ? T.MathUtils.clamp(fit.band + 0.003, 0.0245, 0.038) * scale
        : ['tennis', 'marble', 'links', 'riviera'].includes(p.top)
          ? 0.028
          : 0.037;
      wristMotion = bracelet(k, p.wrist, radius);
    }
    fall = velocity = 0;
    lastAngle = undefined;
    return grip;
  }
  const trim = edgeSprings();
  const arc = chairTrajectory();
  function update(body, dt, amount, slide, camera, keyLight) {
    const j = body.joints,
      angle = parent.rotation.y;
    if (!dt || lastAngle == null) {
      fall = velocity = 0;
    } else {
      const turn = T.MathUtils.clamp(
        Math.atan2(Math.sin(angle - lastAngle), Math.cos(angle - lastAngle)) / dt,
        -6,
        6
      );
      const goal = T.MathUtils.clamp(0.014 * turn - 0.012 * slide + 0.047 * body.step, -0.075, 0.075),
        n = Math.ceil(dt * 120),
        h = dt / n;
      for (let i = 0; i < n; i++) {
        velocity += h * (68 * (goal - fall) - 8.2 * velocity);
        fall += h * velocity;
      }
    }
    arc.advance(dt, lastAngle == null ? 0 : Math.atan2(Math.sin(angle - lastAngle), Math.cos(angle - lastAngle)));
    lastAngle = angle;
    // Follow the moving shoulder midpoint, with clearance for forward flexion.
    if (wrap) {
      const center = temp.copy(j[1].shoulder).lerp(j[-1].shoulder, 0.5);
      const y = (cast?.fit?.arm || 1.39) * wrap.scale.y;
      wrap.position.set(center.x, center.y - y, Math.max(0, center.z - 0.006));
    }
    let free = fall * 0.64 + 0.56 * arc.sample(0.7);
    if (tails || ornament || charm || ears || wristMotion) {
      trim.advance(dt, angle, slide || 0, 0, j[1].wrist.y, body.step || 0, j.legs);
      free += 0.63 * (trim.out[1].x + trim.out[4].x);
    }
    ornament?.(j, free);
    tails?.(free);
    gear?.(body, fall);
    if (charm && !jewels.neck[live.neck]) charm.rotation.y = -free * 0.94;
    if (ears) {
      ears.position.copy(j.head);
      ears.quaternion.copy(j.headQ);
      if (!jewels.ears[live.ears]) ears.rotateZ(0.97 * free);
    }
    stones?.animate(dt, free, camera, keyLight);
    wristMotion?.(j[-1], dt, free, camera, keyLight);
    if (book) {
      amount = fade(amount, 0.61, 1);
      book.visible = amount > 0.001;
      book.scale.setScalar(amount * bookScale);
      book.position.copy(target);
      book.position.y -= 0.12 * (1 - amount);
      if (!book.visible) return;
      // Seat the cover against the skinned palm after IK. Include the fingertip subdivision.
      const regions = cast?.hands || [{ mesh: wardrobe.body, ids: handVertices }];
      q.copy(book.quaternion).invert();
      const [w, h, d] = volumes[live.gadget].slice(4);
      let clearance = 0.4;
      for (const { mesh: skin, ids } of regions) {
        inv.copy(parent.matrixWorld).invert().multiply(skin.matrixWorld);
        for (const i of ids) {
          skin.getVertexPosition(i, temp);
          temp.applyMatrix4(inv).sub(book.position).applyQuaternion(q).divideScalar(bookScale);
          if (Math.abs(temp.x) < w * 0.5 + 0.007 && Math.abs(temp.y) < h * 0.5 + 0.012)
            clearance = Math.min(clearance, temp.z);
        }
      }
      if (amount > 0.9999 && clearance < 0.4) {
        const delta = T.MathUtils.clamp(clearance - d * 0.5 - 0.0018, -0.012, 0.024);
        book.translateZ(delta * bookScale);
        book.userData.palmGap = clearance - d * 0.5 - delta;
      }
    }
  }
  return {
    fit,
    update,
    dispose() {
      clear(root);
      root.removeFromParent();
    },
  };
}
