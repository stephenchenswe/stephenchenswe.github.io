import * as T from '../vendor/three/build/three.module.js';
import { calfContour } from './lacing.js?v=777';

export const court = {
  'satin-pump': { pitch: 12, color: 0x211d31, shine: 0xc9ccff },
  'lace-boot': { pitch: 9, color: 0x271d29, shine: 0xb3bffa },
  'pearl-strap': { pitch: 8, color: 0xe8ceb1, shine: 0xe3e7ff },
  'indigo-strap': { pitch: 10, color: 0x222946, shine: 0xabbffa },
  'velvet-bow': { pitch: 7, color: 0x68172d, shine: 0xf79abc },
};

// The same posed last is used for the footbed, vamp, counter and heel.
export function courtUpper(ctx) {
  const { style, P, section, cord, bead, emit, sole, gold, gem, leather, band, anklet, body, side } = ctx;
  const boot = style === 'lace-boot',
    bow = style === 'velvet-bow',
    ivory = style === 'pearl-strap',
    blue = style === 'indigo-strap';
  const piping = ivory ? gold : leather;
  const { lerp, smoothstep } = T.MathUtils;
  function surface(rows, cols, f, m) {
    const p = [],
      ix = [];
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const v = f(i / rows, j / cols);
        p.push(...v.toArray());
        if (i && j) {
          const l = i * (cols + 1) + j;
          ix.push(l - cols - 2, l - 1, l, l - cols - 2, l, l - cols - 1);
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    emit(g, m);
  }
  const vamp = (t, u) => {
    // Match the actual outsole termination instead of extending a point
    // beyond it. Use one continuous rounded cap with no exposed tip.
    const a = (u - 0.5) * Math.PI;
    const run = t * t * 0.38 + t * 0.62;
    const z = lerp(-135, boot ? -6 : -46 - 18 * Math.cos(a), run);
    const [, x, w, y, h] = section(z);
    const q = Math.min(1, (z + 135) / 28);
    const round = Math.sqrt(Math.max(0, q * (2 - q)));
    const width = lerp((boot ? 37 : 35) * round, w + 2, smoothstep(z, -128, -104));
    const rise = (h - y + 7.15) * Math.pow(Math.max(0, Math.cos(a)), 0.54);
    return P(x + width * Math.sin(a), y - 1.7 + rise * round, z);
  };
  surface(54, 42, vamp, leather);
  for (const side of [-1, 1]) {
    cord(Array.from({ length: 41 }, (_, i) => vamp(i / 40, 0.5 + side * 0.392)), 0.48, piping);
  }
  cord(
    Array.from({ length: 33 }, (_, i) => vamp(1, i / 32)),
    1.4,
    piping
  );
  surface(20, 12, (t, u) => vamp(t, 0).lerp(vamp(t, 1), u), sole);
  for (const s of [-1, 1]) {
    const wall = (t, u) => {
      const z = lerp(boot ? -34 : -61, bow ? 43 : 90, t),
        [, x, w, y] = section(z);
      const rise = boot ? lerp(69, 55, t) : bow ? lerp(22, 18, t) : 16 + 40 * smoothstep(z, 18, 77);
      return P(x + s * (w + 1.75 - 0.8 * u), y - 2 + rise * u, z);
    };
    surface(36, 6, wall, leather);
    cord(
      Array.from({ length: 45 }, (_, i) => wall(i / 44, 1)),
      1.35,
      piping
    );
  }
  if (!bow) {
    // Close the two counter panels at the back of the last.
    surface(
      14,
      12,
      (t, u) => P(35 + (u - 0.5) * 8.2, 41 + t * (boot ? 55 : 56), 90 + 1.5 * Math.sin(Math.PI * u)),
      leather
    );
  }
  if (boot) {
    const at = calfContour(body, side);
    const bootShaft = (t, u) => {
      const a = u * Math.PI * 2;
      const z = 28 + 63 * Math.sin(a),
        [, x, w, y] = section(Math.min(90, z));
      const low = P(
        x + Math.sign(Math.cos(a)) * (w + 1.1) * Math.min(1, Math.abs(Math.cos(a)) * 6),
        y + 31 + 19 * (1 - Math.sin(a)) * 0.5,
        z
      );
      if (t < 0.32) {
        const v = low.lerp(at(0.118, a, 0.004), t / 0.32);
        v.z -= 0.009 * Math.pow(Math.max(0, -Math.sin(a)), 3) * Math.sin((Math.PI * t) / 0.32);
        return v;
      }
      return at(lerp(0.118, 0.202, (t - 0.32) / 0.68), a, 0.004);
    };
    surface(30, 80, bootShaft, leather);
    const line = (t) => Array.from({ length: 65 }, (_, i) => bootShaft(t, i / 64));
    cord(line(1), 2, leather);
    cord(line(0.956), 0.9, gold);
    for (let j = 0; j < 7; j++)
      for (const s of [-1, 1]) {
        const p = bootShaft(0.13 + j * 0.112, 0.75 + 0.059 * s);
        const q = bootShaft(0.13 + (j + 1) * 0.112, 0.75 - 0.059 * s);
        const r = bootShaft(0.186 + j * 0.112, 0.75);
        r.z -= 0.004;
        bead(p, 2.05, gold);
        cord([p, r, q], 1.38, sole);
      }
    for (let i = 0; i < 14; i++) {
      const a = i / 14;
      const p = bootShaft(0.91, a);
      bead(p, 1.4, gold);
      cord([p, bootShaft(0.82, a + 0.038), bootShaft(0.91, a + 0.073)], 0.76, gold);
    }
  } else if (ivory) {
    band(-47, -18, 3.8, leather);
    const pin = P(74, 55, -26);
    pin.x = side * 0.085;
    bead(pin, 7.7, gold);
    pin.x += side * 0.004;
    bead(pin, 6, gem);
  } else if (blue) {
    const at = calfContour(body, side);
    cord(
      Array.from({ length: 61 }, (_, i) => at(0.128, (i * Math.PI) / 30, 0.0023)),
      3.5,
      leather
    );
    cord([P(39, 58, 76), at(0.11, Math.PI / 2), at(0.128, Math.PI / 2)], 3.9, leather);
    cord([P(43, 53, -62), P(44, 79, -42), P(43, 104, -24), at(0.128, -Math.PI / 2)], 3.3, leather);
    bead(at(0.128, 0, 0.004), 5.3, gold);
  } else if (bow) {
    const back = Array.from({ length: 36 }, (_, i) => {
      const a = (i / 35) * Math.PI;
      return P(38 + 36 * Math.cos(a), 41 + 42 * Math.sin(a), 26 + 65 * Math.sin(a));
    });
    cord(back, 3.7, leather);
    bead(back[5], 4, gold);
    const k = P(43, 49, -78);
    for (const s of [-1, 1])
      cord([k, P(43 + s * 17, 61, -72), P(43 + s * 26, 58, -74), P(43 + s * 21, 50, -81), k], 4.3, leather);
    bead(k, 5, gold);
  } else {
    const center = P(43, 46, -75);
    for (let j = 0; j < 7; j++) {
      const a = (2 * Math.PI * j) / 7;
      bead(P(43 + 8 * Math.cos(a), 46 + 4 * Math.sin(a), -75 + 7 * Math.sin(a)), 3.2, gem);
    }
    bead(center, 4, gold);
  }
}
