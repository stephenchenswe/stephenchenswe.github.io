import * as T from '../vendor/three/build/three.module.js';
import { kit, clear } from './accessories.js?v=777';
import { fade, v } from '../Animation/pose.js?v=777';

export function academicScene(parent) {
  const root = new T.Group();
  root.name = 'Study and lecture hall';
  parent.add(root);
  let active = '',
    pen,
    tip,
    spark,
    board,
    lines = [];
  const up = v(0, 1, 0),
    axis = v(),
    point = v();
  function build(key) {
    clear(root);
    active = key;
    lines = [];
    pen = spark = board = null;
    const { mat, mesh, box, group, tube, ball, ring, surface } = kit(root);
    const brass = mat(0xe1b76d, 0.58, 0.31),
      gilt = mat(0xffdc92, 0.32, 0.35),
      shadow = 0x321c1c;
    const woodTile = surface(root, 1, 1, (c) => {
      c.fillStyle = '#94512e';
      c.fillRect(0, 0, 512, 640);
      for (let i = 0; i < 620; i++) {
        c.strokeStyle = i % 5 === 0 ? '#f0ae6148' : i % 3 === 0 ? '#411d142b' : '#4a23152a';
        c.lineWidth = 0.5 + (i % 7) * 0.29;
        c.beginPath();
        for (let x = -2; x < 520; x += 5)
          c.lineTo(
            x,
            i * 1.04 +
              5 * Math.cos(0.015 * x + 0.22 * Math.cos(i * 0.114)) +
              2 * Math.sin(0.041 * x + i * 0.29) +
              Math.sin(x * 0.064 + i * 7)
          );
        c.stroke();
      }
    });
    const wood = woodTile.material;
    wood.color.set(0xd0b7a0);
    woodTile.removeFromParent();
    woodTile.geometry.dispose();
    const cylinder = (p, c, x, y, z, r, R, h) => mesh(p, new T.CylinderGeometry(r, R, h, 32), c, x, y, z);
    if (key.startsWith('lecture-')) {
      const kind = key.split('-')[1];
      board = group(root, -0.055, 1.173, -0.336);
      box(board, wood, 0, 0, 0, 1.565, 1.048, 0.065);
      for (const s of [-1, 1]) {
        box(board, brass, 0, s * 0.485, 0.037, 1.49, 0.009, 0.01);
        box(board, brass, s * 0.743, 0, 0.037, 0.009, 0.977, 0.01);
        box(board, wood, s * 0.67, -0.833, -0.01, 0.045, 0.653, 0.052);
        box(board, shadow, s * 0.67, -1.13, -0.01, 0.091, 0.035, 0.3);
        for (const a of [-1, 1]) ball(board, brass, s * 0.67, -1.153, -0.01 + a * 0.114, 0.023);
      }
      const panel = surface(board, 1.46, 0.952, (c) => {
        c.fillStyle = '#173e3b';
        c.fillRect(0, 0, 512, 640);
        for (let i = 0; i < 9000; i++) {
          c.fillStyle = i % 4 === 0 ? '#e5e7b917' : '#041d2317';
          c.fillRect((i * 173) % 512, (i * 859.67) % 640, 1 + (i % 5), 0.71);
        }
        c.fillStyle = '#fae6ad';
        c.font = 'bold 33px Georgia,serif';
        c.fillText({ graph: 'Graphs', tree: 'Trees', memory: 'Memory' }[kind], 18, 61);
        c.font = '26px monospace';
        c.fillText('CS   /   04', 337, 59);
        c.strokeStyle = '#c1d7bc';
        c.lineWidth = 2.7;
        const line = (x, y, X, Y) => {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(X, Y);
          c.stroke();
        };
        line(18, 85, 490, 85);
        c.font = '26px monospace';
        c.fillStyle = '#fff1c0';
        if (kind === 'memory') {
          ['L1', 'L2', 'L3', 'RAM'].forEach((s, i) => {
            c.strokeStyle = ['#fbd56e', '#eda77b', '#ace3df', '#f9ebab'][i];
            c.strokeRect(75 - 16 * i, 132 + 99 * i, 65 + 32 * i, 75);
            c.fillText(s, 91 - i * 3, 180 + 99 * i);
            if (i < 3) line(108, 208 + i * 99, 108, 230 + i * 99);
          });
        } else {
          const points =
            kind === 'tree'
              ? [
                  [106, 156],
                  [57, 286],
                  [152, 286],
                  [30, 424],
                  [83, 424],
                  [141, 424],
                  [193, 424],
                ]
              : [
                  [53, 171],
                  [156, 207],
                  [79, 314],
                  [157, 407],
                  [37, 459],
                ];
          for (const [i, j] of kind === 'tree'
            ? [
                [0, 1],
                [0, 2],
                [1, 3],
                [1, 4],
                [2, 5],
                [2, 6],
              ]
            : [
                [0, 1],
                [1, 2],
                [0, 2],
                [1, 3],
                [2, 4],
                [3, 4],
              ]) {
            line(...points[i], ...points[j]);
          }
          points.forEach(([x, y], i) => {
            c.fillStyle = '#174143';
            c.strokeStyle = i % 2 ? '#fee299' : '#8ae2d1';
            c.beginPath();
            c.ellipse(x, y, 19, 30, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.fillStyle = '#fff7d4';
            c.fillText(String.fromCharCode(65 + i), x - 8, y + 10);
          });
        }
        c.fillStyle = '#ebefdb';
        c.font = '24px monospace';
        const words =
          kind === 'memory'
            ? ['Locality', 'Hit rate', 'Latency']
            : kind === 'tree'
              ? ['Root', 'Children', 'Leaves']
              : ['Vertices', 'Edges', 'Paths'];
        words.forEach((s, i) => {
          c.fillText(s, 349, 178 + i * 83);
          line(349, 196 + i * 83, 475, 196 + i * 83);
        });
        c.fillStyle = '#9ed9c6';
        c.fillText(
          kind === 'memory' ? 'T = h + mr × p' : kind === 'tree' ? 'E = V − 1' : 'G = (V, E)',
          23,
          582
        );
        c.fillText(kind === 'memory' ? 'h → hit' : kind === 'tree' ? 'A → B → D' : 'A → C → E', 345, 582);
      });
      panel.position.z = 0.034;
      box(board, wood, 0, -0.535, 0.061, 1.56, 0.036, 0.154);
      for (let j = 0; j < 4; j++)
        box(
          board,
          [0xffe5b3, 0xf0b0a0, 0x8de8e4, 0xffffff][j],
          0.45 + 0.065 * j,
          -0.511,
          0.105,
          0.048,
          0.012,
          0.013
        );
      box(board, 0xbe814b, -0.5, -0.49, 0.104, 0.142, 0.042, 0.059);
      box(board, 0x434347, -0.5, -0.511, 0.104, 0.142, 0.009, 0.059);
      spark = ring(board, new T.MeshBasicMaterial({ color: 0xffdb85 }), -0.448, 0.19, 0.048, 0.054, 0.003);
      return;
    }
    const leather = mat(0x274945, 0, 0.82),
      burgundy = mat(0x732b31, 0, 0.74);
    // Turned feet, stretcher rails, inset leather blotter and brass drawer pulls.
    for (const s of [-1, 1]) {
      for (const z of [0.256, 0.671]) {
        const x = s * 0.633;
        cylinder(root, wood, x, 0.309, z, 0.039, 0.028, 0.556);
        for (const [y, r] of [
          [0.06, 0.048],
          [0.136, 0.039],
          [0.427, 0.041],
          [0.545, 0.049],
        ]) {
          ball(root, wood, x, y, z, r, r * 0.8, r);
          cylinder(root, brass, x, y + 0.019, z, r * 0.91, r * 0.97, 0.009);
        }
        box(root, wood, x, 0.6, z, 0.091, 0.116, 0.089);
        box(root, shadow, x, 0.016, z, 0.095, 0.032, 0.097);
      }
      box(root, wood, s * 0.633, 0.162, 0.462, 0.042, 0.044, 0.413);
      box(root, wood, s * 0.633, 0.596, 0.456, 0.073, 0.105, 0.404);
    }
    box(root, shadow, 0, 0.613, 0.692, 1.28, 0.102, 0.043);
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.401;
      box(root, wood, x, 0.614, 0.721, 0.39, 0.092, 0.031);
      box(root, shadow, x, 0.614, 0.738, 0.34, 0.065, 0.006);
      box(root, wood, x, 0.614, 0.742, 0.331, 0.057, 0.006);
      ball(root, brass, x, 0.618, 0.756, 0.023, 0.016, 0.011);
      ring(root, brass, x, 0.596, 0.764, 0.019, 0.003);
    }
    box(root, wood, 0, 0.679, 0.462, 1.441, 0.039, 0.58);
    box(root, brass, 0, 0.699, 0.462, 1.445, 0.008, 0.587);
    box(root, wood, 0, 0.714, 0.462, 1.475, 0.024, 0.601);
    box(root, leather, 0, 0.728, 0.433, 0.75, 0.005, 0.463);
    for (const s of [-1, 1]) {
      box(root, brass, 0, 0.731, 0.433 + s * 0.216, 0.72, 0.001, 0.003);
      box(root, brass, s * 0.359, 0.731, 0.433, 0.003, 0.001, 0.438);
    }
    const leaf = group(root, -0.012, 0.737, 0.406);
    const page = surface(leaf, 0.327, 0.323, (c) => {
      c.fillStyle = '#fcf4da';
      c.fillRect(0, 0, 512, 640);
      c.fillStyle = '#23354c';
      c.font = 'bold 29px Georgia,serif';
      c.fillText(key === 'paper' ? 'Systems Research' : 'Manuscript Review', 46, 66);
      c.fillStyle = '#826545';
      c.font = '18px Georgia,serif';
      c.fillText('S. CHEN     /     WORKING PAPER', 48, 105);
      c.fillRect(48, 125, 416, 2);
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 2; j++) {
          c.fillStyle = i === 0 ? '#322a25' : '#505d65';
          c.fillRect(48 + 215 * j, 155 + i * 22, 147 + 43 * Math.cos(i * 0.66 + j * 0.47) ** 2, i ? 3 : 6);
        }
    });
    page.rotation.x = -Math.PI / 2;
    page.rotation.z = Math.PI;
    for (let i = 0; i < 4; i++)
      lines.push(
        box(leaf, key === 'paper' ? 0x283c51 : 0x9b3034, 0, 0.001, 0.006 - 0.022 * i, 0.154, 0.001, 0.002)
      );
    for (const s of [-1, 1])
      for (let j = 0; j < (s === 1 ? 5 : 3); j++) {
        const book = group(root, s * 0.521, 0.752 + 0.047 * j, s < 0 ? 0.586 : 0.527);
        book.rotation.y = 0.068 * Math.sin(2.2 * j + s);
        const cover = [0x294553, 0x803d31, 0x224d43, 0x52304a, 0x253746][j];
        box(book, 0xe8daba, 0, 0, 0, 0.246, 0.037, 0.175);
        for (const g of [-1, 1]) box(book, cover, 0, 0.02 * g, 0, 0.25, 0.005, 0.18);
        box(book, cover, 0, 0, 0.087, 0.25, 0.04, 0.012);
        for (const g of [-1, 1])
          for (const x of [0.083, 0.097]) box(book, gilt, g * x, 0, 0.094, 0.003, 0.036, 0.002);
        for (const w of [-1, 1]) box(book, gilt, 0, w * 0.005, 0.094, w < 0 ? 0.036 : 0.073, 0.002, 0.002);
      }
    const lamp = group(root, -0.536, 0.726, 0.309);
    cylinder(lamp, brass, 0, 0.015, 0, 0.078, 0.099, 0.03);
    cylinder(lamp, shadow, 0, 0.038, 0, 0.045, 0.072, 0.018);
    cylinder(lamp, brass, 0, 0.19, 0, 0.012, 0.018, 0.317);
    for (const y of [0.079, 0.281, 0.338]) ball(lamp, brass, 0, y, 0, 0.028, 0.034, 0.028);
    const shade = mat(0x327767, 0.16, 0.27);
    shade.emissive.set(0x154b3a);
    cylinder(lamp, shade, 0, 0.395, 0, 0.067, 0.154, 0.132);
    for (const [y, r] of [
      [0.33, 0.154],
      [0.461, 0.068],
    ])
      cylinder(lamp, gilt, 0, y, 0, r + 0.002, r + 0.002, 0.008);
    ball(lamp, gilt, 0, 0.485, 0, 0.017, 0.029, 0.017);
    ball(lamp, new T.MeshBasicMaterial({ color: 0xffdf90 }), 0, 0.324, 0, 0.065, 0.019, 0.063);
    const light = new T.PointLight(0xffbc63, 0.185, 0.81, 1.75);
    light.position.set(0.04, 0.292, 0.021);
    lamp.add(light);
    tube(
      lamp,
      brass,
      [
        [0.049, 0.356, 0],
        [0.082, 0.315, 0.041],
        [0.085, 0.18, 0.046],
      ],
      0.002
    );
    ball(lamp, brass, 0.085, 0.178, 0.046, 0.008);
    const chair = group(root, 0, 0, -0.065);
    for (const x of [-0.218, 0.218])
      for (const z of [-0.162, 0.161]) {
        const high = z < 0 ? 1.197 : 0.433;
        cylinder(chair, wood, x, high * 0.5, z, 0.023, 0.029, high);
        ball(chair, brass, x, high, z, 0.031, 0.043, 0.031);
      }
    box(chair, wood, 0, 0.417, 0, 0.49, 0.054, 0.415);
    box(chair, burgundy, 0, 0.461, 0, 0.481, 0.05, 0.413);
    box(chair, wood, 0, 0.844, -0.176, 0.432, 0.621, 0.044);
    box(chair, burgundy, 0, 0.85, -0.146, 0.377, 0.517, 0.03);
    for (let i = 0; i < 12; i++)
      for (const s of [-1, 1]) ball(chair, brass, 0.187 * s, 0.6 + i * 0.044, -0.127, 0.007);
    pen = group(root);
    cylinder(pen, 0x262636, 0, 0.089, 0, 0.006, 0.004, 0.15);
    cylinder(pen, brass, 0, 0.012, 0, 0.005, 0.0004, 0.024);
    for (const y of [0.031, 0.094, 0.168]) cylinder(pen, gilt, 0, y, 0, 0.006, 0.006, 0.006);
    ball(pen, 0xe4d2a7, 0, 0.207, 0, 0.016, 0.066, 0.004);
    cylinder(pen, brass, 0, 0.199, 0, 0.001, 0.002, 0.108);
    tip = point;
  }
  return {
    update(key, t, span, body, angle) {
      const writing = key === 'paper' || key === 'review';
      root.visible = writing || key.startsWith('lecture-');
      if (!root.visible) return;
      if (active !== key) build(key);
      const u = t / span,
        k = fade(u, 0, 0.136) * fade(1 - u, 0, 0.136);
      if (board) {
        spark.position.set(-0.52, 0.124, 0.057);
      } else {
        const grip = point.clone().copy(body.joints.pen).applyAxisAngle(up, angle).sub(parent.position);
        pen.visible = k > 0.985 && body.sit > 0.98;
        if (pen.visible) {
          tip.set(grip.x + 0.036, 0.741, grip.z + 0.017);
          axis.copy(grip);
          axis.y += body.lift;
          axis.sub(tip).normalize();
          pen.position.copy(tip);
          pen.quaternion.setFromUnitVectors(up, axis);
        }
        lines.forEach((line, i) => {
          const n = Math.max(0.001, Math.min(1, (u - 0.19) * 6.4 - i));
          line.scale.x = n;
          line.position.x = -0.098 + 0.077 * n;
        });
      }
    },
    dispose() {
      clear(root);
      root.removeFromParent();
    },
  };
}
