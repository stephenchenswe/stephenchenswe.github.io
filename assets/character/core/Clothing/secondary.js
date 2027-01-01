import * as T from '../vendor/three/build/three.module.js';
import { clothSettings } from './hem.js?v=777';
import { reference } from './hem-data.js?v=777';
const hair = /Hair|Fringe|Temple|SideLock|Nape|Sec_Side|髪|bangs|transfer/i;
const fabric = /Skirt|Coat|Sleeve|Hood|Ribbon|Tie|Scarf|Jacket|Hem|Tassel|Dress|Cape|Cloth|Cuff|コート|裙|袖/i;
const blocked = /Bust|Breast|Chest|胸|UpperLeg|LowerLeg|Calf|Thigh|Knee|Ankle|Foot|Toe|Hips|Spine|Elbow|Forearm|Wrist/i;
// Only secondary bones may be solved. All humanoid nodes and every ancestor
// of a humanoid node stay in the keyframed pose graph.
export function protectSkeleton(vrm) {
  const pins = new Set();
  for (const rig of [vrm.humanoid.rawHumanBones, vrm.humanoid.normalizedHumanBones]) {
    for (const { node } of Object.values(rig)) for (let b = node; b; b = b.parent) pins.add(b);
  }
  return pins;
}

export function rigMotion(manager, pins, original = false, female = false) {
  if (!manager) return () => {};
  const joints = new Map([...manager.joints].map(j => [j.bone, j]));
  const templates = new Map();
  function apply(j) {
    const b = j.bone;
    let root = b;
    while (joints.has(root.parent)) root = root.parent;
    const key = root.name + ' ' + b.name;
    const bust = female && /J_Sec_[LR]_Bust|胸[.先]/i.test(key);
    if (pins.has(b) || (!bust && (blocked.test(key) || (!hair.test(key) && !fabric.test(key) && !/FoxTail/.test(key))))) {
      manager.deleteJoint(j);
      b.matrixAutoUpdate = true;
      return;
    }
    if (bust) return;
    if (/FoxTail/.test(key)) {
      if (j.center) j.center = null;
      Object.assign(j.settings, { gravityDir: new T.Vector3(0, -1, 0), gravityPower: .68, dragForce: .31,
        stiffness: b === root ? .52 : .22 });
      return;
    }
    if (original) return;
    if (fabric.test(key)) {
      Object.assign(j.settings, clothSettings());
    } else {
      if (!templates.has(root)) {
        let length = 0, node = root;
        while (joints.get(node)?.child) {
          node = joints.get(node).child;
          length += node.position.length()
        }
        const nearest = reference.hair.reduce((a, b) => Math.abs(a.length - length) <= Math.abs(b.length - length) ? a : b);
        templates.set(root, nearest);
      }
      const g = templates.get(root), d = g.gravityDir;
      Object.assign(j.settings, {
        stiffness: g.stiffiness,
        dragForce: g.dragForce,
        gravityPower: g.gravityPower,
        gravityDir: new T.Vector3(d.x, d.y, d.z),
        hitRadius: g.hitRadius
        });
    }
    if (j.center) j.center = null;
  }
  for (const j of [...manager.joints]) {
    if (joints.get(j.bone) !== j) manager.deleteJoint(j);
    else apply(j);
  }
  // Shared center proxies can be cleared by another spring on the same rig.
  for (const j of manager.joints) if (j.center && !j.center.userData.inverseCacheProxy) j.center = j.center;
  let lag = 0, moved = 0, rise = 0, initial = true;
  const anchor = new T.Vector3(), bias = new T.Vector3(), rotation = new T.Quaternion();
  return (root, dt, slide = 0, up = 0) => {
    if (!(dt > 0) || initial || dt > .28) {
      root.updateWorldMatrix(true, true);
      if (initial) manager.setInitState();
      manager.reset();

      initial = false;
      lag = moved = rise = 0;
      return;
    }
    lag = Math.min(lag + dt, .1);
    const h = 1 / 60;
    if (lag + 1e-9 < h) return;
    // Feed screen-space transport to the secondary solver only. Translation
    // is restored before skinning. The skeleton is never a spring endpoint.

    anchor.copy(root.position);
    root.parent.getWorldQuaternion(rotation).invert();
    while (lag + 1e-9 >= h) {
      moved += T.MathUtils.clamp(slide, -3, 3) * h * .22;
      rise += T.MathUtils.clamp(up, -2, 2) * h * .22;
      bias.set(moved, rise, 0).applyQuaternion(rotation);
      root.position.copy(anchor).add(bias);
      root.updateWorldMatrix(true, true);
      manager.update(h);
      lag -= h;
    }
    root.position.copy(anchor);
    root.updateWorldMatrix(true, true);
  };
}
