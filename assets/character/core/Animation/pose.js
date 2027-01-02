import {culturalPose} from '../../../gardens/motion.js';
import {alpinePose} from '../../../isles/alpine/gestures.js';
import {retarget} from './maid.js?v=777';
import { gestureAt } from './seminar.js?v=777';
import * as T from '../vendor/three/build/three.module.js';

export const v = (...a) => new T.Vector3(...a),
clamp = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
export const fade = (t, a, b) => smooth((t - a) / (b - a));
const X = v(1, 0, 0),
Y = v(0, 1, 0),
Q = () => new T.Quaternion();
const look = (s, forward, palm) => {
  const x = forward.clone().normalize().multiplyScalar(s);
  const z = x.clone().cross(palm.clone().negate()).normalize(),
  y = z.clone().cross(x);
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
};
export const hanging = (s) => v(s * 0.244, 0.925, 0.078);
export const scholarHand = v(0.098, 1.106, 0.253);
const hangPalm = (s) => look(s, v(-s * 0.13, -1, 0.18), v(-s, 0.05, -0.18));
const holdPalm = look(1, v(-1, .142, .171), v(-.07, -.045, -1));

export function createPose(vrm, turn) {
  const h = vrm.humanoid,
  b = h.normalizedHumanBones;
  const bone = (k) => b[k]?.node,
  rest = new Map(),
  pos = {};
  for (const { node } of Object.values(b)) rest.set(node, [node.position.clone(), node.quaternion.clone()]);
  const root = bone('hips').parent,
  flip = Q().setFromAxisAngle(Y, Math.PI);
  const inv = new T.Matrix4();
  const position = (k) => v().setFromMatrixPosition(bone(k).matrixWorld).applyMatrix4(inv);

  function orient(k, orientation) {
    const node = bone(k),
    q = node.parent.getWorldQuaternion(Q()).invert();
    node.quaternion.copy(q.multiply(turn.getWorldQuaternion(Q())).multiply(orientation).multiply(flip));
    node.updateWorldMatrix(false, true);
  }

  function poseArm(s, target, pole, hand, curl, point = 0, peace = false, grip = 0, frames = null) {
    const side = s === 1 ? 'left' : 'right',
    a = side + 'UpperArm',
    f = side + 'LowerArm',
    w = side + 'Hand';
    const shoulder = position(a),
    A = bone(f).position.length() * bone(a).getWorldScale(v()).y,
    B = bone(w).position.length() * bone(f).getWorldScale(v()).y;
    let elbow;
    if(frames){
      orient(a,frames[0]);orient(f,frames[1]);orient(w,hand);
      elbow=position(f)
    }else{
    const axis = target.clone().sub(shoulder),
    dist = T.MathUtils.clamp(axis.length(), Math.abs(A - B) + 0.018, A + B - 0.002);
    axis.normalize();
    target = shoulder.clone().addScaledVector(axis, dist);

    const plane = pole.clone().addScaledVector(axis, -axis.dot(pole));
    if (plane.lengthSq() < 1e-7) plane.crossVectors(axis, Math.abs(axis.x) < 0.9 ? X : Y);
    plane.normalize();
    const reach = (A * A - B * B + dist * dist) / (2 * dist);
    elbow = shoulder
      .clone()
      .addScaledVector(axis, reach)
      .addScaledVector(plane, Math.sqrt(Math.max(0, A * A - reach * reach)));
    const u = elbow.clone().sub(shoulder).normalize(),
    d = target.clone().sub(elbow).normalize();
    const q0 = Q().setFromUnitVectors(X.clone().multiplyScalar(s), u);
    const q1 = Q().setFromUnitVectors(u, d).multiply(q0);

    const handAxis = X.clone().multiplyScalar(s).applyQuaternion(hand);
    const aligned = Q().setFromUnitVectors(handAxis, d).multiply(hand);
    orient(a, q0);
    orient(f, q1.slerp(aligned, grip > .5 ? .5 : vrm.scene.userData.wristSpace ? .39 : .64));
    orient(w, hand);
    }
    for (const [j, finger] of ['Index', 'Middle', 'Ring', 'Little'].entries()) {
      const bend = curl * (1 + grip * [-.18, -.09, .025, .08][j]) * (j === 0 || (peace && j === 1) ? 1 - point : 1);
      for (const [k, seg] of ['Proximal', 'Intermediate', 'Distal'].entries()) {
        const joint = bone(side + finger + seg);
        if (joint)
          joint.rotation.set(
          0,
          k === 0 ? s * (j - 1.5) * 0.065 * (1 - bend) * (1 - .73 * grip) : 0,
          s * (([1.08, 1.32, .78][k] + grip * [-.57, .05, .13][k]) * bend + .028 * j)
          );
      }
    }
    const thumb = bone(side + 'ThumbMetacarpal');
    if (thumb) thumb.rotation.set(0.58 * curl, s * (0.19 + 0.64 * curl), s * 0.58 * curl + s * grip * .105);
    if (bone(side + 'ThumbProximal')) bone(side + 'ThumbProximal').rotation.z = s * 0.42 * curl;
    return {
      shoulder,
      elbow,
      wrist: position(w),
    };
  }

  let previous = null;
  let transition = null;

  function apply({
    key = 'idle',
    time: t = 0,
    breathTime = t,
    duration = 3,
    direction = 1,
    gaze = [0, 0],
    spell = null,
    walk = null, maid=null, rain=null,
    book = true,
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
    const writing = key === 'paper' || key === 'review', u = t / (duration || 1);
    const sit = writing ? fade(u, .042, .183) * fade(1 - u, .042, .183) : 0;
    const gear = book?.gear, guitar = gear === 'spruce' || gear === 'cedar', tennis = gear === 'racket';
    const still = gear ? (spell ? 0 : key === 'idle' ? 1 : 1 - fade(u, .0, .128) * fade(1 - u, .0, .128)) : 0;
    const both = writing || key.startsWith('lab-');
    const bookAmount = both ? 1 - fade(u, 0, .091) * fade(1 - u, 0, .091) : spell?.book ?? 1;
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
    if (gesture && !writing && !key.startsWith('lab-')) {
      yaw *= 1.17;
      tilt *= 1.22;
      nod *= 1.1;
    }
    const relaxed = !!vrm.scene.userData.wristSpace;
    const breath = relaxed && key === 'idle' && !spell && !walk ? Math.sin(breathTime * 1.53) * fade(t, 0, .46) : 0;
    if (breath) {
      const torso = bone('chest') || bone('spine');
      if (torso) torso.rotation.x += .012 * breath;
      if (bone('spine')) bone('spine').rotation.z += .0035 * breath;
      nod += .007 * breath;
      for (const side of ['left', 'right']) {
        const sh = bone(side + 'Shoulder');
        if (sh) sh.rotation.z += (side === 'left' ? 1 : -1) * breath * .013;
      }
    }
    const track = gesture?.track;
    if (track) {
      for (const [key, values] of [['spine', track.trunk], ['chest', track.chest]]) {
        const joint = bone(key);
        if (joint) joint.rotation.set(...values.map(x => x * track.k));
      }
      for (const [side, p] of [['left', track.left], ['right', track.right]]) {
        const shoulder = bone(side + 'Shoulder');
        if (shoulder) shoulder.rotation.z = (side === 'left' ? 1 : -1) * track.k * .066 * p.shoulder;
      }
    }
    if (sit) {
      lift = -.416 * sit;
      yaw = 0;
      nod = sit * (.43 + .035 * Math.sin(t * 3.6));
      tilt = .048 * sit * Math.sin(2.7 * t);
      glance = -.145 * sit;
    }
    if (spell) {
      yaw = spell.yaw;
      nod = spell.nod;
      tilt = spell.tilt;
    }
    if (walk) {
      const { heading, cycle, stride, length } = walk;
      yaw = walk.campus?0:heading * 1.31;
      step = length * stride * Math.cos(cycle);
      lift = 0;
      nod += .018 * stride * Math.sin(cycle * 2);
      glance = yaw * .5;
    }
    bone('head').rotation.set(
      -nod - gaze[1] * 0.135,
      (spell?.head ?? -yaw * 0.65 + glance) + gaze[0] * 0.27,
      -tilt,
      'YXZ'
    );

    for (const s of [-1, 1]) {
      const side = s === 1 ? 'left' : 'right';
      bone(side + 'Foot').rotation.y = s * (relaxed ? .045 : .115);
      if (sit) {
        const hip = 1.53 * sit, bend = 1.59 * sit;
        bone(side + 'UpperLeg').rotation.x = hip;
        bone(side + 'LowerLeg').rotation.x = -bend;
        bone(side + 'Foot').rotation.x = bend - hip;
      }
      if (walk && !walk.campus) {
        const { cycle, stride, length } = walk;
        const swing = Math.max(0, s * Math.sin(cycle));
        const bend = .265 * swing * stride * Math.min(1, length / .265);
        const hip = s * step / 1.64 + bend * .52;
        bone(side + 'UpperLeg').rotation.x = hip;
        bone(side + 'LowerLeg').rotation.x = -bend;
        bone(side + 'Foot').rotation.x = bend - hip - .105 * swing * stride;
      }
    }
    root.updateWorldMatrix(true, true);
    inv.copy(turn.matrixWorld).invert();
    for (const s of [-1, 1]) {
      let wrist = relaxed ? v(s * .202, .900 + breath * .0025, .064 + breath * .003) : hanging(s),
      rot = hangPalm(s),
      pole = v(s * 0.39, -0.85, -1),
      curl = relaxed ? .168 + breath * .009 : .205,
      point = 0;
      if (walk && !(s === 1 && book)) {
        wrist.z -= s * step * .4;
        wrist.y += .056 * Math.abs(step);
        pole.z += s * step * .15;
      }
      if (gear && still) {
        const left = s > 0;
        const hand = (target, fingers, palm, bend, elbow) => {
          wrist.lerp(v(...target), still);
          rot.slerp(look(s, v(...fingers), v(...palm)), still);
          pole.lerp(v(...elbow), still);
          curl += (bend - curl) * still;
        };
        if (guitar) {
          const z = book.level;
          if (left) hand([.327, 1.052, z - .041], [-.21, .83, .59], [.1, .1, 1], .67, [1, -1, -.48]);
          else hand([-.207, 1.108, z + .124], [.615, -.91, -.385], [.09, -.15, -1], .255, [-.824, 1.36, .57]);
        } else if (tennis) {
          if (left) hand([.238, .925, .098], [-.156, -1, .34], [-.48, .05, .55], .68, [1, -1, -1]);
          else hand([-.174, .945, .257], [.12, -1, .15], [.03, .01, -1], .66, [-1, -1, -.91]);
        } else if (!left) hand([-.273, .926, .116], [-.3, -.76, .68], [.57, .17, -.44], .71, [-1, -1, -.89]);
      }
      if (s === 1 && book && !gear) {
        const amount = fade(bookAmount, 0, .61);
        wrist.lerp(book.isVector3 ? book : scholarHand, amount);
        rot.slerp(holdPalm, amount);
        pole.lerp(v(1, -.155, .072), amount);
        curl += ((book.thin ? .21 : .247) - curl) * amount;
      }
      if (s === 1 && both) {
        const weight = fade(u, .064, .211) * fade(1 - u, .064, .211);
        const v1 = writing ? v(.157, 1.181, .336) : v(.15, 1.055, .305);
        wrist.lerp(v1, weight);
        rot.slerp(look(s, v(-.6, -.33, .78), v(0, -1, 0)), weight);
        pole.lerp(v(1, -.78, -.07), weight);
        curl = .21 - .12 * weight;
      }
      let sampled;
      if (track && (s === -1 || !book)) {
        const k = track.k, p = sampled = s === 1 ? track.left : track.right;
        const hip = position('hips'), scale = T.MathUtils.clamp((position('head').y - hip.y) / .57, .84, 1.13);
        const goal = v(...p.wrist).multiplyScalar(scale).add(hip);
        if (p.wrist[2] > .11) goal.z = Math.max(.228, goal.z);
        if (key === 'poise') {
          goal.x = s * (.202 + Math.min(.025, Math.abs(p.wrist[0]) * .067));
          goal.y += .13;
          goal.z = .045;
        }
        if (key === 'victory' && s === -1) {
          goal.x -= .074;
          goal.z += .032
        }
        if (key === 'amazement') goal.x += s * .054;
        if (key === 'composure') goal.z = Math.min(-.31, goal.z);
        const offset = Q().fromArray(p.rot).normalize().multiply(Q().fromArray(p.start).normalize().invert());
        const palm = look(s, v(...p.forward), v(...p.palm)).premultiply(offset);
        wrist.lerp(goal, k);
        rot.slerp(palm, k);
        pole.lerp(key === 'poise' ? v(s * 1.02, -.42, -.86) : v(s * (.81 + .25 * p.swing), -1, -.55), k);
        curl += (p.fingers[2][1] - curl) * k;
      } else if (s === -1 && gesture) {
        const { k, fingers, palm } = gesture;
        const goal = v(...gesture.wrist);
        if (!writing && !key.startsWith('lab-')) {
          goal.x += (goal.x + .22) * .135;
          goal.y += (goal.y - 1.19) * .145;
        }
        wrist.lerp(goal, k);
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
      const space = vrm.scene.userData.wristSpace;
      if (space && !sit && !gear && !spell && !(s === 1 && book)) {
        const low = 1 - fade(wrist.y, 1.003, 1.19);
        const lateral = 1 - fade(Math.abs(wrist.z), .15, .355);
        const amount = low * lateral;
        if (amount > 0) {
          wrist.x += s * amount * Math.max(0, space - s * wrist.x);
          wrist.y += amount * Math.max(0, space - .272) * .42;
          rot.slerp(look(s, v(s * .035, -1, .16), v(-s, .01, -.17)), amount * .85);
        }
      }
      pos[s] = poseArm(s, wrist, pole, rot, curl, point, s === -1 && gesture?.peace, s === 1 && book && !gear ? fade(bookAmount,
        0, .61) : 0);
      if (sampled) {
        const side = s === 1 ? 'left' : 'right', k = track.k;
        for (const [n, name] of ['Thumb', 'Index', 'Middle', 'Ring', 'Little'].entries()) {
          const shape = sampled.fingers[n];
          const segs = n === 0 ? ['Metacarpal', 'Proximal', 'Distal'] : ['Proximal', 'Intermediate', 'Distal'];
          for (const [index, segment] of segs.entries()) {
            const node = bone(side + name + segment);
            if (!node) continue;
            const bend = s * shape[index] * (n ? [1.08, 1.31, .84] : [.48, .64, .43])[index];
            node.rotation.z += (bend - node.rotation.z) * k;
            if (!index) node.rotation.y += (s * (n ? (.065 * (n - 2.5) + shape[3] * .19) : (.36 + shape[3] * .26)) - node.rotation.y) * k;
          }
        }
      }
    }
    root.updateWorldMatrix(true, true);
    if(walk?.garden)lift=(walk.garden.alpine?alpinePose:culturalPose)(walk.garden,bone,position,root,poseArm,pos,look);else if(walk?.campus){
      const running=walk.running, cadence=walk.cycle, strength=walk.stride;
      const s0=Math.cos(cadence), forward=running?.104:.037;
      const trunk=bone('chest')||bone('spine');
      trunk.rotation.y-=s0*(running?.115:.063)*strength;
      trunk.rotation.x-=forward*strength;
      bone('hips').rotation.y+=s0*(running?.063:.04)*strength;
      bone('head').rotation.set(forward*.64*strength,.04*s0*strength,0,'YXZ');
      root.updateWorldMatrix(true,true);
      const ref=Math.min(position('leftFoot').y,position('rightFoot').y);
      for(const [s,side] of [[1,'left'],[-1,'right']]){
        const phase=cadence+(s>0?0:Math.PI);
        const leg=Math.cos(phase), recover=Math.max(0,-Math.sin(phase));
        // Ankle passes below the hip on the loaded half. During recovery
        // the knee folds, peaks behind the hip, then swings back through.
        const bend=(running?.27:.119)+(running?1.09:.53)*recover**1.55;
        const hip=(running?.543:.362)*leg+(running?.144:.061)+recover*(running?.29:.148);
        const upper=bone(side+'UpperLeg'),lower=bone(side+'LowerLeg'),foot=bone(side+'Foot');
        upper.rotation.x=strength*hip;lower.rotation.x=-strength*bend;
        foot.rotation.x=strength*(bend-hip-(running?.58:.26)*recover+.062*Math.cos(phase));
        foot.rotation.y=s*.046;
      }
      root.updateWorldMatrix(true,true);
      const ankle=Math.min(position('leftFoot').y,position('rightFoot').y);
      lift+=Math.max(-.124,Math.min(.09,ref-ankle))+
        (running?.039:.004)*strength*Math.pow(Math.abs(s0),3);
      for(const [s,side] of [[1,'left'],[-1,'right']]){
        if(gear||s===1&&book)continue;
        const shoulder=position(side+'UpperArm');
        const A=shoulder.distanceTo(position(side+'LowerArm'));
        const B=position(side+'LowerArm').distanceTo(position(side+'Hand'));
        const drive=-s*Math.cos(cadence-.084);
        const alpha=running?-.27+drive*.687:drive*.422-.097;
        const beta=alpha+(running?1.385+.077*drive:.33+.08*drive);
        const upper=v(.19*s,-Math.cos(alpha),Math.sin(alpha)).normalize();
        const fore=v(s*(-.093-.12*drive),-Math.cos(beta),Math.sin(beta)).normalize();
        const elbow=shoulder.clone().addScaledVector(upper,A);
        const goal=elbow.clone().addScaledVector(fore,B);
        const space=vrm.scene.userData.wristSpace||.192;
        if(goal.y<1.12&&Math.abs(goal.z)<.2)goal.x=s*Math.max(space+.012,s*goal.x);
        const neutral=look(s,fore,v(-s,.016,-.03));
        const pole=elbow.clone().sub(shoulder);
        // The IK pole is the elbow itself. Its normal component fixes the
        // hinge plane, so elbows stay behind the hands on both rigs.
        pos[s]=poseArm(s,pos[s].wrist.lerp(goal,strength),pole,hangPalm(s).slerp(neutral,strength),
            .21+strength*(running?.46:.16));
      }
      root.updateWorldMatrix(true,true);
      pos.strideLegs=['left','right'].map(side=>['UpperLeg','LowerLeg','Foot'].map(n=>position(side+n)));
    }else if(maid)lift+=retarget(maid,bone,position,orient,root,book,gear,poseArm,pos);
    if(rain?.grasp){
      function grab(s,target,k){
        const side=s===1?'left':'right';
        const contact=()=>position(side+'MiddleProximal').lerp(position(side+'MiddleIntermediate'),.49);
        const from=look(s,v(.05*s,.13,.99),v(-s,0,.1));
        const pole=v(s*.84,-1,-.47);
        const wrist=pos[s].wrist.clone().lerp(target.clone().add(v(.038*s,-.025,-.07)),k);
        for(let n=0;n<3;n++){
          pos[s]=poseArm(s,wrist,pole,from,.85*k,0,false,k);
          root.updateWorldMatrix(true,true);
          wrist.addScaledVector(target.clone().sub(contact()),k*k)
        }
        return contact();
      }
      pos.rainGrip=grab(-1,rain.grip,rain.grasp);
      if(rain.lower)pos.rainSlide=grab(1,pos.rainGrip.clone().addScaledVector(rain.dir,rain.runner),rain.lower);
    }
    pos.head = position('head');
    pos.legs = [bone('leftUpperLeg').quaternion, bone('rightUpperLeg').quaternion];
    pos.headQ = turn
      .getWorldQuaternion(Q())
      .invert()
      .multiply(bone('head').getWorldQuaternion(Q()))
      .multiply(flip.clone().invert());
    if (gear) {
      const center = side => {
        const a = position(side + 'MiddleProximal'), b = position(side + 'MiddleIntermediate'), c = position(side + 'MiddleDistal');
        return a.lerp(c, .53).lerp(b, .135);
      };
      pos.support = center('left');
      pos.handle = center('right');
      pos.pick = position('rightIndexDistal');
    }
    if (writing) pos.pen = position('rightIndexProximal').lerp(position('rightThumbDistal'), .45);
    if (spell) {
      const group = spell.arm === 1 ? 'left' : 'right';
      pos.grip = position(group + 'MiddleProximal').lerp(position(group + 'MiddleIntermediate'), 0.34);
      pos.grip.lerp(pos[spell.arm].wrist, 0.18);
    }
    return {
      joints: pos,
      sit:walk?.garden?.sit??sit,
      bookAmount:(walk?.garden?0:bookAmount)*(1-(rain?.lower||0)),
      still:still*(1-(rain?.grasp||0)),
      track,
      yaw,
      lift,
      step,
    };
  }
  return {
    apply,
  };
}
