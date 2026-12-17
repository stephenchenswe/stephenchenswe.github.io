import { gestureAt } from './seminar.js?v=142';
import * as T from '../vendor/three/build/three.module.js';

export const v = (...a) => new T.Vector3(...a),
  clamp = x => Math.max(0, Math.min(1, x));
export const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
export const fade = (t, a, b) => smooth((t - a) / (b - a));
const X = v(1, 0, 0),
  Y = v(0, 1, 0),
  Z = v(0, 0, 1),
  Q = () => new T.Quaternion();
const look = (s, forward, palm) => {
  const x = forward.clone().normalize().multiplyScalar(s);
  const z = x.clone().cross(palm.clone().negate()).normalize(),
    y = z.clone().cross(x);
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
};
export const hanging = s => v(s * 0.244, 0.925, 0.078);
export const scholarHand = v(0.098, 1.106, 0.253);
const hangPalm = s => look(s, v(-s * 0.13, -1, 0.18), v(-s, 0.05, -0.18));
const holdPalm = look(1, v(-1, -0.05, 0.025), v(0, 0.1, -1));

export function createPose(vrm, turn) {
  const h = vrm.humanoid,
    b = h.normalizedHumanBones;
  const bone = k => b[k]?.node,
    rest = new Map(),
    pos = {};
  for (const { node } of Object.values(b))
    rest.set(node, [node.position.clone(), node.quaternion.clone()]);
  const root = bone('hips').parent,
    flip = Q().setFromAxisAngle(Y, Math.PI);
  const inv = new T.Matrix4();
  const position = k => v().setFromMatrixPosition(bone(k).matrixWorld).applyMatrix4(inv);

  function orient(k, orientation) {
    const node = bone(k),
      q = node.parent.getWorldQuaternion(Q()).invert();
    node.quaternion.copy(q.multiply(turn.getWorldQuaternion(Q())).multiply(orientation).multiply(flip));
    node.updateWorldMatrix(false, true);
  }

  function poseArm(s, target, pole, hand, curl, point = 0) {
    const side = s === 1 ? 'left' : 'right',
      a = side + 'UpperArm',
      f = side + 'LowerArm',
      w = side + 'Hand';
    const shoulder = position(a),
      A = bone(f).position.length(),
      B = bone(w).position.length();
    const axis = target.clone().sub(shoulder),
      dist = T.MathUtils.clamp(axis.length(), Math.abs(A - B) + 0.018, A + B - 0.002);
    axis.normalize();
    target = shoulder.clone().addScaledVector(axis, dist);
    // Intersection of the upper-arm and forearm reach spheres. Keep the elbow
    // in the chosen anatomical half-plane, even at full extension.
    const plane = pole.clone().addScaledVector(axis, -axis.dot(pole));
    if (plane.lengthSq() < 1e-7) plane.crossVectors(axis, Math.abs(axis.x) < 0.9 ? X : Y);
    plane.normalize();
    const reach = (A * A - B * B + dist * dist) / (2 * dist);
    const elbow = shoulder
      .clone()
      .addScaledVector(axis, reach)
      .addScaledVector(plane, Math.sqrt(Math.max(0, A * A - reach * reach)));
    const u = elbow.clone().sub(shoulder).normalize(),
      d = target.clone().sub(elbow).normalize();
    const q0 = Q().setFromUnitVectors(X.clone().multiplyScalar(s), u);
    const q1 = Q().setFromUnitVectors(u, d).multiply(q0);
    // Split the twist between the forearm and hand while preserving the wrist point.
    const handAxis = X.clone().multiplyScalar(s).applyQuaternion(hand);
    const aligned = Q().setFromUnitVectors(handAxis, d).multiply(hand);
    orient(a, q0);
    orient(f, q1.slerp(aligned, 0.64));
    orient(w, hand);
    for (const [j, finger] of ['Index', 'Middle', 'Ring', 'Little'].entries()) {
      const bend = curl * (j === 0 ? 1 - point : 1);
      for (const [k, seg] of ['Proximal', 'Intermediate', 'Distal'].entries()) {
        const joint = bone(side + finger + seg);
        if (joint)
          joint.rotation.set(
            0,
            k === 0 ? s * (j - 1.5) * 0.065 * (1 - bend) : 0,
            s * ([1.08, 1.32, 0.78][k] * bend + 0.028 * j)
          );
      }
    }
    const thumb = bone(side + 'ThumbMetacarpal');
    if (thumb) thumb.rotation.set(0.58 * curl, s * (0.19 + 0.64 * curl), s * 0.58 * curl);
    if (bone(side + 'ThumbProximal')) bone(side + 'ThumbProximal').rotation.z = s * 0.42 * curl;
    return {
      shoulder,
      elbow,
      wrist: position(w)
    };
  }

  // On a second click, blend the last articulated pose into the new one.
  // Keeping the actual wrist orientation avoids rotating through a flat palm.
  let previous = null;
  let transition = null;

  function apply({
    key = 'idle',
    time: t = 0,
    duration = 3,
    direction = 1,
    gaze = [0, 0],
    spell = null,
    book = true
  } = {}) {
    for (const [node, [p, q]] of rest) {
      node.position.copy(p);
      node.quaternion.copy(q);
    }
    let lift = 0,
      step = 0,
      yaw = 0,
      nod = 0,
      tilt = 0;
    const gesture = spell ? null : gestureAt(key, t, duration, book);
    if (!gesture) {
      previous = null;
      transition = null;
    } else if (previous && (previous.key !== key || previous.time > t)) {
      transition = previous;
    }
    if (t >= 0.56) transition = null;
    const blend = transition ? 1 - smooth(t / 0.56) : 0;
    let glance = 0;
    if (gesture) {
      glance = gesture.k * gesture.look;
      yaw = gesture.yaw * gesture.k;
      nod = gesture.nod * gesture.k;
      tilt = gesture.tilt * gesture.k;
      if (transition) {
        yaw += (transition.yaw - yaw) * blend;
        nod += (transition.nod - nod) * blend;
        tilt += (transition.tilt - tilt) * blend;
        glance += (transition.glance - glance) * blend;
      }
    }
    if (spell) {
      yaw = spell.yaw;
      nod = spell.nod;
      tilt = spell.tilt;
    }
    bone('head').rotation.set(
      -nod - gaze[1] * 0.135,
      (spell?.head ?? -yaw * 0.65 + glance) + gaze[0] * 0.27,
      -tilt,
      'YXZ'
    );
    // The normalized rig faces -Z before VRM0 conversion.

    for (const s of [-1, 1]) {
      const side = s === 1 ? 'left' : 'right';
      bone(side + 'Foot').rotation.y = s * 0.115;
    }
    root.updateWorldMatrix(true, true);
    inv.copy(turn.matrixWorld).invert();
    for (const s of [-1, 1]) {
      let wrist = hanging(s),
        rot = hangPalm(s),
        pole = v(s * 0.39, -0.85, -1),
        curl = 0.205,
        point = 0;
      if (s === 1 && book) {
        const amount = spell ? spell.book : 1;
        wrist.lerp(scholarHand, amount);
        rot.slerp(holdPalm, amount);
        pole.lerp(v(1, -0.4, 0.08), amount);
        curl += 0.18 * amount;
      }
      if (s === -1 && gesture) {
        const { k, fingers, palm } = gesture;
        wrist.lerp(v(...gesture.wrist), k);
        rot.slerp(look(s, v(...fingers), v(...palm)), k);
        pole.lerp(v(-0.68, -1, -0.19), k);
        curl += (gesture.curl - curl) * k;
        point = gesture.point * k;
        if (transition) {
          wrist.lerp(transition.wrist, blend);
          rot.slerp(transition.rot, blend);
          pole.lerp(transition.pole, blend);
          curl += (transition.curl - curl) * blend;
          point += (transition.point - point) * blend;
        }
        previous = { key, time: t, yaw, nod, tilt, glance, wrist, rot, pole, curl, point };
      }
      if (spell && spell.arm === s) {
        const m = spell.weight;
        wrist.lerp(v(...spell.wrist), m);
        const toPalm = look(s, v(...spell.fingers), v(...spell.palm));
        rot.slerp(toPalm, m);
        pole.lerp(v(s * 0.8, -1, -0.32), m);
        curl += m * (spell.curl - curl);
      }
      pos[s] = poseArm(s, wrist, pole, rot, curl, point);
    }
    root.updateWorldMatrix(true, true);
    pos.head = position('head');
    pos.headQ = turn
      .getWorldQuaternion(Q())
      .invert()
      .multiply(bone('head').getWorldQuaternion(Q()))
      .multiply(flip.clone().invert());
    if (spell) {
      const group = spell.arm === 1 ? 'left' : 'right';
      pos.grip = position(group + 'MiddleProximal').lerp(position(group + 'MiddleIntermediate'), 0.34);
      pos.grip.lerp(pos[spell.arm].wrist, 0.18);
    }
    return {
      joints: pos,
      yaw,
      lift,
      step
    };
  }
  return {
    apply
  };
}
