// A single transparent surface, sized once off the page. All coordinates are
// measured in character heights. The sheet and the scene never own this canvas.
import { pose } from './starlight.js?v=179';
import { fade } from './timing.js';
const films = new WeakMap(),
  tau = Math.PI * 2;
const pearls = [
  [-0.51, 0.19, 0.11, 0],
  [-0.29, -0.31, 0.087, 0.09],
  [0.19, 0.26, 0.098, 0.17],
  [0.145, -0.32, 0.074, 0.26],
  [-0.46, -0.08, 0.053, 0.31],
  [-0.12, 0.38, 0.069, 0.41],
];
function bubble(c, x, y, r, opacity, t) {
  if (r < 0.003 || opacity <= 0.001) return;
  c.save();
  c.translate(x, y);
  const wobble = 1 + 0.018 * Math.sin(t * 4);
  c.scale(r * wobble, r / wobble);
  c.globalAlpha = opacity;
  const film = c.createRadialGradient(-0.045, -0.09, 0.06, 0, 0, 1);
  for (const [k, color] of [
    [0, '#ebffff0b'],
    [0.56, '#a2c9e516'],
    [0.81, '#7fd9fc32'],
    [0.93, '#aba1f94b'],
    [0.985, '#beeeff88'],
    [1, '#ffffffaf'],
  ])
    film.addColorStop(k, color);
  c.beginPath();
  c.arc(0, 0, 1, 0, tau);
  c.fillStyle = film;
  c.fill();
  const rim = c.createLinearGradient(-0.55, -0.92, 0.46, 0.94);
  ['#fffefa', '#a6f4ff', '#dec0fc', '#fff3e2', '#8bdff1'].forEach((a, i) => rim.addColorStop(i / 4, a));
  c.strokeStyle = rim;
  c.lineWidth = Math.min(0.066, 0.0065 / r);
  c.stroke();
  c.lineCap = 'round';
  for (const [a, b, rad, w, hue] of [
    [3.5, 4.57, 0.91, 0.049, '#ffffffb9'],
    [3.81, 4.17, 0.835, 0.085, '#ffffffcd'],
    [0.37, 1.75, 0.948, 0.038, '#affff6cf'],
    [0.84, 1.31, 0.895, 0.046, '#fff4dba6'],
    [1.69, 2.47, 0.91, 0.033, '#f6a6ecab'],
    [5.17, 5.82, 0.93, 0.025, '#c2e8ffdd'],
  ]) {
    const tilt = 0.092 * Math.sin(2 * t + rad);
    c.beginPath();
    c.arc(0, 0, rad, a + tilt, b + tilt);
    c.strokeStyle = hue;
    c.lineWidth = w;
    c.stroke();
  }
  c.fillStyle = '#fffef7e8';
  c.beginPath();
  c.ellipse(-0.3, -0.73, 0.077, 0.036, -0.36, 0, tau);
  c.fill();
  c.restore();
}
function draw(c, t, state, view, returning) {
  const bend = view.direction;
  c.resetTransform();
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.save();
  c.setTransform(
    (c.canvas.width / 1.8) * bend,
    0,
    0,
    c.canvas.height / 1.32,
    c.canvas.width / 2,
    c.canvas.height / 2
  );
  if (returning) {
    const union = fade(t, 0.78, 1.67);
    const x = 0.09 * (1 - fade(t, 1.4, 2.6)),
      y = 0.02 - 0.044 * fade(t, 0.6, 2.59);
    for (const [dx, dy, r, delay] of pearls) {
      const a = fade(t, delay, delay + 1.18);
      const u = 1 - a;
      bubble(
        c,
        x + dx * u + 0.035 * Math.sin(t * 4 + dx * 9) * u,
        y + dy * u - 0.07 * Math.sin(a * Math.PI),
        r * (0.72 + 0.47 * a),
        fade(t, delay, delay + 0.34) * (1 - fade(a, 0.72, 1)),
        t + dy * 4
      );
    }
    bubble(
      c,
      x,
      y,
      0.068 + 0.325 * union + 0.069 * fade(t, 1.66, 2.67),
      fade(t, 0.68, 1.19) * (1 - fade(t, 1.71, 2.7)),
      t
    );
  } else {
    const sweep = fade(t, 1.01, 1.96),
      close = fade(t, 1.77, 2.57),
      drift = fade(t, 2.65, 4.16);
    const x = 0.226 - 0.147 * close + 0.048 * drift,
      y = -0.193 + 0.185 * close - 0.171 * drift;
    const radius = 0.177 + 0.21 * close - 0.178 * drift;
    const a = 2.14 + tau * sweep;
    const glow = fade(t, 0.25, 0.79) * (1 - fade(t, 1.98, 2.36));
    // A single four-point glint tracks the tip, with a continuous pen stroke.
    if (glow > 0) {
      const scale = view.H / 0.91;
      const u = ((view.grip[0] - view.x) * bend) / scale + 0.162 * state.length * Math.cos(state.angle);
      const v = (view.grip[1] - view.y) / scale + 0.467 - 0.162 * state.length * Math.sin(state.angle);
      c.globalAlpha = glow;
      if (sweep > 0) {
        c.beginPath();
        c.arc(x, y, radius, 2.14, a);
        c.quadraticCurveTo(
          (x + radius * Math.cos(a) + u) / 2,
          (y + radius * Math.sin(a) + v) / 2 - 0.025,
          u,
          v
        );
        c.lineWidth = 0.015;
        c.strokeStyle = '#aee8ff80';
        c.stroke();
        c.lineWidth = 0.0055;
        c.strokeStyle = '#f4feff';
        c.stroke();
      }
      c.save();
      c.translate(u, v);
      c.rotate(t * 0.83);
      c.fillStyle = '#f2ffff';
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 0.007 : 0.037;
        c.lineTo(r * Math.cos((i * tau) / 8), r * Math.sin((i * tau) / 8));
      }
      c.closePath();
      c.fill();
      c.restore();
    }
    bubble(c, x, y, radius, fade(t, 1.43, 2.07) * (1 - fade(t, 2.95, 4.21)), t);
  }
  c.restore();
}
export function prepareFilm(canvas) {
  const layer = document.createElement('canvas');
  layer.className = 'soap-film';
  layer.width = 720;
  layer.height = 528;
  layer.setAttribute('aria-hidden', 'true');
  const c = layer.getContext('2d', { alpha: true });
  if (!c) throw Error('Bubble surface unavailable');
  draw(c, 1.4, null, { direction: 1 }, true);
  if (!c.getImageData(180, 150, 370, 240).data.some((a, i) => i % 4 === 3 && a > 20))
    throw Error('Bubble trial failed');
  c.clearRect(0, 0, layer.width, layer.height);
  canvas.after(layer);
  films.set(canvas, c);
}
function passage(returning) {
  return {
    id: 'starlight',
    load: async () => ({
      duration: returning ? 2.75 : 4.24,
      transfer: Infinity,
      pose(t, dir) {
        const s = pose(returning ? 0 : Math.min(t, 2.68), dir);
        if (returning)
          return {
            ...s,
            phase: t < 0.77 ? 'pearls' : t < 1.48 ? 'merge' : t < 2.36 ? 'reveal' : 'settle',
            opacity: fade(t, 1.26, 2.32),
          };
        return {
          ...s,
          phase:
            t < 0.66
              ? 'summon'
              : t < 1.04
                ? 'raise'
                : t < 1.92
                  ? 'sweep'
                  : t < 2.81
                    ? 'bubble'
                    : t < 3.24
                      ? 'float'
                      : 'dissolve',
          length: s.length * (1 - fade(t, 1.99, 2.42)),
          opacity: 1 - fade(t, 1.99, 2.81),
        };
      },
      prepare(canvas) {
        const c = films.get(canvas);
        if (!c) throw Error('No bubble surface');
        return {
          draw: (t, s, v) => draw(c, t, s, v, returning),
          dispose: () => c.clearRect(0, 0, c.canvas.width, c.canvas.height),
        };
      },
    }),
  };
}
export const departure = passage(false),
  bubbleReturn = passage(true);
