import * as T from '../vendor/three/build/three.module.js';
import { contour, mount } from './jewel-cuts.js?v=777';
import { collarSurface } from './jewel-fit.js?v=777';

const tau = 2 * Math.PI;
const designs = {
  'violet-pear': [1402, 36, 12],
  // Chain low point, pendant length and half-width in millimetres.
  'pave-heart': [1388, 30, 16],
  'heart-riviere': [1398, 43, 14],
  'open-heart': [1386, 34, 15],
  'channel-bow': [1384, 29, 21],
  'oval-drop': [1391, 48, 11],
  'round-fringe': [1394, 40, 11],
  'pear-blossom': [1392, 37, 16],
  'double-riviere': [1383, 19, 6],
  'mixed-collier': [1390, 14, 8],
  'pear-riviere': [1383, 21, 6],
  'pave-bow': [1382, 27, 20],
  'silk-oval': [1374, 34, 8],
};

function heart(m, filled) {
  const path = (scale, z) =>
    Array.from({ length: 49 }, (_, i) => {
      const [x, y] = contour('heart', i, 48);
      return new T.Vector3(15 * x * scale, -15 + 14 * y * scale, z);
    });
  m.line(path(1, 0), 1.06);
  if (filled) {
    // Pierced back gallery, domed front, staggered pavé rows.
    m.line(path(0.75, -0.68), 0.79);
    m.line(path(0.42, -0.84), 0.75);
    for (const s of [-1, 1]) {
      m.wire(
        [
          [s * 3, -16, -0.79],
          [s * 5, -19, -0.86],
          [s * 7, -22, -0.45],
        ],
        0.87
      );
      m.wire(
        [
          [s * 2, -10, -0.77],
          [s * 6, -6, -0.78],
          [s * 9, -2, -0.44],
        ],
        0.91
      );
    }
    const widths = [4, 6, 8, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    widths.forEach((count, i) => {
      for (let j = 0; j < count; j++) {
        const x = (j - (count - 1) / 2) * 3.23;
        const dx = i < 2 ? x + Math.sign(x) * (i ? 2 : 3) : x;
        const y = -2.5 - i * 2.31;
        const z = 1 + 2.6 * Math.max(0, 1 - (dx / 15) ** 2 - ((y + 13) / 15) ** 2);
        m.gem(dx, y, z, 3.18, 3.18);
      }
    });
  } else {
    const points = new T.CatmullRomCurve3(path(1, 0).slice(0, -1), true);
    for (let i = 0; i < 29; i++) {
      const p = points.getPointAt(i / 29);
      m.gem(p.x, p.y, 1.1, 3.55, 3.55);
    }
  }
  for (const s of [-1, 1])
    m.wire(
      [
        [0, 0.5, 0],
        [s * 5.5, -2.5, -0.25],
      ],
      0.91
    );
}

function bow(m, open) {
  for (const s of [-1, 1]) {
    const loops = open
      ? [
          [2, -5],
          [14, 2],
          [18, 0],
          [18, -11],
          [15, -13],
          [2, -7],
        ]
      : [
          [2, -5],
          [9, -1],
          [18, 0.5],
          [17, -4.5],
          [11, -5],
          [2, -7],
        ];
    const tails = open
      ? [
          [4, -8],
          [7, -16],
          [12, -24],
          [8, -22],
          [5, -25],
          [1, -9],
        ]
      : [
          [3, -7],
          [6, -14],
          [12, -22],
          [8, -21],
          [6, -24],
          [1, -8],
        ];
    for (const path of [loops, tails]) {
      const curve = new T.CatmullRomCurve3(path.map(([x, y]) => new T.Vector3(x * s, y, -0.4)));
      m.line(curve.getPoints(28), open ? 1.57 : 1.24);
      for (let i = 0; i <= 17; i++) {
        const p = curve.getPointAt(i / 17),
          t = curve.getTangentAt(i / 17);
        m.gem(p.x, p.y, 1, 2.45, open ? 2.4 : 2.8, open ? 'round' : 'baguette', Math.atan2(t.y, t.x));
      }
    }
    if (!open) {
      m.wire(
        [
          [s * 2, -6, 0],
          [s * 11, -9, 0],
          [s * 15, -13, 0],
        ],
        1.95,
        true
      );
      for (let j = 0; j < 5; j++)
        m.gem(s * (4 + 2.6 * j), -7 - 0.64 * j ** 1.55, 1.8, 2.9, 3.6, 'baguette', -s * 0.5);
    }
    m.wire(
      [
        [0, 0, 0],
        [s * 3, -4, 0.5],
      ],
      0.75
    );
  }
  m.gem(0, -6, 2, open ? 7.2 : 5.6, 9, open ? 'round' : 'baguette');
}

function pendant(m, id) {
  switch (id) {
    case 'violet-pear':
      m.loop(0, -3, 0, 4, 7, 0.9);
      m.gem(0, -7, 1, 7.4, 7.4);
      m.gem(0, -23, 2, 18, 26, 'pear', 0, false, 0x854cca);
      for (let j = 0; j < 26; j++) {
        const a = (j * tau) / 26;
        m.gem(10.2 * Math.sin(a) * (1 - 0.39 * Math.cos(a)), -23 + 14 * Math.cos(a), 2.9, 2.1, 2.1);
      }
      break;
    case 'pave-heart':
    case 'open-heart':
      heart(m, id === 'pave-heart');
      break;
    case 'channel-bow':
    case 'pave-bow':
      bow(m, id === 'pave-bow');
      break;
    case 'silk-oval':
    case 'oval-drop': {
      const scale = id === 'silk-oval' ? 0.72 : 1;
      m.loop(0, -5 * scale, 0, 6 * scale, 12 * scale, 1.15);
      for (let i = 0; i < 3; i++) m.gem(0, -(2 + i * 3.1) * scale, 1, 3.7 * scale, 3.5 * scale);
      m.gem(0, -14 * scale, 0.6, 7 * scale, 7.6 * scale, 'trillion');
      m.gem(0, -32 * scale, 3, 21.5 * scale, 29 * scale, 'oval');
      break;
    }
    case 'heart-riviere':
      m.loop(0, -2, 0.4, 4.5, 6, 0.84);
      m.gem(0, -8, 0.7, 6.1, 9.2, 'pear');
      m.gem(0, -16.5, 1, 6.1, 6.1, 'princess', 0.7854);
      m.gem(0, -29.6, 3, 26.5, 23.5, 'heart');
      break;
    case 'pear-blossom':
      m.loop(0, -3.5, 0, 5.6, 8, 1.1);
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6;
        m.gem(9.8 * Math.sin(a), -21 + 9.8 * Math.cos(a), 1.5, 8.4, 12, 'pear', Math.PI - a);
      }
      m.gem(0, -21, 3.7, 7.5, 7.5);
      break;
    case 'round-fringe':
      m.gem(0, -5, 0.5, 5.3, 8.8, 'pear', Math.PI);
      m.gem(0, -12, 1, 5.6, 5.6);
      m.gem(0, -17, 1, 3.7, 4.7);
      m.gem(0, -28, 3.4, 19, 19);
      break;
    case 'double-riviere':
      m.loop(0, -2.6, 0, 4, 6, 0.82);
      m.gem(0, -10.8, 2, 10.1, 13.2, 'oval');
      break;
    case 'mixed-collier':
      m.gem(0, -5.6, 2, 14, 15, 'pear', Math.PI);
      break;
    case 'pear-riviere':
      m.gem(0, -3, 1, 6.5, 6.5);
      m.gem(0, -12, 1.9, 9.3, 13.2, 'pear', Math.PI);
      break;
  }
}

