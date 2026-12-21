// Screen-space optics in units of one standing figure. The origin follows the planted feet.
// One timeline drives the tip, annular filaments, spiral vapor, dust and rematerialization.
import { fade } from './timing.js';

const { sin, cos, PI, pow, min, max } = Math,
  tau = 2 * PI;
const clamp = (x) => max(0, min(1, x));
const envelope = (t, a, b, c, d) => fade(t, a, b) * (1 - fade(t, c, d));
const palette = ['#c0dfff', '#e7deff', '#a2baff', '#a4e5ff', '#ffffff', '#829fff'];

function randomSet(n) {
  let seed = 53174;
  const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  return Array.from(
    {
      length: n,
    },
    (_, i) => [r(), r(), r(), r(), r(), i % 6]
  );
}
const seeds = randomSet(780);

function sprite(index) {
  const c = document.createElement('canvas');
  c.width = c.height = 192;
  const g = c.getContext('2d'),
    gradient = g.createRadialGradient(96, 96, 0, 96, 96, 96);
  const stops = [
    ['#ffffff', '#f3faff', '#97d8ffdc', '#4473ff73', '#595cff24', '#433cff00'],
    ['#ffffff', '#fdf5ff', '#d8d9ffd5', '#ac80ff63', '#5167fa22', '#6147ff00'],
    ['#4b6cd5ed', '#4a62c9da', '#4855b4be', '#3448b875', '#33369930', '#21269000'],
  ][index];
  stops.forEach((s, i) => gradient.addColorStop([0, 0.054, 0.14, 0.32, 0.61, 1][i], s));
  g.fillStyle = gradient;
  g.fillRect(0, 0, 192, 192);
  return c;
}

