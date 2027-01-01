import * as T from '../vendor/three/build/three.module.js';
import { kit, clear } from './accessories.js?v=777';
import { experiments } from '../Animation/studio.js?v=777';

export function bench(parent) {
  const root = new T.Group();
  parent.add(root);
  root.name = 'Systems lab';
  let active = '',
    led = [],
    cursor,
    trace,
    scope;
  function build(action) {
    clear(root);
    led = [];
    const { mat, box, group, ball, tube, surface } = kit(root);
    const rack = mat(0x303b4c, 0.43, 0.34),
      silver = mat(0xa8b7bf, 0.46, 0.4),
      onyx = 0x13212c;
    const pine = 0xcf9763;
    // A grounded ESD work surface, with cable tray, steel feet and rubber levellers.
    box(root, 0x374852, 0, 0.906, 0.479, 1.43, 0.057, 0.55);
    box(root, pine, 0, 0.925, 0.753, 1.432, 0.025, 0.011);
    box(root, 0x427b79, -0.141, 0.939, 0.454, 0.795, 0.01, 0.413);
    for (const s of [-1, 1]) {
      for (const z of [0.276, 0.679]) {
        box(root, silver, s * 0.653, 0.45, z, 0.049, 0.87, 0.05);
        box(root, onyx, s * 0.653, 0.028, z, 0.064, 0.043, 0.063);
      }
      box(root, rack, s * 0.653, 0.218, 0.477, 0.046, 0.048, 0.42);
    }
    box(root, rack, 0, 0.24, 0.274, 1.315, 0.054, 0.068);
    box(root, 0x637380, 0, 0.843, 0.371, 1.21, 0.06, 0.095);
    const board = group(root, -0.29, 0.952, 0.397);
    box(board, 0x163334, 0, 0.004, 0, 0.349, 0.021, 0.195);
    box(board, 0x136557, 0, 0.017, 0, 0.34, 0.008, 0.192);
    for (let i = 0; i < 9; i++) {
      box(board, rack, -0.132 + 0.033 * i, 0.032, 0.04, 0.025, 0.028, 0.023);
      const light = new T.MeshBasicMaterial({ color: 0x96f8c5 });
      led.push(ball(board, light, -0.132 + 0.033 * i, 0.034, 0.065, 0.006));
      box(board, 0xe1c27f, -0.13 + i * 0.032, 0.023, 0, 0.002, 0.002, 0.076);
    }
    box(board, onyx, -0.042, 0.031, -0.031, 0.079, 0.018, 0.065);
    for (let i = 0; i < 5; i++) box(board, silver, -0.078 + i * 0.018, 0.041, -0.031, 0.002, 0.005, 0.067);
    const frame = group(root, 0.428, 1.088, 0.472);
    box(frame, rack, 0, 0, 0, 0.445, 0.288, 0.185);
    box(frame, 0xd3d7d6, 0, 0, 0.094, 0.42, 0.265, 0.012);
    box(frame, onyx, -0.039, 0.015, 0.101, 0.305, 0.211, 0.009);
    const n = Object.keys(experiments).indexOf(action);
    const panel = surface(frame, 0.289, 0.199, (c) => {
      c.fillStyle = '#0a2132';
      c.fillRect(0, 0, 512, 640);
      c.fillStyle = '#d4ebfc';
      c.font = 'bold 44px monospace';
      c.fillText(['CH1 TRACE', 'ADDRESS', 'CLK / DIV', 'PORT 0', 'L1 / L2', 'SAMPLES'][n], 22, 66);
      c.strokeStyle = '#24546c';
      c.lineWidth = 2;
      for (let i = 0; i < 11; i++) {
        c.beginPath();
        c.moveTo(50 * i, 90);
        c.lineTo(50 * i, 584);
        c.moveTo(0, 90 + 49 * i);
        c.lineTo(512, 90 + 49 * i);
        c.stroke();
      }
      for (let j = 0; j < 2; j++) {
        c.strokeStyle = j ? '#ffd86d' : '#52f5c4';
        c.lineWidth = 7;
        c.beginPath();
        for (let i = 0; i <= 500; i++) {
          const t = i * (n + 2) * 0.013 + j * 0.72;
          const val =
            n === 5 || n === 0
              ? Math.sin(t)
              : Math.sign(Math.sin(t)) * (n === 4 ? 0.42 + 0.5 * Math.sin(t * 0.2) : 0.87);
          c.lineTo(i, 215 + j * 224 - val * 74);
        }
        c.stroke();
      }
    });
    panel.position.set(-0.039, 0.015, 0.108);
    cursor = box(
      frame,
      new T.MeshBasicMaterial({ color: 0xeefbfe }),
      -0.16,
      0.015,
      0.11,
      0.0025,
      0.199,
      0.003
    );
    for (let i = 0; i < 3; i++) {
      ball(frame, rack, 0.158, 0.077 - i * 0.071, 0.112, 0.025, 0.025, 0.021);
      box(frame, i === 0 ? 0x53caa9 : pine, 0.158, 0.09 - i * 0.071, 0.133, 0.004, 0.012, 0.003);
    }
    for (let i = 0; i < 4; i++) ball(frame, rack, -0.14 + i * 0.066, -0.109, 0.111, 0.014, 0.014, 0.01);
    for (let s of [-1, 1]) {
      tube(
        root,
        s < 0 ? 0xf3b44d : 0x1a2738,
        [
          [0.31 + s * 0.046, 0.98, 0.598],
          [0.25 + s * 0.045, 0.949, 0.671],
          [0.01, 0.954, 0.67 + s * 0.016],
          [-0.115, 1, 0.51 + s * 0.04],
          [-0.18, 0.982, 0.412 + s * 0.035],
        ],
        0.005
      );
    }
    const mouse = group(root, 0.041, 0.975, 0.353);
    box(mouse, onyx, 0, 0, 0, 0.186, 0.052, 0.119);
    for (let i = 0; i < 6; i++) box(mouse, silver, -0.07 + i * 0.027, 0.03, 0.016, 0.012, 0.017, 0.035);
    trace = box(root, 0xe5b447, -0.31, 0.951, 0.606, 0.248, 0.012, 0.014);
    scope = frame;
  }
  return {
    update(key, time, duration) {
      root.visible = Object.hasOwn(experiments, key);
      if (!root.visible) return;
      if (active !== key) {
        build(key);
        active = key;
      }
      // Screen status can change. The bench and instruments stay in world space.
      scope.rotation.x = -0.06;
      cursor.position.x = -0.044;
      led.forEach((o, i) => o.material.color.set((i + Math.floor(time * 7)) % 3 ? 0x92ffc6 : 0x164c39));
    },
    dispose() {
      clear(root);
      root.removeFromParent();
    },
  };
}
