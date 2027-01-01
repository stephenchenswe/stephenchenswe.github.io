import { shoeGlow } from './moonlight.js?v=777';
import { court, courtUpper } from './court-shoes.js?v=777';
import { laceSandal } from './lacing.js?v=777';
import * as T from '../vendor/three/build/three.module.js';
import { mergeGeometries } from '../vendor/three/examples/jsm/utils/BufferGeometryUtils.js';

// Cross sections in mm, measured on the shared Chair foot before skinning.
// z (toe to heel), centre, half width, footbed, top of the metatarsals.
const last = [
  [-135, 36, 2, 7.4, 21],
  [-129, 36, 17, 6.2, 24],
  [-119, 36, 26, 4.8, 27],
  [-106, 41, 33, 4, 29],
  [-94, 42, 37, 4, 33],
  [-82, 43, 40, 4, 35],
  [-70, 43, 41, 4, 44],
  [-58, 43.5, 42, 6, 55],
  [-46, 44, 43, 9, 67],
  [-34, 45, 42, 11, 78],
  [-22, 44, 40, 15, 98],
  [-10, 44, 37, 22, 119],
  [2, 43, 33, 29, 139],
  [14, 40, 31, 32, 141],
  [32, 41, 34, 33, 145],
  [48, 40, 34, 32, 143],
  [60, 37, 31, 33, 143],
  [74, 35, 26, 36, 140],
  [83, 35, 18, 39, 100],
  [90, 35, 2, 43, 76],
];
const { smoothstep, lerp } = T.MathUtils;
function section(z) {
  const i = Math.max(
    1,
    last.findIndex((row) => row[0] >= Math.min(z, 90))
  );
  const a = last[i - 1],
    b = last[i],
    u = (z - a[0]) / (b[0] - a[0]);
  return a.map((v, k) => lerp(v, b[k], u));
}
// Additional ankle rotation in degrees. The original bare foot already
// has a raised heel. Use one continuous last for both foot and sandal.
const pitchByStyle = {
  'crystal-fringe': 10,
  'silver-cross': 11,
  'ribbon-wrap': 7,
  'rose-knot': 8,
  'pave-curve': 9,
};
const source = new WeakMap();
const ball = -56,
  toe = -94,
  toeAngle = 0.067;

function pitch(x, y, z, angle, out = new T.Vector3()) {
  const influence = 1 - smoothstep(y, 76, 162);
  if (!influence) return out.set(x, y, z).multiplyScalar(0.001);

  // Rotate rigidly around the ankle, then roll through a short circular
  // arc at the ball. The toe bed is a rigid section at a shallower pitch.
  // Offset along the local normal, preserving the entire section thickness.
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const arc = Math.min(0, Math.max(toe, z) - ball);
  const k = (toeAngle - angle) / (toe - ball);
  const a = angle + arc * k,
    ca = Math.cos(a),
    sa = Math.sin(a);
  const end = Math.min(0, z - toe);
  const station = Math.max(ball, z) - 38;
  const cy = 108 - 90 * c + s * station + (c - ca) / k + end * sa;
  const cz = 38 + 90 * s + c * station + (sa - s) / k + end * ca;
  const py = cy + (y - 18) * ca,
    pz = cz - (y - 18) * sa;
  return out.set(x, lerp(y, py, influence), lerp(z, pz, influence)).multiplyScalar(0.001);
}

function poseFoot(body, angle) {
  const seen = new Set(),
    point = new T.Vector3();
  for (const o of body.groups.body) {
    const { position: p, normal: n } = o.geometry.attributes;
    if (seen.has(p)) continue;
    seen.add(p);
    if (!source.has(p)) {
      const vertices = [];
      for (let i = 0; i < p.count; i++) {
        if (p.getY(i) >= 0.162) continue;
        vertices.push([i, p.getX(i), p.getY(i), p.getZ(i), n.getY(i), n.getZ(i)]);
      }
      source.set(p, vertices);
    }
    for (const [i, x, y, z, ny, nz] of source.get(p)) {
      if (!angle) {
        p.setXYZ(i, x, y, z);
        n.setY(i, ny);
        n.setZ(i, nz);
        continue;
      }
      pitch(1000 * x, 1000 * y, 1000 * z, angle, point);
      p.setXYZ(i, point.x, point.y, point.z);
      const progress = T.MathUtils.clamp((1000 * z - ball) / (toe - ball), 0, 1);
      const a = lerp(angle, toeAngle, progress) * (1 - smoothstep(y, 0.076, 0.162));
      n.setY(i, ny * Math.cos(a) + nz * Math.sin(a));
      n.setZ(i, nz * Math.cos(a) - ny * Math.sin(a));
    }
    p.needsUpdate = n.needsUpdate = true;
  }
}

