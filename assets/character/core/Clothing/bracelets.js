import * as T from '../vendor/three/build/three.module.js';
import { mergeGeometries } from '../vendor/three/examples/jsm/utils/BufferGeometryUtils.js';
import { movement } from './jewel-motion.js?v=777';

const tau = 2 * Math.PI;
const axisY = new T.Vector3(0, 1, 0);

// Build one batch per finish. Link centres follow the same wrist ellipse
// as the settings. The free ends have a separate pivot at the slider.
export function bracelet(kit, id, radius) {
  const root = kit.group(),
    stack = kit.group(root),
    motion = movement();
  root.name = id;
  const gold = kit.mat(id === 'bezel-stations' ? 0xeaa787 : 0xf2c372, 0.38, 0.19);
  const edge = kit.mat(0xffeec1, 0.27, 0.18);
  const pearl = kit.mat(0xfff6eb, 0.035, 0.187);
  const crystal = kit.mat(0xe6edff, 0.11, 0.12);
  crystal.emissive.setHex(0x827975);
  const center = kit.mat(0xfffdf3, 0.17, 0.12);
  const batches = new Map();
  function add(g, m, x = 0, y = 0, z = 0, a = 0) {
    g.rotateY(a);
    g.translate(x, y, z);
    if (!batches.has(m)) batches.set(m, []);
    const part = g.index ? g.toNonIndexed() : g;
    part.deleteAttribute('uv');
    batches.get(m).push(part);
    if (part !== g) g.dispose();
  }
  function point(a, y = 0, r = 0) {
    return [(radius + r) * Math.sin(a), y, (radius + r) * Math.cos(a)];
  }
  function orb(p, r, mat) {
    add(new T.SphereGeometry(r, 14, 10), mat, ...p);
  }
  function loop(y, r, m) {
    add(new T.TorusGeometry(radius, r, 9, 76).rotateX(Math.PI / 2), m, 0, y);
  }
  function chain(level, n) {
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n;
      const g = new T.TorusGeometry(((radius * Math.PI) / n) * 1.27, 0.00046, 5, 12);
      g.scale(1, 0.68, 1);
      g.rotateX(i % 2 ? 1.25 : -0.17);
      add(g, gold, ...point(a, level(a)), a);
    }
  }
  function setting(a, h, r) {
    add(new T.TorusGeometry(r, 0.00068, 7, 20), gold, ...point(a, h, 0.0014), a);
    add(new T.IcosahedronGeometry(r, 0.0).scale(1, 1, 0.83), crystal, ...point(a, h, 0.0016), a);
    add(new T.OctahedronGeometry(r * 0.55), center, ...point(a, h, 0.003), a);
  }
  let ends;
  if (id === 'pearl-slider') {
    for (const s of [-1, 1]) {
      const level = (a) => s * 0.004 * (1 + Math.cos(a)) + 0.0012 * Math.sin(a * 2);
      chain(level, 54);
      for (let j = 0; j < 6; j++) {
        const a = ((j + 0.5) * tau) / 6 + s * 0.098;
        orb(point(a, level(a)), 0.00365, pearl);
        for (const side of [-1, 1]) orb(point(a + side * 0.149, level(a + side * 0.149)), 0.00098, edge);
      }
    }
    orb(point(Math.PI, 0), 0.0045, gold);
    ends = kit.group(stack, 0, 0, -radius);
    for (let side of [-1, 1]) {
      const length = side === 1 ? 0.017 : 0.022;
      kit.tube(
        ends,
        gold,
        [
          [0, 0, 0],
          [side * 0.004, -0.006, -0.003],
          [side * 0.008, -length, -0.006],
        ],
        0.00081,
        10
      );
      kit.ball(ends, edge, side * 0.008, -length, -0.006, 0.00233);
    }
  } else if (id === 'bangle-stack') {
    loop(0.01, 0.0012, edge);
    for (let i = 0; i < 60; i++) orb(point((tau * i) / 60, 0.01), 0.00132, crystal);
    add(new T.CylinderGeometry(radius + 0.0006, radius + 0.0006, 0.0068, 80, 1, true), gold);
    for (const side of [-1, 1]) loop(0.0032 * side, 0.00076, edge);
    loop(-0.011, 0.00086, gold);
    add(new T.TorusGeometry(0.0042, 0.00091, 10, 36), gold, ...point(0, -0.011, 0.0018));
    orb(point(0.22, -0.011), 0.0018, crystal);
  } else {
    chain(() => 0, 56);
    for (let j = 0; j < 10; j++) setting((tau * j) / 10, 0, 0.00323);
    add(new T.TorusGeometry(0.0026, 0.0007, 7, 18).rotateX(Math.PI / 2), gold, ...point(Math.PI, 0.004));
    orb(point(Math.PI, 0.008), 0.0018, gold);
  }
  for (const [finish, parts] of batches) {
    kit.mesh(stack, mergeGeometries(parts), finish);
    for (const g of parts) g.dispose();
  }
  for (const a of [0, -1.26, 2.45]) {
    const h = id === 'pearl-slider' ? 0.004 * (1 + Math.cos(a)) : id === 'bangle-stack' ? 0.01 : 0;
    motion.gleam(stack, ...point(a, h, 0.0033).map((v) => v * 1000), 15);
  }
  const axis = new T.Vector3(),
    prev = new T.Vector3();
  let swing = 0,
    speed = 0,
    ready = false,
    clock = 0;
  return (arm, dt, fall, camera, key) => {
    const h = Math.min(0.048, dt || 0);
    axis.subVectors(arm.elbow, arm.wrist).normalize();
    const target =
      ready && h ? T.MathUtils.clamp(0.8 * fall + (0.023 * (arm.wrist.y - prev.y)) / h, -0.1, 0.1) : 0;
    if (!h || !ready) swing = speed = 0;
    clock += h;
    speed += (target - swing) * 68 * h - 10 * speed * h;
    swing += h * speed;
    prev.copy(arm.wrist);
    ready = true;
    root.position.copy(arm.wrist).addScaledVector(axis, 0.026 + swing * 0.031);
    root.quaternion.setFromUnitVectors(axisY, axis);
    stack.rotation.set(
      swing,
      0.15 * Math.sin(clock * 1.4) + swing * 1.7,
      0.04 * Math.sin(clock * 2) + swing * 0.5
    );
    if (ends) ends.rotation.z = swing * 3 + 0.1 * Math.sin(clock * 2.3);
    motion.animate(h, fall, camera, key);
  };
}
