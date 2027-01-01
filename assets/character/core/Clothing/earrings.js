import { mount } from './jewel-cuts.js?v=777';
import { earlobe } from './jewel-fit.js?v=777';

export function setEarring(kit, motion, ears, face, id, side) {
  const stud = kit.group(ears);
  stud.name = id;
  stud.position.copy(earlobe(face, side));
  stud.rotation.y = side * 0.29;
  const warm = id.startsWith('gold');
  const top = mount(kit, stud, warm);
  top.wire(
    [
      [0, 0, -6],
      [0, 0, 1],
    ],
    0.74
  );
  top.loop(0, 0, -5.2, 5, 5, 0.78);
  const anchor = kit.group(stud, side * 0.001, -0.003, 0.002);
  anchor.rotation.z = side * 0.053;
  const shine = (node, x, y, z, scale) => motion.gleam(node, x, y, z, scale);
  function strand(spans, decorate, x = 0, y = 0, z = 0) {
    const pivot = kit.group(anchor, x / 1000, y / 1000, z / 1000);
    motion.suspend(pivot, spans).forEach((node, i) => {
      const m = mount(kit, node, warm);
      decorate(m, node, i, spans[i]);
      m.finish();
    });
  }

  if (id === 'pear-drop') {
    for (let j = 0; j < 5; j++) {
      const a = (j * Math.PI * 2) / 5;
      top.gem(3.2 * Math.sin(a), 3.2 * Math.cos(a), 0.4, 3.5, 5.1, 'marquise', -a);
    }
    top.gem(0, 0, 1.5, 4.1, 4.1);
    strand([12, 22], (m, node, i) => {
      m.loop(0, -1, 0, 3.5, 5, 0.63);
      if (!i) {
        m.gem(0, -6, 1, 6, 6);
        m.loop(0, -10, 0, 3.5, 5, 0.58);
      } else {
        m.gem(0, -13, 1, 15, 23, 'pear');
        for (let j = 0; j < 24; j++) {
          let a = (j * Math.PI) / 12;
          m.gem(8 * Math.sin(a) * (1 - 0.37 * Math.cos(a)), -13 + 12 * Math.cos(a), 1.4, 1.85, 1.85);
        }
        shine(node, 2, -17, 5, 24);
      }
    });
  } else if (id === 'willow-marquise') {
    for (let i = 0; i < 3; i++) {
      top.gem(
        side * (1 + 3.7 * i),
        3 + 2.8 * i,
        0.4 - i * 0.45,
        4.3,
        9,
        'marquise',
        side * (0.55 - 0.46 * i)
      );
    }
    top.gem(0, -0.5, 1, 5.4, 9.5, 'marquise', side * 0.42);
    strand([18, 18, 18, 17], (m, node, i) => {
      m.wire(
        [
          [0, 1, 0],
          [0, -15, 0],
        ],
        0.68
      );
      for (let j = 0; j < (i === 3 ? 2 : 3); j++) {
        m.gem(0, -(i === 3 ? 4 + 8 * j : 3 + 6 * j), 0, 4.2, 8.3, 'marquise', i === 3 ? 0 : 0.46 * side);
      }
      if (i === 1 || i === 3) shine(node, 1, -10, 2.5, 22);
    });
  } else if (id === 'prism-kite') {
    top.gem(0, 0, 0, 11, 10, 'trillion');
    const cuts = [
      [9, 16, 'marquise'],
      [9, 9, 'princess'],
      [13, 17, 'kite'],
    ];
    strand([20, 18, 22], (m, node, i) => {
      const [w, h, shape] = cuts[i];
      m.loop(0, -2.3, 0, 3, 5.5, 0.65);
      m.gem(0, i === 1 ? -10 : -12.7, 0, w, h, shape, i === 1 ? 0.7854 : 0);
      if (i !== 0) shine(node, -0.9, -10, 4.9, 24);
    });
  } else if (id === 'silver-plume') {
    top.gem(0, 0, 0, 4.9, 12, 'marquise', side * 0.23, true);
    top.loop(0, -6, 1, 3, 4, 0.6);
    strand([56], (m, node) => {
      m.wire(
        [
          [0, -3, 0],
          [side * 2, -19, 1],
          [side * 1, -42, 0.5],
          [-side * 3, -57, 0],
        ],
        0.87,
        true
      );
      for (let j = 0; j < 11; j++) {
        const t = j / 10,
          y = -6 - 4.45 * j;
        const w = 2.5 + 3.4 * Math.sin(Math.PI * t);
        const cx = side * (1.8 * Math.sin(Math.PI * t) - 1.6 * t);
        for (const s of [-1, 1]) {
          m.gem(
            cx + s * w * 0.55,
            y - 2.1,
            0.45,
            3.8,
            Math.hypot(8.6, w),
            'marquise',
            s * (0.48 + w * 0.05),
            true
          );
        }
      }
      m.gem(-side * 2.5, -54, 0.7, 3.4, 10, 'marquise', -0.28 * side, true);
      shine(node, side * 3, -18, 2.5, 21);
      shine(node, -side * 2, -47, 2.5, 18);
    });
  } else if (id === 'golden-rain') {
    top.gem(0, 0, 0, 5, 5, 'round', 0, true);
    top.loop(0, -6, 1, 9, 9, 0.81);
    for (let k = -2; k <= 2; k++) {
      const length = [60, 74, 89, 80, 65][k + 2];
      strand(
        [length / 2, length / 2],
        (m, node, i, span) => {
          const count = Math.round(span / 2.4);
          for (let j = 0; j < count; j++) {
            m.loop(0, (-(j + 0.4) * span) / count, 0, 2.7, 3.4, 0.48, j % 2 ? 0.94 : -0.22, 8);
          }
          if (i && k % 2 === 0) shine(node, 0, -span + 1, 1.8, 19);
        },
        side * 2.56 * k,
        -6 + Math.abs(k),
        k % 2
      );
    }
  } else if (id === 'baguette-trio') {
    top.gem(0, 0, 0, 5.8, 9.5, 'baguette');
    top.gem(0, -8, 0, 4.2, 4.2);
    top.wire(
      [
        [-8, -14, 1.5],
        [0, -9.5, 0.3],
        [8, -14, 1.5],
      ],
      0.91
    );
    for (const k of [-1, 0, 1]) {
      const count = k ? 4 : 5;
      strand(
        [24, 12 * (count - 2)],
        (m, node, i, span) => {
          m.wire(
            [
              [0, 0, -0.2],
              [0, -span + 2, -0.2],
            ],
            0.72
          );
          for (let j = 0; j < span; j += 12) {
            m.gem(0, -j - 4, 0, 5, 7.6, 'baguette');
            m.gem(0, -j - 10, 0, 3.7, 3.7);
          }
          if (i && k !== -1) shine(node, 0, -span + 3, 2.4, 22);
        },
        8 * k,
        k ? -11 : -7
      );
    }
  } else if (id === 'gold-marquise') {
    top.gem(0, 0, 0, 6.5, 10.5, 'marquise', side * 0.51);
    strand([16, 16, 16, 16], (m, node, i) => {
      m.wire(
        [
          [0, 0.6, -0.6],
          [0, -15, -0.6],
        ],
        1.66
      );
      for (const y of [-4, -12]) m.gem(0, y, 0, 6.2, 10.8, 'marquise', side * 0.53);
      if (i % 2) shine(node, 1, -11, 3, 23);
    });
  } else if (id === 'gold-mosaic') {
    top.gem(0, 0, 0, 10, 14, 'pear', -side * 0.99);
    const stones = [
      [9, 9, 'princess', 0.15],
      [11.5, 8, 'baguette', 0.31],
      [10, 10, 'round', 0],
      [8, 10, 'kite', 0.23],
      [10, 14, 'pear', 0],
    ];
    strand([12, 12, 12, 12, 17], (m, node, i, span) => {
      const [w, h, cut, tilt] = stones[i];
      m.loop(0, 0, 0, 3.5, 5.5, 0.72);
      m.gem(0, -span / 2 - 1, 0, w, h, cut, side * tilt);
      if (i === 1 || i === 4) shine(node, 0, -8, 4, 24);
    });
  } else if (id === 'station-thread') {
    top.gem(0, 0, 0, 5.1, 5.1);
    for (let k = 0; k < 4; k++) {
      const length = [99, 82, 73, 57][k];
      strand(
        [length * 0.5, length * 0.5],
        (m, node, i, span) => {
          m.wire(
            [
              [0, 0.3, 0],
              [0, -span, 0],
            ],
            0.43
          );
          if (!i) return;
          m.gem(0, -span, 0, 4.75, 4.75);
          if (!(k % 2)) shine(node, 0, -span, 2.3, 24);
        },
        (k - 1.5) * 1.42 * side,
        -1,
        k * 0.29
      );
    }
  }
  if (id === 'station-thread') {
    top.wire(
      [
        [-2.2, -3.8, 2],
        [0, -1, 1],
        [2.2, -3.8, 2],
      ],
      0.54
    );
  }
  top.finish();
  shine(stud, 0.7, 1.3, 4.3, 19);
}
