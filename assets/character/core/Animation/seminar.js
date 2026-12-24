import {samplePose} from './tracks.js';
import { duration as spans } from './actions.js?v=193';
import { presentation } from './presentation.js?v=193';

const { sin, cos, PI } = Math;
const ease = (x) => {
  x = Math.min(1, Math.max(0, x));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export function gestureAt(key, t, span = spans[key], book = true) {
  if ((!spans[key] && key !== 'straighten') || !span) return null;
  const u = Math.max(0, Math.min(1, t / span)),
    k = ease(u / 0.218) * ease((1 - u) / 0.244);
  const beat = ease((u - 0.28) / 0.29),
    arc = sin(PI * beat),
    swing = sin(2 * PI * (u - 0.193) * 4.45);
  const pose = {
    k,
    yaw: 0,
    nod: 0.035,
    tilt: 0,
    look: 0,
    curl: 0.09,
    point: 0,
    palm: [0, 0, 1],
    fingers: [-0.26, 1, 0.12],
  };
  const data=samplePose(key,u,k);
  if(data){
    const {right,yaw,nod,tilt,look}=data;
    return {...pose,yaw,nod,tilt,look,wrist:[right.wrist[0],1+right.wrist[1],right.wrist[2]],fingers:right.forward,palm:right.palm,track:data};
  }
  if (presentation[key]) return present(pose, presentation[key], u);
  switch (key) {
    case 'straighten': {
      const pass = ease((u - 0.26) / 0.43);
      Object.assign(pose, {
        yaw: -0.064 * arc - 0.042,
        nod: 0.14 + 0.055 * arc,
        tilt: 0.044,
        look: 0.055,
        wrist: [-0.133 - 0.029 * pass, 1.353 - 0.167 * pass, 0.174 + 0.019 * Math.sin(2 * PI * pass)],
        fingers: [0.68, 0.74 - 0.52 * pass, -0.17],
        palm: [0.37, -0.06, -1],
        curl: 0.32 + 0.14 * arc,
      });
      break;
    }
    case 'wave':
      Object.assign(pose, {
        yaw: -0.14,
        nod: -0.057 + 0.046 * sin(PI * 4 * u),
        tilt: 0.078 + 0.029 * swing,
        wrist: [-0.374 + 0.108 * swing, 1.495 + 0.037 * cos(PI * u * 8), 0.192],
        fingers: [0.51 * swing, 1, 0.086],
        palm: [0.055, 0.022, 1],
        curl: 0.023,
      });
      break;
    case 'outline':
      Object.assign(pose, {
        yaw: -0.405 + 0.24 * beat,
        look: -0.21 + 0.16 * beat,
        nod: 0.031 - 0.112 * arc,
        wrist: [-0.47 + 0.26 * beat, 1.21 + 0.21 * arc + 0.069 * beat, 0.231 + 0.129 * beat],
        fingers: [-0.79 + beat, 0.49 + 0.33 * arc, 0.38],
        palm: [0.86, -0.18, 0.42],
        curl: 0.78,
        point: 1,
      });
      break;
    case 'compare': {
      const w = ease((u - 0.365) / 0.23);
      Object.assign(pose, {
        yaw: -0.47 + 0.58 * w,
        look: -0.17 + 0.22 * w,
        tilt: 0.11 - 0.21 * w,
        wrist: [-0.515 + 0.381 * w, 1.303 - 0.144 * sin(w * PI), 0.202 + 0.16 * w],
        palm: [0, 1, 0.31],
        fingers: [-0.88 + 0.95 * w, 0.15, 0.36 + 0.6 * w],
        curl: 0.16,
      });
      break;
    }
    case 'read':
      Object.assign(pose, {
        yaw: 0.31,
        nod: 0.34 + 0.055 * beat,
        tilt: -0.125,
        look: 0.14,
        wrist: book ? [-0.253 + 0.018 * beat, 1.25 - 0.117 * beat, 0.306] : [-0.172, 1.421, 0.183],
        fingers: book ? [1, 0.28 - 0.22 * beat, -0.17] : [0.78, 0.86, -0.24],
        palm: [0.13, 0.37, -1],
        curl: book ? 0.62 : 0.43,
        point: 1,
      });
      break;
    case 'invite':
      Object.assign(pose, {
        yaw: -0.37,
        tilt: 0.106,
        nod: -0.02 + 0.079 * sin(u * PI * 3),
        wrist: [-0.244 - 0.284 * beat, 1.147 + 0.087 * beat + 0.105 * arc, 0.285 - 0.092 * beat],
        fingers: [-0.28 - 0.71 * beat, 0.13, 0.82 - 0.45 * beat],
        palm: [0.13, 1, 0.34],
        curl: 0.085,
      });
      break;
    case 'acknowledge':
      Object.assign(pose, {
        yaw: 0.18,
        nod: 0.32 * sin(PI * u) ** 3,
        tilt: -0.049,
        wrist: [-0.186, 1.289 + 0.047 * arc, 0.208],
        palm: [0, 0.18, -1],
        fingers: [0.84, 0.39, -0.29],
        curl: 0.119,
      });
      break;
    case 'insight':
      Object.assign(pose, {
        yaw: -0.282,
        nod: 0.158 - 0.255 * beat,
        tilt: 0.125 - 0.094 * beat,
        look: -0.052,
        wrist: [-0.168 - 0.176 * beat, 1.36 + 0.127 * beat, 0.206 + 0.05 * arc],
        fingers: [0.68 - 0.83 * beat, 1, -0.143],
        palm: [0.65, 0, 0.62],
        curl: 0.78,
        point: 1,
      });
      break;
  }
  return pose;
}

const hands = {
  pen:{fingers:[.74,-.39,.63],palm:[.31,-.82,-.32],curl:.72,point:.28},
  fist: {fingers:[-.24,.64,.72],palm:[.7,.3,-.6],curl:.94},
  peace: {fingers:[-.08,.94,.36],palm:[.13,.14,.99],curl:.88,point:1,peace:true},
  probe: {fingers:[.02,-.76,.59],palm:[.28,-.62,-.8],curl:.72,point:1},
  offer: { fingers: [-0.66, 0.1, 0.69], palm: [0.1, 1, 0.16], curl: 0.13 },
  index: { fingers: [-0.36, 0.65, 0.67], palm: [0.92, 0.12, 0.2], curl: 0.7, point: 1 },
  edge: { fingers: [-0.4, 0.56, 0.7], palm: [0.95, 0.06, 0.15], curl: 0.1 },
  level: { fingers: [-0.69, 0.02, 0.62], palm: [0.05, -1, 0.12], curl: 0.11 },
  precision: { fingers: [-0.05, 0.89, 0.43], palm: [0.72, -0.16, 0.62], curl: 0.48, point: 0.56 },
  gather: { fingers: [0.5, 0.63, 0.48], palm: [0.38, 0.14, -0.87], curl: 0.25 },
  caution: { fingers: [-0.14, 0.99, 0.05], palm: [0.21, -0.04, 1], curl: 0.105 },
  reflect: { fingers: [0.55, 0.8, -0.09], palm: [0.24, 0.03, -1], curl: 0.52, point: 0.66 },
  open: { fingers: [-0.8, 0.42, 0.32], palm: [0.31, 0.65, 0.78], curl: 0.09 },
  rest: { fingers: [-0.12, -0.34, 0.92], palm: [0.92, 0.38, 0.14], curl: 0.28 },
};

function slope(keys, i, axis) {
  if (!i || i === keys.length - 1) return 0;
  const a = keys[i - 1],
    b = keys[i],
    c = keys[i + 1];
  const before = (b[axis] - a[axis]) / (b[0] - a[0]);
  const after = (c[axis] - b[axis]) / (c[0] - b[0]);
  return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
}

function positionAt(keys, u) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] < u) i++;
  const a = keys[i],
    b = keys[i + 1],
    span = b[0] - a[0];
  const t = Math.max(0, Math.min(1, (u - a[0]) / span));
  return [1, 2, 3].map(
    (axis) =>
      a[axis] +
      (b[axis] - a[axis]) * t * t * (3 - 2 * t) +
      span * t * (1 - t) * ((1 - t) * slope(keys, i, axis) - t * slope(keys, i + 1, axis))
  );
}

function present(pose, motion, u) {
  const hand = hands[motion.hand];
  const [start, turn, dip, lean] = motion.body;
  const wrist = positionAt(motion.beats, u);
  const phrase = ease((u - 0.22) / 0.48);
  const accent = sin(PI * ease((u - 0.25) / 0.51));
  const roll = 0.14 * sin(2 * PI * (u - 0.22));
  const [px, py, pz] = hand.palm;
  const [fx, fy, fz] = hand.fingers;
  const yaw = start + turn * phrase;
  const follow = motion.hand === 'index' ? 0.48 : 0.19;
  return {
    ...pose,
    ...hand,
    wrist,
    yaw,
    nod: dip * accent + 0.035 * (1 - phrase),
    tilt: lean * (0.45 + 0.55 * accent),
    look: (wrist[0] + 0.1) * follow * (1 - ease((u - 0.6) / 0.19)),
    fingers: [fx + (wrist[0] + 0.33) * 0.72, fy + (wrist[1] - 1.3) * 0.38, fz],
    palm: [px * cos(roll) - py * sin(roll), py * cos(roll) + px * sin(roll), pz],
    curl: hand.curl * (1 - 0.16 * accent),
  };
}
