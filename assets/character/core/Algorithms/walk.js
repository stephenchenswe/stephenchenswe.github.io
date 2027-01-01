// Motion is expressed in metres and seconds. The first and last half-steps
// put the feet together so the return trip can start from a standing pose.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = v => (v = clamp(v, 0, 1), v * v * (3 - 2 * v));
export function route(view, stage, height, preferred = -1, short = false, steps = 4) {
  const lo = view.x + 8, hi = view.x + view.w - stage.w - 8;
  if (hi - lo < 8 || height <= 0) return null;
  const start = clamp(stage.x, lo, hi), room = dir => dir < 0 ? start - lo : hi - start;
  const scale = height / 1.968, target = scale * (short ? .137 : .265);
  let dir = preferred;
  if (room(dir) < Math.min((steps - 1) * target * .78, room(-dir))) dir = -dir;
  const distance = Math.min((steps - 1) * target, room(dir));
  if (distance < 5) return null;
  const period = short ? .56 : .495, pivot = .5, span = steps * period;
  const length = distance / (steps - 1) / scale;
  return {
    dir,
    steps,
    seconds: span + 2 * pivot,
    at(seconds) {
      const p = clamp((seconds - pivot) / period, 0, steps);
      const progress = p < 1 ? p * p * .5 : p > steps - 1 ? steps - 1 - (steps - p) ** 2 * .5 : p - .5;
      const heading = ease(seconds / pivot) * ease((span + pivot * 2 - seconds) / pivot);
      const stride = ease(p) * ease(steps - p);
      const cycle = p * Math.PI;
      return {
        x: start + dir * distance * progress / (steps - 1),
        walk: { heading: dir * heading, cycle, stride, length }
      };
    }
  };
}

export function walker({ enabled, canWalk, locate, place, steps }) {
  let path, age = 0, wait = 1.15, direction = -1, back = false, count = 4, active = true;
  function cancel() {
    path = null;
    age = 0;
    active = false
  }
  function reset() {
    cancel();
    wait = 1.15;
    active = true;
    direction = -1;
    back = false
  }
  function tick(dt) {
    if (!active || !enabled() || !canWalk()) {
      if (path) {
        path = null;
        age = 0;
        wait = .86
      }
      return null;
    }
    if (!path) {
      if ((wait -= dt) > 0) return null;
      const { view, stage, height, short } = locate();
      if (!back) count = [3, 4, 5].includes(steps) ? steps : 3 + Math.floor(Math.random() * 3);
      path = route(view, stage, height, direction, short, count);
      if (!path) {
        wait = 1.5;
        return null
      }
      age = 0;
    }
    age += dt;
    const { x, walk } = path.at(age);
    place(x);
    if (age >= path.seconds) {
      direction = -path.dir;
      back = !back;
      path = null;
      wait = back ? .65 : 3.2 + Math.random() * 2.2;
    }
    return walk;
  }
  return { tick, cancel, reset };
}
