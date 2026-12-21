// One 3D choreography, sampled in increasing time. The only relocating
// variant is the complete passage. All other modes keep the original anchor.
import * as magic from './Magic/starlight.js?v=179';
import { fade } from './Magic/timing.js';
export { starlight, warm } from './Magic/starlight.js?v=179';

export function createPicker(spells, random = Math.random) {
  let previous = '';
  return (id) => {
    if (id !== 'random') return spells.find((item) => item.id === id) || spells[0];
    const rest = spells.filter((item) => item.id !== previous);
    const pool = rest.length ? rest : spells;
    const selected = pool[Math.floor(random() * pool.length)];
    previous = selected?.id;
    return selected;
  };
}

function segment(duration, sample, shape, stop = magic.duration) {
  return {
    ...magic.starlight,
    load: async () => ({
      duration,
      transfer: Infinity,
      pose(t, dir) {
        const s = magic.pose(Math.min(stop, sample(t)), dir);
        return shape ? shape(t, s) : s;
      },
      async prepare(canvas) {
        const field = await magic.prepare(canvas);
        return {
          draw(t, s, view) {
            field.draw(Math.min(stop, sample(t)), s, view);
          },
          dispose: field.dispose,
        };
      },
    }),
  };
}

// The first frame is already covered with light. Never start at the outgoing half.
export const entrance = segment(magic.duration - magic.transfer, (t) => magic.transfer + t);
export { departure, bubbleReturn, prepareFilm } from './Magic/bubbles.js';

// A stationary greeting completes the circle once, lowers the wand and
// brings back the notebook. It never reverses the sweep or hides the figure.
export const salute = segment(
  3.08,
  (t) => t,
  (t, s) => {
    const rest = fade(t, 1.98, 3.03),
      arm = 1 - rest;
    return {
      ...s,
      salute: true,
      opacity: 1,
      fieldOpacity: 1 - fade(t, 1.99, 2.46),
      weight: s.weight * arm,
      view: s.view * arm,
      book: Math.max(s.book, fade(t, 2.57, 3.02)),
      length: s.length * (1 - fade(t, 2.05, 2.58)),
      yaw: s.yaw * arm,
      head: s.head * arm,
      tilt: s.tilt * arm,
      nod: s.nod * arm,
      phase: t >= 2.55 ? 'settle' : t >= 1.98 ? 'release' : s.phase,
    };
  },
  2.5
);
