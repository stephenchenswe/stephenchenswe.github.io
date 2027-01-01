import { tracks } from './track-data.js?v=777';
const clips = new Map(), stride = 93;
const bound = (x, a, b) => Math.min(b, Math.max(x, a));
function decode(key) {
  if (!clips.has(key)) {
    const raw = atob(tracks[key]), buffer = Uint8Array.from(raw, c => c.charCodeAt(0));
    const d = new DataView(buffer.buffer), values = new Float32Array(buffer.length / 2);
    for (let i = 0; i < values.length; i++) values[i] = d.getInt16(i * 2, true) / 8192;
    clips.set(key, values);
  }
  return clips.get(key);
}
// Values are indexed by the original humanoid channels, with leg tracks omitted.
// The incoming wrist goals are normalized about the hips in mirrored X.
export function samplePose(key, u, k) {
  if (!Object.hasOwn(tracks, key)) return;
  const clip = decode(key), frame = bound(u, 0, 1) * (clip.length / stride - 1), i = Math.floor(frame), j = Math.ceil(frame),
    t = frame - i;
  function value(slot, first = false) {
    const n = slot < 63 ? slot - 28 : slot - 44;
    return first ? clip[n] : clip[i * stride + n] * (1 - t) + clip[j * stride + n] * t;
  }
  const palms = {
    poise: [[.34, -.56, .76], [1, 0, .2]],
    conviction: [[.76, .6, .07], [0, 0, -1]],
    composure: [[.75, -.28, 0], [0, 0, -1]],
    consider: [[.35, .9, -.18], [1, 0, -.2]],
    celebrate: [[0, 1, .03], [1, 0, -.22]],
    victory: [[.025, 1, 0], [.23, .05, 1]],
    discovery: [[.5, .8, -.13], [0, 0, -1]],
    amazement: [[.08, 1, .14], [.34, .03, 1]]
  };
  function hand(s) {
    const left = s === 1, o = left ? 28 : 35, h = left ? 97 : 117, m = left ? 79 : 88;
    const wrist = [-value(o), value(o + 1), value(o + 2)];
    const rotation = first => [value(o + 3, first), -value(o + 4, first), -value(o + 5, first), value(o + 6,
      first)];
    let [forward, palm] = palms[key];
    if (left) {
      if (key === 'celebrate') {
        forward = [-.74, .64, .02];
        palm = [0, 0, -1]
      }
      else if (key === 'poise' || key === 'amazement' || key === 'composure') {
        forward = [-forward[0], forward[1], forward[2]];
        palm = [-palm[0], palm[1], palm[2]];
      } else {
        forward = [-.12, -1, .05];
        palm = [-1, 0, 0]
      }
    }
    // Keep fingertips on the outside of the current bodice.
    if (wrist[2] > .11) wrist[2] = Math.max(.235, wrist[2]);
    if (key === 'composure') wrist[2] = Math.min(-.29, wrist[2]);
    if (key === 'discovery' && !left) {
      wrist[0] = Math.min(wrist[0], -.196);
      wrist[2] = -.095
    }
    const fingers = Array.from({ length: 5 }, (_, index) => {
      const base = h + 4 * index;
      return [0, 2, 3].map(z => bound((.88 - value(base + z)) * .51, .01, 1)).concat(bound(value(base + 1), -1,
        1));
      });
    if (key === 'victory' && !left) {
      for (const index of [1, 2]) fingers[index] = [.025, .022, .02, index === 1 ? 1 : -1];
      for (const index of [3, 4]) fingers[index] = [.93, .92, .95, 0];
    }
    return {
      wrist,
      forward,
      palm,
      fingers,
      start: rotation(true),
      rot: rotation(false),
      shoulder: bound(value(m), -1, 1),
      swing: bound(value(m + 1), -1, 1)
    };
  }
  const left = hand(1), right = hand(-1);
  return {
    k,
    left,
    right,
    yaw: bound(.23 * value(44) + .28 * value(47) + .3 * value(50), -.32, .32),
    tilt: bound(.22 * value(52) + .32 * value(55), -.21, .21),
    nod: bound(-.35 * value(51) - .29 * value(54), -.27, .28),
    look: bound(-.32 * value(53) - .47 * value(56), -.32, .32),
    trunk: [.15 * value(42), -.15 * value(44), .16 * value(43)],
    chest: [.17 * value(45), -.18 * value(47), .18 * value(46)],
    eyes: [(value(58) + value(60)) * 6, (value(57) + value(59)) * 5],
    mouth: bound(-value(61), 0, 1)
  };
}