export function makeField(layer, texture) {
  layer.className = 'starlight-field';
  layer.setAttribute('aria-hidden', 'true');
  const ctx = layer.getContext('2d', {
      alpha: true,
    }),
    sprites = [sprite(0), sprite(1), sprite(2)];
  // Mip levels keep small soft layers inexpensive, with the 2K source available at large zoom.
  const levels = [texture];
  for (const size of [1024, 512, 256]) {
    const image = document.createElement('canvas');
    image.width = image.height = size;
    image.getContext('2d').drawImage(levels.at(-1), 0, 0, size, size);
    levels.push(image);
  }
  const coarse = matchMedia('(pointer: coarse)').matches;
  let scale = 1;

  function halo(x, y, r, a = 1, i = 0) {
    if (a <= 0.008 || r <= 0) return;
    ctx.globalAlpha = clamp(a);
    ctx.drawImage(sprites[i], x - r, y - r, 2 * r, 2 * r);
  }

  function star(x, y, r, a = 1, i = 0) {
    if (a <= 0.015) return;
    halo(x, y, r * 1.11, a * 0.8, 2);
    halo(x, y, r, a, i);
    halo(x, y, r * 0.43, a, i);
    ctx.globalAlpha = clamp(a);
    ctx.fillStyle = '#faffff';
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const R = k % 2 ? 0.046 : k % 4 ? 0.32 : 0.48,
        A = (k * PI) / 4 + 0.16;
      ctx.lineTo(x + r * R * cos(A), y + r * R * sin(A));
    }
    ctx.closePath();
    ctx.fill();
  }

  function line(x, y, endX, endY, w, color, a) {
    ctx.globalAlpha = clamp(a);
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }

  function dot(x, y, r, a, color) {
    if (a < 0.04) return;
    ctx.fillStyle = color;
    ctx.globalAlpha = clamp(a);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }

  function vapor(x, y, w, h, angle, amount, mirror = 1) {
    if (amount < 0.012) return;
    const d = Math.max(w, h) * scale,
      i = d > 1120 ? 0 : d > 550 ? 1 : d > 292 ? 2 : 3;
    ctx.save();
    ctx.globalAlpha = clamp(amount);
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(mirror, 1);
    ctx.drawImage(levels[i], -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function fiber(fn, a, b, spread, amount, k, steps = 88) {
    const t0 = seeds[k][1] * tau;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = a + ((b - a) * i) / steps;
      const d = spread * (sin(t * 9 + t0) + 0.39 * sin(t * 27 + 2 * t0) + 0.13 * sin(t * 61 + 4 * t0));
      const [x, y] = fn(t, d);
      ctx.lineTo(x, y);
    }
    ctx.lineWidth = k === 0 ? 0.013 : k === 1 ? 0.005 : 0.00064 + 0.0014 * seeds[k][2];
    ctx.strokeStyle = k === 0 ? '#606af9' : k === 1 ? '#b3dcff' : palette[k % 6];
    ctx.globalAlpha = clamp(amount * (k === 0 ? 0.23 : k === 1 ? 0.55 : 0.17 + 0.47 * seeds[k][3]));
    ctx.stroke();
  }

  function ring(t, tx, ty) {
    const strength = envelope(t, 0.995, 1.23, 1.936, 2.455);
    if (strength <= 0) return;
    const progress = 0.02 + 0.53 * fade(t, 1, 1.52) + 0.45 * fade(t, 1.52, 1.97);
    const cx = 0.382 - 0.096 * fade(t, 1.49, 1.95),
      cy = 0.819 - 0.108 * fade(t, 1.45, 1.98);
    const rx = 0.366 + 0.047 * fade(t, 1.38, 1.97),
      ry = 0.179 + 0.112 * fade(t, 1.42, 1.96);
    const drift = fade(t, 1.83, 2.35);
    const arc = (u, j = 0) => {
      const a = 2.28 - u * tau;
      return [
        cx + (rx + j) * cos(a) + 0.016 * sin(3 * a + t * 3) - 0.13 * drift,
        cy + (ry + j) * sin(a) + 0.012 * cos(2 * a + t * 2) - 0.1 * drift,
      ];
    };
    const [ex, ey] = arc(progress);
    for (const u of [0.115, 0.273, 0.391, 0.57, 0.794]) {
      if (progress < u) continue;
      const [x, y] = arc(u);
      const light = strength * (0.56 + 0.32 * cos(17 * u + t * 6));
      halo(x, y, 0.095, light, 0);
      star(x, y, 0.062, light);
    }
    halo(ex, ey, 0.184, 0.73 * strength, 2);
    for (let k = 0; k < 26; k++) {
      const u = ((k + 0.5) * progress) / 26,
        [x, y] = arc(u);
      halo(x, y, 0.098, strength * 0.205, 2);
      halo(x, y, 0.064, strength * (0.14 + 0.65 * pow(u / progress, 5)), k % 4 === 1 ? 1 : 0);
    }
    for (let k = 0; k < 13; k++)
      fiber(arc, max(0, progress - 1), progress, k < 2 ? 0.003 : 0.004 + k * 0.0014, strength, k);
    for (let k = 0; k < 318; k++) {
      const [a, b, c, d, e, i] = seeds[k],
        u = a * progress;
      const r = (b - 0.5) * (0.032 + 0.208 * d ** 3),
        [x, y] = arc(u, r);
      const size = 0.00083 + 0.0027 * c ** 3;
      const shine = 0.66 + 0.34 * cos(e * 42 + t * 8);
      if (k % 43 === 0) star(x, y, 0.021 + c * 0.011, shine * strength);
      else dot(x, y, size, shine * strength, palette[i]);
    }
    for (let j = 0; j < 3; j++) {
      const u = progress - 0.12 * j;
      if (u < 0) break;
      const [x, y] = arc(u);
      star(x, y, [0.098, 0.047, 0.03][j], strength, j % 2);
      for (let k = 2; k < 6; k++) fiber(arc, max(0, u - 0.094), u, k * 0.0015, strength, k, 24);
    }
    // The thread leaves the moving tip, sweeps beyond the reach of the arm, and curls back.
    const attachment = (u, j) => {
      const v = 1 - u;
      return [
        v * v * tx + 2 * v * u * ((tx + ex) * 0.5 + 0.054) + u * u * ex + j * sin(PI * u),
        v * v * ty + 2 * v * u * ((ty + ey) * 0.5 - 0.038) + u * u * ey + j * sin(PI * u),
      ];
    };
    for (let k = 1; k < 6; k++) fiber(attachment, 0, 1, k * 0.0016, strength, k, 28);
  }

  function cloud(t, isReturn) {
    const age = t - (isReturn ? 3.08 : 1.56);
    if (age < 0 || age > (isReturn ? 1.78 : 1.6)) return;
    const rising = fade(age, 0, 0.83),
      dissolve = fade(age, 0.78, isReturn ? 1.69 : 1.53);
    const energy = isReturn ? envelope(age, 0, 0.48, 0.58, 1.42) : envelope(age, 0, 0.48, 0.82, 1.51);
    const veil = energy * (isReturn ? 1 - 0.93 * fade(age, 0.46, 1.06) : 1 - 0.85 * fade(age, 0.94, 1.33));
    const swirl = (u, radial = 0) => {
      const a = u * 3.78 * PI + age * 2.62 + (isReturn ? 0.68 : 0),
        r = 0.274 + 0.089 * sin(5 * u + age) + 0.094 * dissolve + radial;
      return [r * cos(a), 0.024 + u * 1.032 + 0.067 * sin(a) + 0.016 * sin(24 * u + age * 3) + radial];
    };
    const end = clamp((age + 0.012) * 1.12);
    const start = 0.04 * dissolve;
    // Blue penumbra behind the white-hot threads keeps light legible over a white page.
    for (let i = 0; i < 6; i++)
      halo(
        0,
        i * 0.157,
        0.34 + 0.06 * rising,
        veil * fade(end, i * 0.137 - 0.08, i * 0.137 + 0.14) * 0.65,
        2
      );
    for (let k = 0; k < 8; k++) {
      const u = k / 7,
        x = 0.076 * sin(6 * u + age * 2.3),
        y = 0.025 + u * 0.935;
      const visible = fade(end, u - 0.14, u + 0.04) * veil;
      vapor(
        x,
        y,
        0.66 + 0.28 * dissolve,
        0.49 + 0.2 * dissolve,
        age * 0.71 + k * 3.72,
        visible * (0.57 - 0.2 * dissolve),
        k % 2 ? 1 : -1
      );
    }
    for (let k = 0; k < 9; k++) {
      const u = (end * (k + 0.5)) / 9;
      const [x, y] = swirl(u),
        e = veil * (0.76 + 0.24 * sin(u * 11 + age));
      vapor(
        x * 0.72,
        y,
        0.53 + 0.15 * dissolve,
        0.3 + 0.18 * dissolve,
        0.45 * sin(u * 7) + k * PI + age * 0.31,
        e * 0.78,
        k % 2 ? 1 : -1
      );
      halo(x * 0.86, y, 0.12, 0.68 * e, k % 2);
    }
    for (let i = 0; i < 5; i++) {
      const u = (age * 0.6 + i * 0.246) % 1;
      if (u > end) continue;
      const [x, y] = swirl(u);
      star(x, y, 0.041 + (0.026 * i) / 5, energy * (0.7 + 0.29 * sin(23 * age + i)), i % 2);
    }
    for (let k = 0; k < 14; k++) {
      const u0 = clamp(start + seeds[k][3] * end * 0.35),
        u1 = max(u0, end * (0.7 + 0.3 * seeds[k][4]));
      fiber(swirl, u0, u1, 0.004 + 0.004 * k, energy * 0.86, k, 100);
    }
    for (const [a, b, c, d, e, i] of seeds) {
      const u = (a + age * (0.038 + 0.103 * e)) % 1;
      if (u > end) continue;
      let [x, y] = swirl(u, (b - 0.5) * (0.12 + c * 0.25 + dissolve * 0.16));
      x += 0.046 * sin(e * 33 + age);
      y += 0.03 * cos(d * 43 + age * 4);
      const light = energy * (0.48 + 0.52 * sin(32 * e + age * (4 + i)));
      if (e > 0.963) star(x, y, 0.006 + 0.023 * c, light, i % 2);
      else dot(x, y, 0.00084 + 0.00251 * pow(d, 4), light, palette[i]);
    }
    const f = veil * envelope(age, 0, 0.2, 1.11, 1.67);
    vapor(0, 0.028, 0.99, 0.176, 0, f * 0.97);
    for (let k = 0; k < 4; k++) {
      const x = 0.187 * cos(age * 5 + k * 2);
      halo(x, 0.014, 0.111, f, k % 2);
      line(x - 0.184, 0.01, x + 0.17, 0.01, 0.0027, '#c0dbff', 0.42 * f);
    }
  }

  function wand(t, s, x, y) {
    const dx = 0.163 * cos(s.angle),
      dy = 0.163 * sin(s.angle);
    const X = x + dx * s.length,
      Y = y + dy * s.length;
    const flare = envelope(t, 0.235, 0.56, 1.945, 2.41) + envelope(t, 3.57, 3.935, 4.49, 5.15);
    const gather = envelope(t, 0.235, 0.46, 0.699, 0.98),
      scatter = envelope(t, 4.36, 4.72, 4.92, 5.25);
    if (flare > 0.001) {
      if (s.length > 0.015) {
        const f = flare * s.length;
        const fromX = x - 0.025 * dx,
          fromY = y - 0.025 * dy;
        line(fromX, fromY, X, Y, 0.015, '#6168be', 0.38 * f);
        line(fromX, fromY, X, Y, 0.0068, '#b0b8ef', f);
        line(x, y, X, Y, 0.0036, '#faffff', f);
        for (let i of [0.07, 0.113, 0.91])
          dot(x + dx * s.length * i, y + dy * s.length * i, 0.0045, f, '#ffe1a8');
      }
      if (s.length > 0.72 && t < 2.3) {
        ctx.save();
        ctx.translate(X, Y);
        ctx.rotate(t * 2.2);
        ctx.strokeStyle = '#fff1cd';
        ctx.globalAlpha = 0.74 * flare;
        ctx.lineWidth = 0.0022;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 0.034, 0.18, 1.28);
          ctx.stroke();
          star(0.034, 0, 0.011, flare, 1);
          ctx.rotate(PI / 2);
        }
        ctx.restore();
      }
      const glow = (0.072 + 0.008 * sin(t * 25)) * (1 - 0.52 * fade(t, 3.95, 4.32));
      star(X, Y, glow, flare);
      halo(x, y, 0.129, 0.8 * (gather + scatter), 2);
      halo(x, y, 0.125, gather + scatter, 0);
      for (let j = 0; j < 174; j++) {
        const [a, b, c, d, e, i] = seeds[j];
        let u, v;
        const radius = pow(b, 1.63) * (0.11 + 0.052 * d),
          angle = t * 2.8 + a * tau;
        if (t < 4.37) {
          const along = j % 3 === 0 ? c : 1;
          u = x + along * (X - x) + cos(angle) * radius;
          v = y + along * (Y - y) + sin(angle) * radius;
        } else {
          const time = fade(t, 4.37 + 0.28 * c, 5.27);
          u = x + (dx * a - 0.128 * time) + cos(angle) * radius * (0.22 + time * 0.87);
          v = y + dy * a + 0.124 * time + sin(angle) * radius * (0.25 + time);
        }
        const z = flare * (0.68 + 0.32 * sin(e * 22 + t * 12));
        if (j % 33 === 1) star(u, v, 0.009 + 0.013 * d, z, i % 2);
        else dot(u, v, 0.00083 + 0.0028 * d ** 3, z, palette[i]);
      }
    }
    if (t > 1 && t < 2.47) ring(t, X, Y);
  }
  function draw(t, state, { x, y, H, grip, direction }) {
    const W = Math.ceil(2.32 * H),
      Hc = Math.ceil(1.45 * H),
      L = Math.floor(x - W / 2),
      top = Math.floor(y - 1.265 * H);
    const dpr = min(coarse ? 3 : 3.5, max(2, devicePixelRatio || 1), 3840 / W, 2160 / Hc);
    if (layer.width !== Math.round(W * dpr) || layer.height !== Math.round(Hc * dpr)) {
      layer.width = Math.round(W * dpr);
      layer.height = Math.round(Hc * dpr);
      layer.style.width = W + 'px';
      layer.style.height = Hc + 'px';
    }
    layer.style.left = L + 'px';
    layer.style.top = top + 'px';
    scale = dpr * H;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, layer.width, layer.height);
    ctx.setTransform(direction * scale, 0, 0, -scale, (x - L) * dpr, (y - top) * dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'source-over';
    if (!state.salute) {
      if (t < 3.16) cloud(t, false);
      else cloud(t, true);
    }
    wand(t, state, ((grip[0] - x) * direction) / H, (y - grip[1]) / H);
    const bookGlow = envelope(t, 0.03, 0.145, 0.215, 0.438) + envelope(t, 5.008, 5.197, 5.29, 5.52);
    if (bookGlow > 0) {
      halo(0.045 * direction, 0.675, 0.152, 0.81 * bookGlow, 1);
      for (let i = 0; i < 65; i++) {
        const [a, b, c, d] = seeds[i];
        star(
          (0.05 + (a - 0.5) * 0.2) * direction,
          0.58 + b * 0.21 + 0.026 * sin(t * 9 + d),
          0.011 * c,
          bookGlow
        );
      }
    }
    ctx.globalAlpha = 1;
  }
  draw.layer = layer;
  return draw;
}
