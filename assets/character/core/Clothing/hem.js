import { chairTrajectory } from './chair-motion.js?v=777';
import * as T from '../vendor/three/build/three.module.js';
import { reference } from './hem-data.js?v=777';
import {
  VRMSpringBoneJoint,
  VRMSpringBoneManager,
  VRMSpringBoneCollider,
  VRMSpringBoneColliderShapeSphere,
} from '../vendor/three-vrm/three-vrm.module.js';

// Build the boundary field from the selected part's own indices. A single
// buffer can contain the coat, trousers, tie and shoes of an older suit.
export function markEdge(g, slot, id, ids) {
  const p = g.attributes.position;
  if (!g.attributes.hemWeight)
    g.setAttribute('hemWeight', new T.BufferAttribute(new Float32Array(p.count), 1));
  if (id === 'shoreline' && (slot === 'top' || slot === 'shirt')) return;
  const field = g.attributes.hemWeight.array;
  const skirt =
    slot === 'bottom' && ['sakura', 'frost', 'wisteria', 'matsuri', 'bamboo', 'kimono'].includes(id);
  const tie = slot === 'tie';
  if (!skirt && !tie && slot !== 'top') return;
  let low = Infinity;
  for (const k of ids) {
    if (Math.abs(p.getX(k)) < 0.23) low = Math.min(low, p.getY(k));
  }
  if (!isFinite(low) || low > 1.36) return;
  const depth = tie ? 0.16 : skirt ? 0.38 : T.MathUtils.clamp((1.17 - low) * 0.48, 0.075, 0.255);
  for (const k of ids) {
    const x = Math.abs(p.getX(k)),
      y = p.getY(k);
    const hem = 1 - T.MathUtils.smoothstep(y, low + 0.007, low + depth);
    const weight = hem * (1 - T.MathUtils.smoothstep(x, 0.23, 0.38));
    field[k] = Math.max(field[k], weight * (tie ? 0.65 : skirt ? 1 : low < 0.7 ? 0.96 : 0.57));
  }
}

export function pinLegs(g, ids) {
  // Turn morphs on a combined suit must never include the trouser panels.
  for (const key of ['position', 'normal', 'tangent'])
    for (const a of g.morphAttributes[key] || []) {
      const base = g.attributes[key];
      if (!base) continue;
      for (const k of ids)
        for (let n = 0; n < a.itemSize; n++)
          a.array[k * a.itemSize + n] = g.morphTargetsRelative ? 0 : base.array[k * base.itemSize + n];
      a.needsUpdate = true;
    }
}
const { skirt } = reference;
export function clothSettings() {
  return {
    stiffness: skirt.stiffiness,
    dragForce: skirt.dragForce,
    gravityPower: skirt.gravityPower,
    hitRadius: skirt.hitRadius,
    gravityDir: new T.Vector3(skirt.gravityDir.x, skirt.gravityDir.y, skirt.gravityDir.z),
  };
}
// Use the same collider geometry, bind offsets, setting values and solver as
// the VRM loader. Only these detached fabric guides are integration targets.
export function edgeSprings() {
  const arc = chairTrajectory();
  const frame = new T.Group(),
    manager = new VRMSpringBoneManager(),
    out = [];
  function node(parent, p) {
    const n = new T.Bone();
    n.position.fromArray(p);
    parent.add(n);
    return n;
  }
  const legs = reference.legs.map(([p]) => node(frame, p));
  const groups = reference.legs.map(([, list], i) => ({
    colliders: list.map(({ offset: o, radius }) => {
      const col = new VRMSpringBoneCollider(
        new VRMSpringBoneColliderShapeSphere({
          offset: new T.Vector3(o.x, o.y, -o.z),
          radius,
          inside: false,
        })
      );
      legs[i].add(col);
      return col;
    }),
  }));
  const tips = reference.chains.map(([name, index, p, x, y]) => {
    const anchor = node(legs[index] || frame, p),
      root = node(anchor, [0, 0, 0]),
      mid = node(root, x),
      end = node(mid, y);
    root.name = name;
    root.traverse((bone) =>
      manager.addJoint(new VRMSpringBoneJoint(bone, bone.children[0] || null, clothSettings(), groups))
    );
    const rest = new T.Vector3().fromArray(x).add(new T.Vector3().fromArray(y));
    const value = new T.Vector3();
    out.push(value);
    return { anchor, mid, end, rest, value };
  });
  frame.updateMatrixWorld(true);
  manager.setInitState();
  const tip = new T.Vector3(),
    inv = new T.Matrix4();
  let previous,
    arm = 0,
    lag = 0;
  function advance(dt, yaw, slide, up, hand, step, pose) {
    const h = 1 / 60,
      delta = previous == null ? 0 : Math.atan2(Math.sin(yaw - previous), Math.cos(yaw - previous));
    const reset = !(dt > 0) || previous == null || Math.abs(delta) > 1.8 || dt > 0.26;
    arc.advance(reset ? 0 : dt, delta);
    if (reset) {
      frame.position.set(0, 0, 0);
      lag = 0;
      arm = hand;
      previous = yaw;
    }
    lag = Math.min(lag + dt, 0.1);
    const count = reset ? 1 : Math.floor((lag + 1e-8) / h);
    if (!count) return;
    lag = reset ? 0 : lag - count * h;
    if (pose) {
      legs[0].quaternion.copy(pose[0]);
      legs[1].quaternion.copy(pose[1]);
    }
    for (let j = 1; j <= count; j++) {
      frame.rotation.y = Math.PI + (reset ? yaw : previous + (delta * j) / count);
      if (!reset) {
        frame.position.x += T.MathUtils.clamp(slide, -3, 3) * h * 0.27 + ((hand - arm) * 0.05) / count;
        frame.position.y += T.MathUtils.clamp(up, -2, 2) * h * 0.24;
        frame.position.z = step * 0.11;
      }
      frame.updateMatrixWorld(true);
      if (reset) manager.reset();
      else manager.update(h);
    }
    frame.updateMatrixWorld(true);
    for (const { anchor, mid, end, rest, value } of tips) {
      if (reset) {
        value.setScalar(0);
        continue;
      }
      inv.copy(anchor.matrixWorld).invert();
      tip.setFromMatrixPosition(end.matrixWorld).applyMatrix4(inv).sub(rest);
      // A short jacket has less clearance than the reference long skirt.
      value.set(
        0.036 * Math.tanh(tip.x / 0.085) + arc.sample(0.84) * 0.205,
        0.031 * Math.tanh(tip.y / 0.08),
        0.037 * Math.tanh(tip.z / 0.092) + Math.abs(arc.sample(0.55)) * 0.048
      );
    }
    previous = yaw;
    arm = hand;
  }
  return { out, advance };
}