export function setNecklace(kit, motion, parent, id, fit) {
  parent.name = id;
  const [low, depth, half] = designs[id];
  const surface = collarSurface(fit);
  const m = mount(kit, parent);
  const double = id === 'double-riviere',
    fringe = id === 'round-fringe';
  const pear = id === 'pear-riviere',
    heart = id === 'heart-riviere';
  const tennis = double || fringe || pear || heart;
  const arc = surface.drape(low, fringe || heart || id === 'mixed-collier');
  const at = arc.at,
    start = at(0);

  function strand(path) {
    const { vertices, total, middle, at } = path;
    m.line([...vertices, vertices[0]], tennis ? 1.19 : 0.94, 7);
    const spacing = pear ? 6.1 : tennis ? 4.55 : 3.6;
    for (const side of [-1, 1]) {
      const stop = side < 0 ? middle : total - middle;
      for (let dist = spacing / 2; dist < stop; dist += spacing) {
        const p = at(side * dist),
          t = at(side * dist + 0.4).sub(at(side * dist - 0.4));
        const tilt = Math.atan2(t.y, t.x);
        if (tennis && p.y < 1500) {
          if (pear) m.gem(p.x, p.y, p.z + 1, 4.8, 7.7, 'pear', tilt + (side * Math.PI) / 2);
          else m.gem(p.x, p.y, p.z + 1, 4.45, 4.45);
        } else {
          // Alternating links leave a fine, legible silhouette at room zoom.
          const t = (dist / spacing) % 2 < 1 ? 0.8 : -0.5;
          const tangent = at(side * dist + 1.1)
            .sub(at(side * dist - 1.1))
            .normalize();
          const axis = new T.Vector3(-tangent.y, tangent.x, t).normalize();
          const loop = [];
          for (let j = 0; j <= 8; j++) {
            const a = (j * tau) / 8;
            loop.push(
              p
                .clone()
                .addScaledVector(tangent, 2.4 * Math.cos(a))
                .addScaledVector(axis, 1.24 * Math.sin(a))
            );
          }
          m.line(loop, 0.43, 4);
        }
      }
    }
    m.loop(0, vertices[0].y, vertices[0].z, 6.2, 4.9, 0.77);
  }
  strand(arc);
  if (double) strand(surface.drape(low + 17, false));
  for (const side of [-1, 1]) {
    if (heart || fringe) {
      const count = fringe ? 5 : 7;
      for (let j = 0; j < count; j++) {
        const p = at(side * (17 + j * 17.3));
        const h = (heart ? 12 : 17) - j * 1.1;
        const joint = kit.group(parent, p.x / 1000, p.y / 1000, (p.z + 1.8) / 1000);
        joint.rotation.x = surface.pendantSeat(p, h, 3);
        joint.rotation.z = side * (0.12 + j * 0.084);
        const [bone] = motion.suspend(joint, [h], true);
        const trim = mount(kit, bone);
        trim.wire(
          [
            [0, 0, 0],
            [0, -h + 1.8, 0],
          ],
          0.64
        );
        trim.gem(0, -h + 2, 1.2, heart ? 4.6 : 3.7, heart ? 7.7 : 4.2, heart ? 'pear' : 'round', Math.PI);
        if (heart) trim.gem(0, -3, 1, 3.5, 3.5);
        trim.finish();
      }
    } else if (id === 'mixed-collier') {
      for (const [d, w, h, shape] of [
        [14, 12, 7.4, 'oval'],
        [29, 12, 7, 'baguette'],
        [44, 13, 8, 'pear'],
      ]) {
        const p = at(side * d),
          t = at(side * d + 1).sub(at(side * d - 1));
        const tilt = Math.atan2(t.y, t.x);
        m.gem(p.x, p.y, p.z + 2, w, h, shape, tilt + (shape === 'pear' ? side * 1.57 : 0));
      }
    }
    const p = at(side * 39);
    motion.gleam(parent, p.x, p.y, p.z + 3, tennis ? 22 : 14);
  }
  m.finish();
  const seat = kit.group(parent, start.x / 1000, start.y / 1000, (start.z + 1.4) / 1000);
  seat.rotation.x = surface.pendantSeat(start, depth, half);
  const [drop] = motion.suspend(seat, [depth], true);
  const setting = mount(kit, drop);
  pendant(setting, id);
  setting.finish();
  motion.gleam(drop, id.includes('bow') ? 6 : 0, -depth * 0.63, 10, 30);
  motion.gleam(drop, -half * 0.29, -depth * 0.22, 6, 19);
}