function material(color, metalness = 0.1, roughness = 0.34) {
  return new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
}

export function footwear() {
  let current,
    owner,
    objects = [],
    materials = [],
    height = 0;
  function clear() {
    for (const o of objects) {
      o.removeFromParent();
      o.geometry.dispose();
    }
    for (const m of materials) m.dispose();
    if (owner) poseFoot(owner, 0);
    current = owner = null;
    objects = [];
    materials = [];
    height = 0;
  }

  function wear(body, style, host, add, textileTime) {
    if (owner === body && current === style) return height;
    clear();
    if (!style) return 0;
    const angle = T.MathUtils.degToRad(court[style]?.pitch ?? pitchByStyle[style]);
    owner = body;
    current = style;
    poseFoot(body, angle);
    const wrap = style === 'ribbon-wrap',
      rose = style === 'rose-knot',
      silver = style === 'silver-cross';
    const thick = silver ? 10 : 5;
    const floor = Math.min(...last.map(([z, x, , y]) => pitch(x, y, z, angle).y));
    height = thick * 0.001 - floor;
    const sole = material(0x14131b, 0.12, 0.3),
      gold = material(rose ? 0xe0a88d : 0xe8d9bf, 0.5, 0.21);
    const steel = material(0xe9eaf3, 0.35, 0.2),
      gem = material(0xfffdf5, 0.26, 0.14);
    gem.emissive.setHex(0xc5c2b8);
    const leather = material(court[style]?.color ?? (rose ? 0xb48173 : 0x242128), 0.22, 0.33);
    materials = [sole, gold, steel, gem, leather];
    if (court[style]) {
      for (const m of [leather, gold, gem]) {
        shoeGlow(m, textileTime, court[style].shine, m !== leather);
      }
    }
    const batches = new Map();
    let activeSide;
    const emit = (g, m) => {
      if (!batches.has(m)) batches.set(m, []);
      const part = g.index ? g.toNonIndexed() : g;
      part.deleteAttribute('uv');
      // Never bind an inner-edge bead to the opposite foot in a stride.
      const pos = part.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const distance = pos.getX(i) * activeSide;
        if (distance < 0.0018) pos.setX(i, 0.0018 * activeSide);
      }
      batches.get(m).push(part);
      if (part !== g) g.dispose();
    };
    const bead = (point, r = 1.6, m = gem) => {
      const g = new T.OctahedronGeometry(r * 0.001);
      g.rotateY(0.45);
      g.translate(point.x, point.y, point.z);
      emit(g, m);
    };
    const cord = (points, r, m, diamonds = 0) => {
      const curve = new T.CatmullRomCurve3(points);
      emit(new T.TubeGeometry(curve, Math.max(10, Math.ceil(curve.getLength() / 0.006)), r * 0.001, 8), m);
      if (diamonds) {
        const count = Math.max(1, Math.ceil(curve.getLength() / (diamonds * 0.0026)));
        for (let j = 0; j <= count; j++) bead(curve.getPointAt(j / count), diamonds * 1.27);
      }
    };
    for (const side of [-1, 1]) {
      activeSide = side;
      const P = (x, y, z) => {
        const trim = style === 'crystal-fringe' || court[style] ? 0 : 6 * (1 - smoothstep(z, -135, -105));
        return pitch(x * side, y, z + trim, angle);
      };
      const ring = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
      // Separate bevelled outsole and insole rings follow the arch.
      const perimeter = ring(64, (u) => {
        const th = u * 2 * Math.PI;
        const z = -22.5 - 112.5 * Math.cos(th);
        const [, x, w, y] = section(z);
        return [x + Math.sign(Math.sin(th)) * w * Math.min(1, Math.abs(Math.sin(th)) * 7), y, z];
      });
      perimeter[64] = perimeter[0];
      const edge = perimeter.map(([x, y, z]) => P(x, y, z));
      for (const [offset, h, m] of [
        [0, 2, rose ? gold : leather],
        [2, thick, silver ? steel : sole],
      ]) {
        const points = [],
          idx = [];
        for (const [x, y, z] of perimeter) {
          const [, cx] = section(z);
          for (const dy of [offset, h]) {
            const p = P(x, y, z);
            p.y -= dy * 0.001;
            const pad = dy === thick && z < -81 && z > -112;
            if (pad) p.y = -height;
            points.push(...p.toArray());
            const q = P(cx, y, z);
            q.y -= dy * 0.001;
            if (pad) q.y = -height;
            points.push(...q.toArray());
          }
        }
        for (let n = 0; n < 64; n++) {
          const a = n * 4,
            b = a + 4;
          idx.push(
            a,
            b,
            a + 1,
            b,
            b + 1,
            a + 1,
            a + 2,
            a + 3,
            b + 2,
            b + 2,
            a + 3,
            b + 3,
            a,
            a + 2,
            b,
            b,
            a + 2,
            b + 2
          );
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        emit(g, m);
      }
      cord(edge, 1.2, silver ? steel : rose ? gold : sole);
      const seat = P(39, 33, 51);
      const heel = (seat.y + height) * 1000 - thick + 1.5;
      const curve =
        style === 'pearl-strap'
          ? [
              [14, 0],
              [14, 5],
              [11, heel * 0.5],
              [18, heel],
            ]
          : wrap || style === 'lace-boot'
            ? [
                [11, 0],
                [11.5, 2],
                [8, 6],
                [4, 17],
                [2.8, 25],
                [5, heel - 12],
                [13, heel - 3],
                [17, heel],
              ]
            : [
                [3.4, 0],
                [3.6, 4],
                [2.8, 7],
                [3.2, heel * 0.54],
                [5.2, heel - 13],
                [11, heel - 5],
                [19, heel],
              ];
      const spike = new T.LatheGeometry(
        curve.map(([x, y]) => new T.Vector2(x / 1000, y / 1000)),
        20
      );
      // Embed the flared cap into the outsole, with its tip on the same
      // plane as the forefoot even for the thicker silver platform.
      // Keep the heel axis normal to the common outsole contact plane.
      const footPad = 0.0006;
      const baseZ = seat.z;
      spike.translate(side * 0.039, -height + footPad, baseZ);
      emit(spike, court[style] ? leather : silver ? steel : rose ? gold : sole);
      const endRadius = style === 'pearl-strap' ? 0.0139 : wrap || style === 'lace-boot' ? 0.011 : 0.0038;
      const tip = new T.CylinderGeometry(endRadius, endRadius, 0.004, 20);
      tip.translate(side * 0.039, 0.002 - height, baseZ);
      emit(tip, sole);

      const band = (front, back, rad, m, stones = 0, twist = 0) => {
        const path = ring(26, (u) => {
          const z = lerp(front, back, u) + twist * Math.sin(2 * Math.PI * u);
          const [, x, w, f, t] = section(z),
            a = (u - 0.5) * Math.PI;
          const lateral = Math.max(rad + 0.7, x + (w + 0.25) * Math.sin(a));
          return P(lateral, f + (t - f + rad * 0.75) * Math.pow(Math.max(0, Math.cos(a)), 0.54), z);
        });
        cord(path, rad, m, stones);
      };
      const anklet = (h, w, m, diamonds = 0) => {
        const path = ring(38, (t) => {
          const a = t * 2 * Math.PI;
          const height = h + 3 * Math.sin(a);
          const front = -14 + 0.54 * (height - 120);
          const back = 81 - 0.19 * (height - 120);
          const radius = Math.sin(a) < 0 ? 36 - front : back - 36;
          return P(42 + 33 * Math.cos(a), height, 36 + radius * Math.sin(a));
        });
        cord(path, w, m, diamonds);
        bead(P(76, h, 36), 4.4, gold);
      };
      if (court[style]) {
        courtUpper({
          style,
          P,
          section,
          cord,
          bead,
          emit,
          sole,
          gold,
          gem,
          leather,
          band,
          anklet,
          body,
          side,
        });
      } else if (style === 'crystal-fringe') {
        band(-83, -66, 1.7, gold, 2.05);
        band(-69, -83, 1.45, steel, 1.85);
        anklet(128, 1.4, gold, 1.55);
        for (let j = 0; j < 13; j++) {
          const a = (j / 12) * Math.PI,
            x = 42 + 33 * Math.cos(a),
            z = 36 + 43 * Math.sin(a);
          const tail = P(x, 89 - 12 * Math.cos(j * 1.1), z + 7);
          cord([P(x, 128 + 3 * Math.sin(a), z), P(x, 110, z + 5), tail], 0.68, gold, 1.22);
          bead(tail, 2.85);
        }
        cord([P(42, 125, -11), P(43, 114, -20), P(43, 99, -28)], 0.9, gold, 1.4);
      } else if (silver) {
        band(-88, -62, 3.6, steel, 3.7);
        band(-62, -88, 3.6, steel, 3.7);
        for (let j = -2; j <= 2; j++) bead(P(43 + j * 5, 45 - j * j * 0.6, -75), 4.4, gold);
        anklet(137, 4, steel, 4.05);
        for (const j of [-1, 1])
          cord([P(40 + j * 32, 34, 47), P(42 + j * 33, 84, 59), P(42 + j * 30, 137, 56)], 5, steel, 5.05);
      } else if (wrap) {
        band(-87, -69, 2.05, sole);
        band(-72, -86, 1.7, sole);
        laceSandal(body, side, P, cord, sole);
      } else if (rose) {
        band(-84, -66, 2.9, steel, 3.15, 7);
        band(-68, -83, 2.8, steel, 3.15, -6);
        anklet(123, 2.55, gold);
        for (const j of [-1, 1]) {
          cord([P(39 + j * 32, 33, 32), P(40 + j * 33, 79, 57), P(42 + j * 30, 125, 57)], 3, gold);
        }
        cord(
          ring(22, (t) =>
            P(
              40 + 33 * Math.cos(t * Math.PI),
              79 + 8 * Math.sin(t * Math.PI),
              57 + 31 * Math.sin(t * Math.PI)
            )
          ),
          2.45,
          gold
        );
      } else {
        for (let k = -1; k <= 1; k++) band(-76 + 3.7 * k, -76 + 3.7 * k, 1.82, steel, 2.05);
        for (const j of [-1, 1]) {
          cord(
            [
              P(40 + j * 32, 30, 18),
              P(41 + j * 33, 63, 17),
              P(42 + j * 34, 96, 34),
              P(42 + j * 32, 125, 47),
            ],
            2.3,
            steel,
            2.7
          );
        }
        anklet(126, 2.75, steel, 2.9);
        cord(
          ring(20, (t) => P(42 + 32 * Math.cos(t * Math.PI), 126, 36 + 43 * Math.sin(t * Math.PI))),
          3.3,
          steel,
          2.9
        );
      }
    }
    // Batch trim by finish. Share ankle, toe and calf joints with the host.
    for (const [m, parts] of batches) {
      const g = mergeGeometries(parts),
        p = g.attributes.position;
      parts.forEach((v) => v.dispose());
      const ids = new Uint16Array(p.count * 4),
        weights = new Float32Array(ids.length);
      const bones = host.skeleton.bones;
      const map = ['R', 'L'].map((side) =>
        ['Foot', 'ToeBase', 'LowerLeg'].map((k) =>
          bones.findIndex((b) => b.name === 'J_Bip_' + side + '_' + k)
        )
      );
      for (let i = 0; i < p.count; i++) {
        const [foot, toe, shin] = map[Number(p.getX(i) < 0)];
        const leg = smoothstep(p.getY(i), 0.084, 0.16);
        const tip = (1 - leg) * (1 - smoothstep(p.getZ(i), -0.109, -0.062));
        ids.set([foot, Math.max(0, toe), Math.max(0, shin), 0], 4 * i);
        weights.set([1 - tip - leg, tip, leg, 0], 4 * i);
      }
      g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4));
      g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
      const mesh = add(host, g, m, style, 'shoes');
      mesh.userData.garment = style;
      objects.push(mesh);
    }
    return height;
  }
  return { wear, clear };
}
