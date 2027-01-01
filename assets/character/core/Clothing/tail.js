import * as T from '../vendor/three/build/three.module.js';

// Keep the native spring simulation and all original link lengths. Project
// the spring directions into a rearward arc after the solver has stepped.
export function tailArc(root) {
  const links = [];
  let joint = root.getObjectByName('J_Opt_C_FoxTail1_01');
  while (joint) {
    const child = joint.children.find((o) => o.isBone && o.name.includes('FoxTail'));
    if (!child) break;
    links.push({ joint, child, dir: new T.Vector3(), swing: 0, speed: 0 });
    joint = child;
  }
  const origin = new T.Vector3(),
    rot = new T.Quaternion(),
    inv = new T.Quaternion(),
    local = new T.Vector3();
  const delta = new T.Quaternion(),
    axis = new T.Vector3();
  const lift = [1.28, 1.01, 0.59, 0.155, -0.07];
  let previous;
  return (turn, dt, step) => {
    const yaw = turn.rotation.y;
    const h = Math.min(0.055, dt || 0);
    const omega =
      h && previous !== undefined
        ? T.MathUtils.clamp(Math.atan2(Math.sin(yaw - previous), Math.cos(yaw - previous)) / h, -5, 5)
        : 0;
    previous = yaw;
    turn.getWorldQuaternion(rot);
    inv.copy(rot).invert();
    for (const { joint, child, dir } of links) {
      joint.getWorldPosition(origin);
      child.getWorldPosition(dir).sub(origin).normalize().applyQuaternion(inv);
    }
    for (const [i, link] of links.entries()) {
      const { joint, child, dir } = link;
      const t = (i + 1) / links.length;
      const goal = t * (0.25 * dir.x + 0.043 * omega + 0.18 * (step || 0));
      if (!h) {
        link.swing = 0;
        link.speed = 0;
      } else {
        link.speed += h * (42 * (goal - link.swing) - 9 * link.speed);
        link.swing = T.MathUtils.clamp(link.swing + h * link.speed, -0.34, 0.34);
      }
      const tilt = (lift[i] ?? 0) + (0.026 + 0.065 * t) * T.MathUtils.clamp(-dir.z, -1, 1);
      local.set(link.swing, -Math.cos(tilt), -Math.sin(tilt)).normalize().applyQuaternion(rot);
      // Convert the desired axis to the joint's parent space. No joint is
      // translated or scaled. Only accessory quaternions are touched.
      joint.parent.getWorldQuaternion(delta).invert();
      local.applyQuaternion(delta);
      axis.copy(child.position).normalize().applyQuaternion(joint.quaternion);
      joint.quaternion.premultiply(delta.setFromUnitVectors(axis, local)).normalize();
      joint.updateMatrix();
      joint.updateWorldMatrix(false, true);
    }
  };
}
