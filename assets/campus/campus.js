import {remember as saveScene,recall as readScene} from '../preferences.js?v=777';
import { continuous } from './loop.js?v=777';
const { framing, illumination } = (() => {
  function framing(w, h, dark, season) {
    if (season === 'summer') {
      const aw = Math.max(w, h * 2.4),
        ah = aw / 2.4;

      const fraction = w / aw;
      const edge = dark ? 0.902 : 0.826;
      const anchor = Math.min(
        0.91,
        Math.max(
          dark ? 0.59 : 0.34,
          (edge - (dark ? 0.951 : 0.928) * fraction) / Math.max(0.001, 1 - fraction)
        )
      );
      const px = w / h < 1.28 ? 0.335 : anchor,
        py = 0.88;
      return { aw, ah, px, py, x: (w - aw) * px, y: (h - ah) * py };
    }
    const aw = Math.max(w, h * 2.4),
      ah = aw / 2.4,
      px = w / h < 1.16 ? (dark ? 0.8 : 0.085) : w / h < 1.66 ? (dark ? 0.646 : 0.085) : 0.48,
      py = dark ? 0.22 : 0.044;
    return {
      aw,
      ah,
      px,
      py,
      x: (w - aw) * px,
      y: (h - ah) * py,
    };
  }

  function bloom(c, x, y, r, center, edge) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, center);
    light.addColorStop(0.38, edge);
    light.addColorStop(1, 'rgba(255,226,162,0)');
    c.fillStyle = light;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function illumination(c, w, h, clock, night, season) {
    if (season === 'summer') return;
    const { aw, ah, x, y } = framing(w, h, night);
    c.save();
    c.globalCompositeOperation = 'screen';
    if (!night) {
      const sx = x + aw * 0.11,
        sy = y + ah * 0.052;
      c.translate(sx, sy);
      c.globalAlpha = 0.62 + 0.13 * Math.sin(clock);
      bloom(c, 0, 0, ah * 0.155, '#fffcef', '#ffe4a16a');

      const glint = c.createLinearGradient(0, 0, ah * 0.79, 0);
      glint.addColorStop(0, '#fffff4');
      glint.addColorStop(0.38, '#ffedb9bd');
      glint.addColorStop(1, '#ffdf8f00');
      c.fillStyle = glint;
      for (let i = 0; i < 11; i++) {
        const p = clock + i * 2.398,
          reach = ah * (0.46 + 0.24 * Math.sin(i * 4.1));
        const half = 0.009 + 0.017 * (1 + Math.sin(p * 2)) * 0.5;
        c.save();
        c.rotate(0.16 + 0.123 * i + 0.024 * Math.sin(clock) + 0.008 * Math.cos(p * 2));
        c.globalAlpha = 0.092 + 0.088 * (0.5 + 0.5 * Math.sin(p * 2)) + 0.064 * Math.sin(p) ** 2;
        for (const width of [0.4, 1, 1.65]) {
          const extent = reach * half * width;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(reach, -extent);
          c.lineTo(reach, extent);
          c.closePath();
          c.fill();
          c.globalAlpha *= 0.48;
        }
        c.restore();
      }
    } else {
      for (const [i, [u, v, r]] of [
        [0.839, 0.689, 0.066],
        [0.781, 0.743, 0.042],
        [0.678, 0.753, 0.029],
        [0.198, 0.744, 0.031],
        [0.23, 0.739, 0.028],
        [0.088, 0.572, 0.045],
      ].entries()) {
        c.globalAlpha = 0.25 + 0.06 * Math.sin(clock * 2 + i * 1.6) + 0.04 * Math.cos(clock * 3 + i);
        bloom(c, x + u * aw, y + v * ah, ah * r, '#fff2b8', '#ffb6578a');
      }
      for (let i = 0; i < 46; i++) {
        const cx = x + (0.31 + 0.465 * ((i * 0.618034) % 1)) * aw,
          cy = y + (0.055 + 0.445 * ((i * 0.3891) % 1)) * ah;
        const shine = (0.5 + 0.5 * Math.sin(clock * (1 + (i % 3)) + i * 1.23)) ** 4;
        const s = 0.7 + shine * (i % 4 ? 1.3 : 2.9);
        c.globalAlpha = 0.16 + 0.76 * shine;
        c.fillStyle = '#fff9df';
        c.beginPath();
        c.moveTo(cx, cy - s);
        c.lineTo(cx + 0.38, cy - 0.38);
        c.lineTo(cx + s, cy);
        c.lineTo(cx + 0.38, cy + 0.38);
        c.lineTo(cx, cy + s);
        c.lineTo(cx - 0.38, cy + 0.38);
        c.lineTo(cx - s, cy);
        c.lineTo(cx - 0.38, cy - 0.38);
        c.fill();
      }
      if (season === 'summer' || season === 'spring') {
        for (let i = 0; i < 21; i++) {
          const p = i * 2.45 + clock;
          c.globalAlpha = 0.5 * (0.5 + 0.5 * Math.sin(p * 2.0)) ** 2;
          bloom(
            c,
            x + aw * (0.02 + 0.95 * ((i * 0.618) % 1) + 0.026 * Math.sin(p)),
            y + ah * (0.83 + 0.08 * Math.cos(p * 2 + i)),
            6,
            '#fff9a2',
            '#f7d5578a'
          );
        }
      }
    }
    c.restore();
  }
  return { framing, illumination };
})();

const { coast } = (() => {
  const { sin, cos, PI, min, max } = Math;
  const fraction = (n) => n - Math.floor(n);
  const sample = (i) => fraction(sin(i * 73.135) * 43568.42);

  function light(c, x, y, r, rgb, alpha) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')');
    gradient.addColorStop(0.28, 'rgba(' + rgb + ',' + alpha * 0.43 + ')');
    gradient.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = gradient;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  const points = [
    [359, 69],
    [560, 75],
    [678, 29],
    [921, 75],
    [999, 110],
    [1138, 109],
    [1179, 149],
    [1213, 44],
    [1295, 25],
    [1298, 189],
    [1465, 25],
    [1480, 99],
    [1611, 283],
    [1627, 68],
    [1820, 210],
    [1878, 24],
  ];
  for (let i = 0; i < 325; i++) {
    const x = 70 + 1858 * sample(i + 16),
      y = 6 + 396 * sample(i + 999);
    const ceiling = x < 440 ? 108 : x < 815 ? 34 : x < 982 ? 157 : x < 1100 ? 249 : x < 1450 ? 340 : 379;
    if (y < ceiling && Math.hypot(x - 1750, y - 92) > 83 && Math.abs(x - 481) > 38) points.push([x, y]);
  }

  function sky(c, t, night, sunlight) {
    c.save();
    c.globalCompositeOperation = 'screen';
    if (night) {
      const pulse = 0.5 + 0.5 * sin(0.41 * t);
      light(c, 1750, 92, 104 + 44 * pulse, '216,228,255', 0.075 + 0.135 * pulse);
      light(c, 1750, 92, 58 + 8 * pulse, '255,241,202', 0.05 + 0.06 * pulse);
      for (const [i, [x, y]] of points.entries()) {
        const p = 0.5 + 0.32 * sin(t * (1.05 + sample(i + 2) * 1.51) + i * 1.732) + 0.18 * cos(3.35 * t + i);
        if (p < 0.23) continue;
        const large = i < 16,
          r = large ? 1.7 : 0.44 + 0.57 * sample(i);
        if (large || p > 0.84) light(c, x, y, r * (large ? 10 : 5), '164,208,255', p * p * 0.67);
        c.fillStyle = 'rgba(234,245,255,' + p * p * 0.94 + ')';
        c.beginPath();
        c.arc(x, y, r * (0.55 + 0.71 * p), 0, PI * 2);
        c.fill();
      }
      for (const [i, [x, y]] of [
        [77, 418],
        [255, 441],
        [391, 457],
        [505, 461],
        [741, 477],
        [957, 491],
        [1764, 666],
      ].entries()) {
        light(c, x, y, 25, '255,181,75', 0.2 + 0.05 * sin(t * 2.1 + i * 3.9) + 0.04 * sin(t * 3 + i));
      }
    } else {
      light(c, 1605, 161, 196 + sin(t * 0.65) * 23, '255,226,155', 0.12 + 0.27 * sunlight);
      c.translate(1605, 161);
      const beam = c.createLinearGradient(0, 0, 447, 0);
      beam.addColorStop(0, '#fffbe9');
      beam.addColorStop(1, '#ffe4a200');
      c.fillStyle = beam;
      for (let i = 0; i < 9; i++) {
        c.save();
        c.rotate(0.61 + i * 0.244 + 0.019 * sin(t * 0.36 + i));
        c.globalAlpha = (0.035 + 0.039 * (1 + cos(i * 1.9 + t * 0.71))) * (0.6 + 0.8 * sunlight);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(450, -19);
        c.lineTo(450, 17);
        c.fill();
        c.restore();
      }
    }
    c.restore();
  }

  const tips = [
    [80, 120, 53, 20],
    [70, 107, 47, -12],
    [158, 56, 48, 20],
    [208, 57, 42, 37],
    [211, 42, 52, -15],
    [269, 44, 58, 19],
    [289, 40, 48, -18],
    [108, 32, 31, -22],
    [56, 38, 35, -25],
    [83, 120, 45, 8],
    [497, 280, 44, 10],
    [459, 286, -28, 9],
    [1024, 276, 36, 8],
    [1034, 288, 36, 3],
  ];
  function pines(c, t, night, power) {
    c.save();
    c.lineCap = 'round';
    for (const [i, [ox, oy, dx, dy]] of tips.entries()) {
      const phase = t * 0.93 - ox * 0.005;
      const angle = power * (0.049 * sin(phase) + 0.024 * sin(phase * 2.63 + i * 0.73));
      c.save();
      c.translate(ox, oy);
      c.rotate(angle);
      const near = i < 10;
      c.strokeStyle = near ? (night ? '#935127cc' : '#55401daa') : night ? '#131a17b3' : '#43471bc7';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(dx * 0.61, dy * 0.33, dx, dy);
      c.stroke();
      for (let j = 1; j <= 35; j++) {
        const s = 0.18 + j * 0.023;
        const x = dx * s + sample(i * 80 + j) * 7 - 3.5;
        const y = dy * s + 11 * (sample(j + 98 * i) - 0.5) + s * power * 1.3 * sin(t * 2.28 + j * 0.25);
        c.fillStyle = near
          ? night
            ? j % 3
              ? '#a36121cd'
              : '#e7a13bbf'
            : j % 3
              ? '#5d7715de'
              : '#eed542ca'
          : night
            ? j % 5
              ? '#101d1aaf'
              : '#55452986'
            : j % 4
              ? '#485b15ac'
              : '#c5bb45b2';
        c.beginPath();
        c.ellipse(x, y, near ? 2.7 : 3.7, near ? 0.94 : 1.63, sin(j + t * 0.61), 0, 2 * PI);
        c.fill();
      }
      c.restore();
    }
    c.restore();
  }

  function gull(c, x, y, t, scale, night) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.rotate(0.11 * sin(0.77 * t));
    const beat = sin(t * 4.5) * (0.35 + 0.65 * max(0, sin(t * 0.82)));
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const joint = -(4.8 + 3 * beat),
        tip = -3 - 8 * beat + 0.8 * sin(4.5 * t - 1);
      c.fillStyle = night ? '#abbdd3' : '#f9f7e9';
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(6, joint - 1, 10, joint);
      c.quadraticCurveTo(14, joint, 21, tip);
      c.quadraticCurveTo(14, joint + 3, 10, joint + 2);
      c.quadraticCurveTo(6, joint + 3, 0, 2);
      c.fill();
      c.strokeStyle = '#394655';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(14, joint + 1);
      c.lineTo(21, tip);
      c.stroke();
      c.restore();
    }
    c.fillStyle = night ? '#9ab0c3' : '#e5ebed';
    c.beginPath();
    c.ellipse(-1, 1, 4, 1.55, 0.18, 0, PI * 2);
    c.fill();
    c.restore();
  }

  function dolphin(c, age, ox, level, size, night) {
    if (age < 0 || age > 3.3) return;
    const p = (age - 0.27) / 1.42;
    const x = ox + 214 * p * size;
    const y = level - 4 * 60 * size * p * (1 - p);
    c.save();
    c.translate(x, level);

    c.beginPath();
    c.rect(-135, -162, 270, 162);
    c.clip();
    c.translate(0, y - level);
    c.rotate(Math.atan2(240 * (2 * p - 1), 214));
    c.scale(size, size);
    const tail = 10 * sin(p * 6 + 0.7) + 6;
    const skin = c.createLinearGradient(0, -11, 0, 10);
    skin.addColorStop(0, night ? '#8bafbf' : '#e0eef2');
    skin.addColorStop(0.19, '#213d50');
    skin.addColorStop(0.67, night ? '#355369' : '#547a8e');
    skin.addColorStop(1, night ? '#98b6bc' : '#d7e6e4');
    c.fillStyle = skin;
    c.beginPath();
    c.moveTo(-36, tail);
    c.bezierCurveTo(-21, tail * 0.2 - 3, -19, -6, -8, -9);
    c.quadraticCurveTo(-8, -15, -15, -19);
    c.quadraticCurveTo(-4, -20, 2, -10);
    c.bezierCurveTo(16, -12, 25, -7, 28, 0);
    c.lineTo(36, 3);
    c.quadraticCurveTo(37, 6, 27, 5);
    c.bezierCurveTo(12, 10, 1, 8, -9, 6);
    c.quadraticCurveTo(-21, 5, -36, tail + 3);
    c.closePath();
    c.fill();
    c.fillStyle = night ? '#18364a' : '#305267';
    c.beginPath();
    c.moveTo(-35, tail);
    c.quadraticCurveTo(-44, tail - 4, -50, tail);
    c.lineTo(-38, tail + 3);
    c.lineTo(-34, tail + 10);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(10, 3);
    c.quadraticCurveTo(5, 12, -8, 14);
    c.lineTo(1, 4);
    c.fill();
    c.fillStyle = '#121d25';
    c.beginPath();
    c.arc(21, -0.7, 1.05, 0, PI * 2);
    c.fill();
    c.restore();
    for (const start of [0, 1]) {
      const q = (age - 0.23 - start * 1.44) / 1.38;
      if (q < 0 || q > 1) continue;
      const origin = ox + start * 214 * size;
      c.save();
      c.translate(origin, level);
      c.scale(size, size);
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = 0.74 * (1 - q);
      c.strokeStyle = '#bbecfa';
      c.lineWidth = 1.8;
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.ellipse(q * 6, j * 2, 9 + q * 48 + j * 3, 1 + q * 6, 0, 0, PI * 2);
        c.stroke();
      }
      c.fillStyle = '#defbff';
      for (let j = 0; j < 49; j++) {
        const dx = (sample(j + 48) - 0.46) * 110 * q,
          dy = q * (115 * q - 100 * sample(j));
        if (dy > 0) continue;
        c.beginPath();
        c.arc(dx, dy, sample(j + 80) * 1.65 + 0.32, 0, 2 * PI);
        c.fill();
      }
      c.restore();
    }
  }

  function ripples(c, t, night, movie, sunlight) {
    c.save();
    c.globalCompositeOperation = 'screen';
    for (let i = 0; i < (movie ? 130 : 870); i++) {
      const q = fraction(t * (0.31 + 0.29 * sample(i + 88)) + sample(i + 1));
      const depth = sample(i + 90);
      const x = 80 + 1430 * sample(i + 20) + q * 22;
      const y = 552 + depth * (176 - 47 * ((x - 740) / 730) ** 2) + q * 11;
      const lamp = night && (x < 940 || Math.abs(x - 1228) < 36);
      const sun = !night && Math.abs(x - (1562 - 0.73 * (y - 495))) < 92;
      c.globalAlpha = (sun ? 0.86 : lamp ? 0.53 : 0.33) * sin(PI * q) ** 3;
      c.strokeStyle = sun ? '#fffbd7' : lamp ? '#ffd18c' : '#a6defa';
      c.lineWidth = 0.65 + depth * 0.95;
      const len = 3 + depth * 15;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 0.45 * len, y + 3 * sin(t * 3 + i), x + len, y + 0.51);
      c.stroke();
    }
    if (!night) {
      for (let i = 0; i < 215; i++) {
        const depth = sample(i + 770);
        const q = fraction(t * (0.52 + 0.83 * sample(i + 730)) + sample(i + 521));
        const y = 510 + 188 * depth + q * 7;
        const x =
          1562 - 0.73 * (y - 495) + (sample(i + 34) + sample(i + 71) - 1) * (97 + depth * 62) + q * 13;
        if (x > 1590) continue;
        const intensity = sin(q * PI) ** 5 * (0.27 + 0.73 * sunlight);
        c.globalAlpha = intensity;
        c.fillStyle = '#fffbd3';
        c.beginPath();
        c.ellipse(x, y, 1.5 + depth * 4, 0.6 + depth * 0.82, -0.06, 0, PI * 2);
        c.fill();
        if (i % 6 === 0 && intensity > 0.36) light(c, x, y, 10 + depth * 5, '255,238,155', intensity);
      }
    }
    c.restore();
  }

  function coast(c, frame, t, night, weather, movie) {
    c.save();
    c.translate(frame.x, frame.y);
    c.scale(frame.aw / 1942, frame.ah / 809);
    const sunlight = 0.5 + 0.34 * sin(t * 0.81) + 0.16 * cos(t * 1.7);
    sky(c, t, night, sunlight);
    pines(c, t, night, weather === 'breeze' ? 1.6 : 1);
    if (movie !== 'live') ripples(c, t, night, movie, sunlight);
    const pass = t % 33;
    for (let i = 0; i < 3; i++) {
      const p = (pass - i * 1.24) / 18;
      if (p < 0 || p > 1) continue;
      gull(
        c,
        2000 - 2070 * p,
        221 + 47 * sin(4.5 * p + i * 0.45) + i * 23 + 9 * cos(t * 0.87 + i),
        t - i * 1.3,
        1 - i * 0.17,
        night
      );
    }
    const clock = t % 26;
    dolphin(c, clock - 5.6, 561, 657, 0.94, night);
    dolphin(c, clock - 6.34, 492, 632, 0.7, night);
    dolphin(c, clock - 16.1, 1051, 629, 0.82, night);
    c.restore();
  }
  return { coast };
})();

const { sequence } = (() => {
  const conditions = {
    spring: ['sun', 'breeze', 'blossom', 'rain'],
    summer: ['sun', 'breeze', 'rain'],
    fall: ['sun', 'breeze', 'rain'],
    winter: ['sun', 'breeze', 'rain', 'snow', 'snow', 'snow', 'snow'],
  };
  const scenes = Object.keys(conditions).flatMap((season) =>
    ['day', 'night'].map((time) => ({ season, time }))
  );

  function bag(pool, random) {
    let left = [];
    let previous;
    return (prefer = () => true) => {
      if (!left.length) left = [...pool];
      const candidates = left.filter(prefer);
      const valid = candidates.length ? candidates : left;
      const different = valid.filter((x) => x !== previous);
      const eligible = different.length && left.length === pool.length ? different : valid;
      const selected = eligible[Math.floor(random() * eligible.length)];
      left.splice(left.indexOf(selected), 1);
      previous = selected;
      return selected;
    };
  }

  function sequence(hour = new Date().getHours(), random = Math.random) {
    const first = hour >= 6 && hour < 18 ? 'day' : 'night';
    const weather = new Map(Object.entries(conditions).map(([s, items]) => [s, bag(items, random)]));
    const decks = new Map();
    let scene,
      key,
      mode,
      sky,
      age = 0,
      weatherAge = 0;

    function forecast(m) {
      mode = m;
      sky = m === 'season' ? weather.get(scene.season)() : m;
      weatherAge = 17 + random() * 8;
    }

    function next(s, l, m) {
      key = s + '/' + l;
      if (!decks.has(key)) {
        const allowed = scenes.filter(
          (x) => (s === 'auto' || s === x.season) && (l === 'auto' || l === x.time)
        );
        decks.set(key, bag(allowed, random));
      }
      scene = decks.get(key)((x) => (!scene ? x.time === first : x !== scene));
      age = 39 + random() * 13;
      forecast(m);
    }

    function read(s = 'auto', l = 'auto', m = 'season') {
      if (key !== s + '/' + l) next(s, l, m);
      else if (mode !== m) forecast(m);
      return { ...scene, weather: sky };
    }
    return {
      read,
      restart(s = 'auto', l = 'auto', m = 'season') {
        next(s, l, m);
      },
      advance(dt, s = 'auto', l = 'auto', m = 'season') {
        read(s, l, m);
        const cycling = s === 'auto' || l === 'auto';
        age -= dt;
        weatherAge -= dt;
        if (cycling && age <= 0) next(s, l, m);
        else if (m === 'season' && weatherAge <= 0 && (!cycling || age > 8)) forecast(m);
        return { ...scene, weather: sky };
      },
    };
  }
  return { sequence };
})();

const { addPanels } = (() => {
  const icons = {
    portrait: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1c0-4 3-6 7-6s7 2 7 6v1"/>',
    profile: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    hide: `<g stroke-linejoin="round" stroke-linecap="round">
      <path d="M2 29Q17 27 34 32Q48 27 66 29L65 35Q48 33 38 37Q34 41 30 37Q18 33 3 35Z" fill="#65233b" stroke="#e7b369" stroke-width="1.5"/>
      <path d="M5 21Q21 18 34 29Q47 18 63 21L64 31Q47 29 34 35Q21 29 4 31Z" fill="#ffe8b8" stroke="#ad742d" stroke-width="1.2"/>
      <path d="M5 25Q20 22 34 32Q47 22 63 25M5 28Q20 25 34 33Q48 25 63 28" fill="none" stroke="#cb934a" stroke-width=".9"/>
      <path d="M7 17Q25 16 34 30Q45 16 61 17L63 24Q46 23 34 33Q20 23 5 24Z" fill="#fffbeb" stroke="#ce9347" stroke-width="1.2"/>
      <g fill="#fff9d9" stroke="#dca350" stroke-width="1.1">
        <path class="folio-leaf" d="M34 31Q43 17 61 17L61 21Q45 21 34 32Z"/>
        <path class="folio-leaf" d="M34 31Q43 13 58 14L60 18Q44 18 34 32Z"/>
        <path class="folio-leaf" d="M34 31Q42 15 60 15L61 19Q45 19 34 32Z"/>
      </g>
      <path d="M34 33l4 8-3-1-2 3-2-10" fill="#bc5260" stroke="#e8b776" stroke-width=".8"/>
      <path class="folio-dust" d="M19 5l1.3 4.4L25 11l-4.7 1.4L19 17l-1.3-4.6L13 11l4.7-1.6ZM47 1l1.2 3.7L52 6l-3.8 1L47 11l-1-4-4-1 4-1.3Z" fill="#ffe393" stroke="#fff8d0" stroke-width=".7"/>
    </g>`,
  };

  function button(name, icon, cls) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = cls;
    el.setAttribute('aria-label', name);
    el.innerHTML =
    (icon === 'hide' ? '<svg viewBox="0 0 68 44" aria-hidden="true">' :
    '<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="1.8" aria-hidden="true">') +
    icons[icon] +
    '</svg>';
    return el;
  }

  function addPanels(hero, hidden) {
    const bar = document.querySelector('header.top .wrap');
    if (!bar) return () => {};
    const events = new AbortController();
    const listen = (node, type, fn) =>
      node.addEventListener(type, fn, {
        signal: events.signal,
      });
    const cancel = (e) => e.preventDefault();
    for (const type of ['selectstart', 'dragstart', 'copy', 'cut', 'paste']) listen(hero, type, cancel);
    listen(hero, 'contextmenu', (e) => {
      if (!e.target.closest('a,button')) e.preventDefault();
    });
    const portrait = hero.querySelector('.hero-portrait img');
    if (portrait) portrait.draggable = false;

    let inProfile = null;
    listen(document, 'pointerdown', (e) => {
      inProfile = hero.contains(e.target);
    });
    listen(document, 'focusin', (e) => {
      inProfile = hero.contains(e.target);
    });
    listen(window, 'scroll', () => {
      inProfile = false;
    });
    for (const type of ['copy', 'cut', 'paste']) {
      listen(document, type, (e) => {
        if (inProfile && (e.target === document.body || e.target === document.documentElement))
          e.preventDefault();
      });
    }
    listen(document, 'keydown', (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      if (!/^[acvx]$/i.test(e.key)) return;
      const focused = hero.contains(e.target) || e.target.closest?.('.scholar-character');
      const neutral = e.target === document.body || e.target === document.documentElement;
      const onArrival = inProfile === null && window.scrollY === 0 && e.key.toLowerCase() === 'a';
      if (focused || (neutral && (inProfile || onArrival))) e.preventDefault();
    });
    const dock = document.createElement('div');
    dock.className = 'campus-restore';
    dock.setAttribute('role', 'group');
    dock.setAttribute('aria-label', 'Restore homepage content');
    bar.append(dock);
    const update = () => {
      dock.hidden = !hidden.size;
      hero.toggleAttribute('data-scenery-only', hidden.size === 2);
    };
    let active = null;

    function clear() {
      active?.classList.remove('touch-reveal');
      active = null;
    }
    const outside = (e) => {
      if (active && !active.contains(e.target)) clear();
    };
    document.addEventListener('pointerdown', outside, true);
    for (const [kind, selector, title] of [
      ['portrait', '.hero-portrait', 'photo'],
      ['profile', '.hero-copy', 'profile'],
    ]) {
      const target = hero.querySelector(selector);
      if (!target) continue;
      target.id = 'campus-' + kind;
      const hide = button('Hide ' + title, 'hide', 'campus-minimize');
      const show = button('Show ' + title, kind, 'campus-show');
      for (const el of [hide, show]) el.setAttribute('aria-controls', target.id);
      target.prepend(hide);
      dock.append(show);

      function set(value, focus) {
        if (value) hidden.add(kind);
        else hidden.delete(kind);
        target.inert = value;
        target.classList.toggle('campus-folded', value);
        if (value) target.setAttribute('aria-hidden', 'true');
        else target.removeAttribute('aria-hidden');
        show.hidden = !value;
        update();
        if (focus)
          (value ? show : hide).focus({
            preventScroll: true,
          });
      }
      target.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch' || e.target.closest('a,button')) return;
        clear();
        active = target;
        target.classList.add('touch-reveal');
      });
      hide.addEventListener('click', (e) => {
        clear();
        set(true, e.detail === 0);
      });
      show.addEventListener('click', (e) => set(false, e.detail === 0));
      set(hidden.has(kind), false);
    }
    update();
    return () => {
      events.abort();
      document.removeEventListener('pointerdown', outside, true);
      dock.remove();
    };
  }
  return { addPanels };
})();

const { paintAir } = (() => {
  const { PI, sin, cos, min, max } = Math,
    TAU = PI * 2;
  let seed = 92371;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const motes = Array.from(
    {
      length: 240,
    },
    () => [random(), random(), random(), random(), random()]
  );
  const green = ['#748b4f', '#8c9a4b', '#9caa57', '#c6ae52', '#819d70'];
  const amber = ['#bc5222', '#d29127', '#b73e19', '#f4b753', '#e98729'];
  const cool = ['#47797c', '#54748d', '#8ba783', '#759496', '#4a6b62'];
  let leaves = green;
  const frac = (x) => x - Math.floor(x);
  const smooth = (x) => {
    x = min(1, max(0, x));
    return x * x * (3 - 2 * x);
  };

  function leaf(ctx, x, y, len, a, color, turn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.scale(len, len * (0.32 + 0.65 * Math.abs(turn)));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(0.14, -0.24, 0.68, -0.35, 1, 0);
    ctx.bezierCurveTo(0.64, 0.29, 0.25, 0.32, 0, 0);
    ctx.fill();
    ctx.lineWidth = 0.026;
    ctx.strokeStyle = '#ffefbd';
    ctx.beginPath();
    ctx.moveTo(0.05, 0);
    ctx.lineTo(0.82, -0.02);
    ctx.stroke();
    ctx.restore();
  }

  function sprig(ctx, x, y, angle, l, phase, wind, winter, depth) {
    let px = x,
      py = y;
    for (let i = 0; i < 6; i++) {
      const s = i / 5,
        curl = 0.48 * s + 0.132 * wind * sin(phase - 1.41 * s + depth) * (0.14 + s);
      const a = angle + curl,
        dx = (l / 6) * cos(a),
        dy = (l / 6) * sin(a);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dx, py + dy);
      ctx.lineCap = 'round';
      ctx.lineWidth = max(0.55, (1 - s * 0.74) * l * 0.021);
      ctx.strokeStyle = winter ? '#a68a69' : '#797643';
      ctx.stroke();
      px += dx;
      py += dy;
      const sign = i % 2 ? 1 : -1;
      if (depth > 0 && (i === 1 || i === 3 || i === 4)) {
        sprig(
          ctx,
          px,
          py,
          a + sign * (0.55 + s * 0.13),
          l * 0.465,
          phase + i * 0.72,
          wind,
          winter,
          depth - 1
        );
      }
      if (!winter && depth === 0) {
        const twist = phase * 3 + i * 0.63;
        leaf(
          ctx,
          px,
          py,
          l * (0.31 - 0.06 * s),
          a + sign * 1.06 + wind * 0.24 * sin(twist),
          leaves[i % 5],
          cos(twist)
        );
      } else if (winter && depth === 0 && i % 3 === 0) {
        ctx.fillStyle = '#fffefa';
        ctx.beginPath();
        ctx.ellipse(px, py - 1, l * 0.055, l * 0.032, a, 0, TAU);
        ctx.fill();
      }
    }
  }

  function paintAir(ctx, w, h, seconds, mode, detail = 1, season = 'spring', dark = false) {
    leaves = season === 'fall' ? amber : dark ? cool : green;
    const wind = mode === 'breeze' ? 1.35 : mode === 'blossom' ? 0.84 : 0.42;
    const winter = mode === 'snow',
      rain = mode === 'rain',
      petals = mode === 'blossom';
    const clock = (seconds * TAU) / 12,
      unit = min(h, w * 0.68);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    illumination(ctx, w, h, clock, dark, season);
    ctx.globalAlpha = mode === 'breeze' ? 0.61 : 0.33;
    for (const side of season === 'summer' ? [] : [1, -1]) {
      ctx.save();
      ctx.translate(side === 1 ? 0 : w, 0);
      ctx.scale(side, 1);
      sprig(
        ctx,
        -unit * 0.027,
        unit * 0.017,
        side === 1 ? 0.104 : 0.27,
        unit * (side === 1 ? 0.325 : 0.237),
        clock * 2 + side * 0.91,
        wind,
        season === 'winter',
        2
      );
      ctx.restore();
    }
    const n =
      season === 'summer' && !rain && !winter && !petals
        ? 0
        : rain
          ? 202
          : winter
            ? 148
            : petals
              ? 45
              : mode === 'breeze'
                ? 38
                : 32;
    for (let i = 0; i < n; i++) {
      const [a, b, c, d, e] = motes[i],
        p = clock + TAU * a,
        layer = 0.38 + c * 0.62;
      const fall = rain ? 7 + Math.floor(c * 6) : winter ? 1 + Math.floor(2 * c) : 1;
      const q = frac(b + (seconds * fall) / 12);
      const float = sin(p * 2 + b * TAU) * 0.022 * wind;
      const dx = rain ? -0.052 : winter ? 0.06 : mode === 'breeze' ? 0.29 : 0.095;
      let x = w * frac(a + dx * q + float + 0.018 * cos(clock * 3 + d * TAU)),
        y = h * (q * 1.1 - 0.05);
      const edge = detail > 1 ? 1 : 0.4 + 0.6 * smooth((Math.abs(x / w - 0.5) - 0.28) / 0.16);
      ctx.globalAlpha = edge * min(1, 7 * q, 7 * (1 - q)) * (0.45 + 0.55 * layer);
      if (rain) {
        const len = unit * 0.034 * layer * detail;
        ctx.strokeStyle = i % 3 ? '#fffffb' : '#799fb1';
        ctx.lineWidth = (0.68 + 0.92 * c) * detail;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - len * 0.18, y + len);
        ctx.stroke();
      } else if (winter) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y, (1.03 + unit * 0.0042 * layer) * layer * detail, 0, TAU);
        ctx.fill();
        if (c > 0.78) {
          ctx.strokeStyle = '#cee3f7';
          ctx.lineWidth = 0.64;
          ctx.stroke();
        }
      } else if (petals || (mode === 'breeze' && season !== 'summer')) {
        leaf(
          ctx,
          x,
          y,
          unit * (0.014 + 0.016 * c) * detail,
          p * 3 + 2 * b + sin(p * 2),
          petals ? (i % 3 ? '#ed9fa9' : '#fff0eb') : leaves[i % 5],
          cos(p * 4 + d)
        );
      } else {
        y = h * (0.22 + 0.72 * b + 0.044 * cos(clock * 2 + e * TAU));
        ctx.globalAlpha = edge * (dark ? 0.45 : 0.85) * (0.48 + 0.41 * sin(p * 2 + d * TAU));
        ctx.fillStyle = '#fff9d3';
        ctx.beginPath();
        ctx.arc(x, y, unit * (0.0015 + 0.0034 * c) * detail, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  return { paintAir };
})();

const { garden } = (() => {
  const { sin, cos, PI, min, max, sqrt } = Math;
  const turn = 2 * PI;
  const frac = (v) => v - Math.floor(v);
  const sample = (n) => frac(sin(n * 136.23 + 0.398) * 23713.29);
  const flow = (t, u) =>
    0.61 * sin(t * 1.38 - u * 0.013) + 0.28 * sin(t * 2.37 - u * 0.024) + 0.11 * sin(t * 4.6 + u * 0.035);
  const envelope = (p) => min(1, max(0, min(p * 5, (1 - p) * 5)));

  function halo(c, x, y, r, color, alpha) {
    c.save();
    c.globalCompositeOperation = 'screen';
    c.globalAlpha *= alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color + 'ef');
    g.addColorStop(0.28, color + '6d');
    g.addColorStop(1, color + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }

  function oval(c, x, y, w, h, rotation, ink) {
    c.fillStyle = ink;
    c.beginPath();
    c.ellipse(x, y, w, h, rotation, 0, turn);
    c.fill();
  }

  function meadow(c, t, power, dark, autumn) {
    const palette = dark
      ? ['#152e35', '#256052', '#69855c', '#93b181']
      : autumn
        ? ['#676421', '#aea03e', '#d9ae49', '#ffe09b']
        : ['#345b20', '#74a134', '#b3c454', '#fff09b'];
    for (let band = 0; band < 4; band++) {
      c.strokeStyle = palette[band];
      c.globalAlpha = dark ? 0.38 : 0.56;
      c.lineWidth = 0.46 + band * 0.105;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i < 155; i++) {
        const j = i * 4 + band;
        const a = sample(j),
          b = sample(j + 780),
          x = 240 + 1660 * a;
        const y = 846 + 151 * b;
        if ((x > 1590 && x < 2050) || (x < 445 && y > 928)) continue;
        const wind = flow(t, x + y * 0.22);
        const size = (0.35 + 0.65 * b) * (4 + 9 * sample(j + 1000));
        const k = size * (wind * 0.53 * power + 0.2);
        for (let blade = -1; blade <= 1; blade++) {
          const dx = blade * size * 0.51;
          c.moveTo(x + blade * 0.9, y);
          c.quadraticCurveTo(
            x + 0.24 * k + dx * 0.45,
            y - size * 0.57,
            x + k + dx,
            y - size * (0.9 - 0.21 * Math.abs(wind) - 0.09 * blade)
          );
        }
      }
      c.stroke();
    }
    if (!dark) {
      c.globalCompositeOperation = 'soft-light';
      for (let i = 0; i < 12; i++) {
        const x = 430 + sample(i) * 1060 + 26 * flow(t, i * 100);
        const y = 836 + sample(14 + i) * 155;
        c.globalAlpha = 0.15 + 0.13 * sin(i + t * 0.8);
        const light = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        light.addColorStop(0, '#ffed97');
        light.addColorStop(1, '#ffed9700');
        c.save();
        c.translate(x, y);
        c.scale(140 + i * 3, 9 + i * 0.24);
        c.fillStyle = light;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
      c.globalCompositeOperation = 'source-over';
    }
  }

  function bud(c, x, y, length, a, bloom, ink, accent, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    if (bloom) {
      for (let i = 0; i < 5; i++) {
        c.rotate(turn / 5);
        oval(c, length * 0.37, 0, length * 0.4, length * 0.26, 0.11, i % 2 ? accent : ink);
      }
      oval(c, 0, 0, length * 0.19, length * 0.17, 0, '#ebb25a');
    } else {
      const breadth = length * (0.18 + 0.14 * Math.abs(rot));
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(length * 0.57, -breadth * 1.7, length, 0);
      c.quadraticCurveTo(length * 0.46, breadth * 1.7, 0, 0);
      c.fillStyle = ink;
      c.fill();
      c.fillStyle = accent;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(length * 0.43, -breadth * rot, length * 0.92, 0);
      c.fill();
      c.strokeStyle = accent;
      c.lineWidth = 0.48;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(length * 0.87, 0);
      c.stroke();
    }
    c.restore();
  }

  let leafSets;
  function crownFoliage(season, dark) {
    const id = season + (dark ? '-night' : '-day');
    if (leafSets?.id === id) return leafSets.clusters;
    const leafTones =
      season === 'fall'
        ? dark
          ? ['#3e2024', '#8b2b0f', '#da461b', '#ffab51']
          : ['#8b310d', '#b53708', '#eb570d', '#ffb11a']
        : dark
          ? ['#08252f', '#16383c', '#2e613f', '#78a379']
          : season === 'spring'
            ? ['#495f23', '#738938', '#9dae3e', '#e3dd60']
            : ['#184a19', '#38721a', '#61a326', '#b3d74d'];
    const clusters = Array.from({ length: 6 }, (_, key) => {
      const sprite =
        typeof document === 'undefined' ? new OffscreenCanvas(144, 94) : document.createElement('canvas');
      sprite.width = 144;
      sprite.height = 94;
      const brush = sprite.getContext('2d');
      if (!brush) return null;
      brush.translate(72, 47);
      brush.scale(2, 2);

      for (let i = 0; i < 110; i++) {
        const phase = i * 2.39996 + key * 1.7;
        const radius = sqrt(sample(i + key * 123));
        const x = 27 * cos(phase) * radius;
        const y = 14 * sin(phase) * radius + 2 * cos(phase * 3);
        const shade = min(3, max(0, Math.floor(1.6 - y * 0.083 + (sample(i * 7 + key) - 0.5) * 2.6)));
        const len = 1.6 + sample(212 + i + key) * 2.5;
        oval(brush, x, y, len, len * 0.55, phase * 0.54, leafTones[shade]);
        if (i % 4 === 0)
          oval(brush, x + 0.3, y - 0.9, len * 0.7, 0.42, phase * 0.54, leafTones[min(3, shade + 1)]);
      }
      return sprite;
    });
    leafSets = { id, clusters };
    return clusters;
  }

  function bendCrowns(c, t, power, dark, season, f, w) {
    if (season === 'winter') return;
    const clusters = crownFoliage(season, dark);
    const branches = [
      [676, 733, 152, 281],
      [774, 778, 92, 154],
      [1662, 803, 98, 147],
      [1895, 760, 107, 247],
    ];
    for (const [j, [root, ground, radius, height]] of branches.entries()) {
      if (f.x + ((root + radius) * f.aw) / 2400 < 0 || f.x + ((root - radius) * f.aw) / 2400 > w) continue;
      const wind = power * flow(t, root);
      for (let k = 0; k < 23; k++) {
        const theta = PI * (1.091 + 0.84 * sample(732 + k * 3 + j));
        const reach = 0.44 + 0.51 * sample(838 + 24 * j + k);
        const x = root + radius * reach * cos(theta);
        const y = ground - height * (0.58 - 0.37 * reach * sin(theta));
        const length = ground - y;
        const bend = wind * 0.013 + power * 0.009 * flow(t - 0.25 * reach, x * 1.12 + y);
        const hinge = bend + power * 0.006 * sin(t * 2.03 + j + k * 0.77);
        const u = x + length * sin(hinge),
          v = y + (x - root) * sin(hinge) + length * (1 - cos(hinge));
        const leaf = clusters[(k + j) % clusters.length];
        if (!leaf) continue;
        const span = radius * (0.21 + 0.21 * sample(315 + k * 8));
        c.save();
        c.translate(u, v);
        c.rotate(hinge * 3 + 0.26 * sin(k));
        c.globalAlpha = 0.52 + 0.17 * cos(t * 0.92 + k);
        c.drawImage(leaf, -span / 2, -span * 0.32, span, span * 0.64);
        c.restore();
      }
    }
  }

  function canopy(c, t, power, dark, season) {
    const spring = season === 'spring',
      fall = season === 'fall',
      ice = season === 'winter';
    const leaves = ice
      ? ['#98adc3', '#ebf7ff', '#d4e3ee']
      : fall
        ? ['#902714', '#eb5d0d', '#ffb228']
        : dark
          ? ['#122b30', '#2d5940', '#729663']
          : ['#3f6d14', '#83a828', '#cedf59'];

    for (const [j, [x0, y0, stem, angle]] of [
      [192, 36, 117, 0.96],
      [360, 8, 129, 1.24],
      [502, 39, 123, 0.63],
      [682, 17, 144, 0.96],
      [846, 9, 96, 0.67],
      [1046, 0, 87, 0.54],
      [2140, 0, 126, 2.3],
      [2270, 50, 147, 2.68],
      [2349, 95, 104, 2.08],
      [1968, 12, 84, 2.45],
      [2029, 51, 103, 2.05],
      [565, 20, 156, 1.08],
    ].entries()) {
      const wind = flow(t, x0) * power,
        blossom = spring && x0 > 1900;
      let x = x0,
        y = y0;
      for (let n = 0; n < 7; n++) {
        const q = (n + 1) / 7,
          tilt = angle + q * (wind * 0.18 + 0.14 * sin(j * 0.7)) + sin(j * 4 + n) * 0.12;
        c.globalAlpha = dark ? 0.55 : 0.74;
        c.strokeStyle = dark ? '#26212a' : '#685431';
        c.lineWidth = 2.5 - q * 1.85;
        c.beginPath();
        c.moveTo(x, y);
        x += (stem / 7) * cos(tilt);
        y += (stem / 7) * sin(tilt);
        c.lineTo(x, y);
        c.stroke();
        for (const side of [-1, 1]) {
          const a = tilt + side * (0.83 + 0.54 * sample(n + j)) + 0.17 * flow(t * 1.44, x + j * 60);
          const size = (ice ? 7 : 13 + 9 * sample(j * 20 + n)) * (1.22 - 0.46 * q);
          const flower = blossom && n % 3 === 0 && side === 1;
          bud(
            c,
            x,
            y,
            flower ? size * 0.63 : size,
            a,
            flower,
            flower ? '#ec9db5' : leaves[(n + j) % 2],
            flower ? '#fff0ec' : leaves[2],
            sin(t * 1.6 + n * 0.4 + j)
          );
        }
      }
    }
    if (ice) return;
    const petals = spring ? ['#ed9fb0', '#fff5ed'] : fall ? ['#9d3b12', '#f9ad27'] : ['#6a87bc', '#dbebff'];
    for (let i = 0; i < 38; i++) {
      const side = i % 3 !== 0;
      const x = side ? 12 + sample(i + 1) * 330 : 2195 + sample(i + 91) * 203;
      const y = side ? 919 + sample(i + 5) * 105 : 760 + sample(i + 5) * 63;
      const height = 18 + 40 * sample(i * 32),
        dx = (flow(t, x + i) * 0.26 * power + 0.13 * cos(i)) * height;
      c.globalAlpha = dark ? 0.35 : 0.78;
      c.lineWidth = 1;
      c.strokeStyle = dark ? '#345349' : '#55823b';
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x, y - height * 0.61, x + dx, y - height);
      c.stroke();
      bud(c, x + dx, y - height, 4 + sample(i) * 6, dx * 0.05, true, ...petals, 0);
    }
  }

  function lanterns(c, t, dark) {
    c.globalCompositeOperation = 'screen';
    if (dark) {
      for (const [i, [u, v, r]] of [
        [2016, 679, 48],
        [1874, 741, 24],
        [1632, 748, 17],
        [470, 758, 26],
        [538, 765, 23],
        [599, 763, 20],
        [656, 762, 18],
        [233, 589, 20],
        [280, 591, 17],
        [322, 612, 16],
        [2170, 394, 24],
        [2200, 362, 22],
      ].entries()) {
        c.globalAlpha = 0.3 + 0.12 * sin(t * 1.3 + i * 3.4) + 0.04 * sin(t * 4 + i * 1.7);
        halo(c, u, v, r, '#ffbd62', 1);
        halo(c, u, v, r * 0.43, '#fff8ca', 0.87);
      }
    } else {
      const a = 0.29 + 0.062 * sin(t * 0.65);
      const k = 0.6 + flow(t, 263) * 0.28;
      c.globalAlpha = k;
      for (let i = 0; i < 5; i++) {
        c.save();
        c.translate(258, 59);
        c.rotate(a + 0.189 * i + 0.024 * sin(t + i));
        const grad = c.createLinearGradient(0, 0, 610, 0);
        grad.addColorStop(0, '#fffddaa8');
        grad.addColorStop(0.34, '#ffe9a64a');
        grad.addColorStop(1, '#fffde500');
        c.fillStyle = grad;
        c.globalAlpha = 0.12 + 0.07 * sin(t * 1.44 + i * 2);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(620, 26 + 11 * sin(i + t));
        c.lineTo(620, -33);
        c.fill();
        c.restore();
      }
      for (let i = 1; i <= 3; i++) {
        halo(c, 258 + i * 119, 59 + i * 74, [0, 8, 23, 10][i], i === 2 ? '#ffcf79' : '#a5eeff', 0.18);
      }
    }
  }

  function visitors(c, w, h, t, dark) {
    const phase = ((t + 59) % 77) / 9.6;
    if (phase > 1) return;
    const u = min(h, w * 0.7);
    const drift = (p) => w * (0.035 + 0.13 * sin(p * PI)) + 0.02 * u * sin(7 * p);
    for (let side of [-1, 1]) {
      const point = (p) => [
        drift(p) + side * 0.045 * u * sin(12 * p),
        h * (0.62 - 0.48 * p) + side * 0.04 * u * cos(12 * p) + 0.023 * u * sin(18 * p),
      ];
      const [x, y] = point(phase);
      c.save();
      const ink = side > 0 ? '#ffdf91' : '#bcf8f3';
      for (let n = 1; n < 17; n++) {
        const [px, py] = point(phase - 0.0027 * n);
        c.globalAlpha = envelope(phase) * 0.65 * (1 - n / 17);
        oval(c, px, py + 0.14 * n * sin(n * 13), 1.1, 0.96, 0, ink);
      }
      c.globalAlpha = envelope(phase) * 0.95;
      c.translate(x, y);
      const scale = min(1.18, max(0.65, u / 690)) * (0.89 + 0.13 * side * cos(12 * phase));
      c.scale(scale, scale);
      c.rotate(-0.29 + side * 0.43 * cos(phase * 12));
      halo(c, 0, 0, 18, ink, dark ? 0.9 : 0.69);
      c.strokeStyle = '#fff8d8';
      c.lineWidth = 1;
      c.lineCap = 'round';
      for (let k of [1, -1]) {
        const angle = k * (0.5 + 0.18 * sin(t * 15 + side));
        const wing = 4.7 + 2.3 * sin(t * 18 + side);
        oval(c, k * wing, -3, 3.1, 8.2, angle, ink + 'b9');
        oval(c, k * wing, 2.5, 2.7, 5.7, k * 1.21, '#fffbef99');
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(k * 4, -1 + 1.1 * sin(t * 3));
        c.moveTo(0, 5);
        c.lineTo(k * 1.5 + 1.1 * cos(t * 3), 9.2);
        c.stroke();
      }
      oval(c, 0, -4.9, 2.45, 2.55, 0, '#fff5db');
      c.fillStyle = ink;
      c.beginPath();
      c.moveTo(0, -3);
      c.quadraticCurveTo(1, 2, 4.3, 5);
      c.quadraticCurveTo(0, 7, -4, 5);
      c.closePath();
      c.fill();
      c.restore();
    }
  }

  function meteors(c, w, h, t, bay) {
    const time = bay ? (t + 54) % 64 : (t + 43) % 68;
    if (time > 5) return;
    for (let i = 0; i < (bay ? 3 : 4); i++) {
      const p = (time - (bay ? [0, 1.24, 2.53][i] : i * 0.86)) / 1.55;
      if (p < 0 || p >= 1) continue;
      const l = min(w * 0.118, h * 0.24);
      const x = w * (bay ? [0.77, 0.854, 0.683][i] : 0.87 - 0.033 * i) - p * l * 1.72,
        y = h * (0.09 + 0.033 * i + (bay ? 0.18 : 0.24) * p);
      c.save();
      c.translate(x, y);
      c.rotate(-0.52);
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = envelope(p) * 0.84;
      const tail = c.createLinearGradient(0, 0, l, 0);
      tail.addColorStop(0, '#fffcdc');
      tail.addColorStop(0.25, '#addefb93');
      tail.addColorStop(1, '#9acaff00');
      c.fillStyle = tail;
      c.beginPath();
      c.moveTo(0, -1);
      c.lineTo(l, 0);
      c.lineTo(0, 1);
      c.fill();
      halo(c, 0, 0, 6, '#ddf5ff', 1);
      c.restore();
    }
  }

  function garden(c, w, h, t, state, animate) {
    const dark = state.time === 'night';
    const f = framing(w, h, dark);
    const power = state.weather === 'breeze' ? 1.55 : state.weather === 'rain' ? 1.18 : 0.81;
    if (state.season !== 'summer') {
      c.save();
      c.translate(f.x, f.y);
      c.scale(f.aw / 2400, f.ah / 1000);
      if (state.season !== 'winter') meadow(c, t, power, dark, state.season === 'fall');
      c.globalCompositeOperation = 'source-over';
      bendCrowns(c, t, power, dark, state.season, f, w);
      canopy(c, t, power, dark, state.season);
      lanterns(c, t, dark);
      c.restore();
    }
    if (!animate) return;
    if (dark && (state.season === 'summer' || state.weather !== 'rain'))
      meteors(c, w, h, t, state.season === 'summer');
    if (!['rain', 'snow'].includes(state.weather)) visitors(c, w, h, t, dark);
  }
  return { garden };
})();

const smooth = (t) => t * t * (3 - 2 * t);

export function paintOverlay(ctx, { w, h, shown, elapsed, bayClock, still, live }) {
  if (!shown || !ctx || !w || !h) return;
  if (still) {
    ctx.clearRect(0, 0, w, h);
  } else {
    paintAir(ctx, w, h, elapsed, shown.weather, 1, shown.season, shown.time === 'night');
    if (shown.season === 'summer') {
      const night = shown.time === 'night';
      coast(ctx, framing(w, h, night, shown.season), bayClock, night, shown.weather, live);
    }
    garden(ctx, w, h, shown.season === 'summer' ? bayClock : elapsed, shown, true);
  }
}

import {defaults as studio} from '../preferences.js?v=777';
export function campusSettings(tools) {
  let settleFirstFrame;
  const ready = new Promise((resolve) => {
    settleFirstFrame = resolve;
  });
  const field = (id) => tools.querySelector('.scholar-' + id);
  const enabled = field('weather'),
    season = field('season'),
    light = field('daylight'),
    weather = field('climate');
  const section = enabled.closest('section'),
    parent = section.parentElement,
    before = section.nextElementSibling;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'),
    clock = sequence(),
    hidden = new Set();
  const inputs = () => [season.value, light.value, weather.value];
  let hero,
    layer,
    art,
    air,
    ctx,
    resize,
    observer,
    unmount,
    visible = false;
  let w = 0,
    h = 0,
    elapsed = 0,
    frame = 0,
    last = 0,
    ticket = 0,
    target = '',
    pending = null,
    fade = null;
  let wanted,
    shown,
    weatherFade = null;

  let water = null;
  let waterFallback = false;
  function closeWater() {
    if (!water) return;
    clearTimeout(water.timer);
    water.worker.terminate();
    water.canvas.remove();
    water = null;
  }
  function positionWater() {
    if (!water || !art || !w || !h) return;
    const f = framing(w, h, water.night, 'summer');
    const top = Math.max(0, f.y + (f.ah * 490) / 809);
    const bottom = Math.min(h, f.y + (f.ah * 774) / 809);
    const rect = [-f.x / f.aw, (top - f.y) / f.ah, w / f.aw, (bottom - top) / f.ah];
    const key = rect.join(',');
    if (water.key === key) return;
    water.key = key;
    Object.assign(water.canvas.style, { top: top + 'px', bottom: 'auto', height: bottom - top + 'px' });
    water.rect = rect;
    if (water.sent) water.worker.postMessage({ rect });
  }
  function surfaceRunning(active) {
    if (!water || !water.sent || water.active === active) return;
    water.active = active;
    water.worker.postMessage({ active });
  }
  function beginWater() {
    if (water) {
      positionWater();
      surfaceRunning(true);
      return true;
    }
    if (
      waterFallback ||
      globalThis.localStudio || !globalThis.Worker ||
      !globalThis.createImageBitmap ||
      !HTMLCanvasElement.prototype.transferControlToOffscreen
    )
      return false;
    try {
      const worker = new Worker(new URL('./water.js?v=777', import.meta.url), { name: 'Campus water' });
      const canvas = document.createElement('canvas');
      canvas.className = 'campus-water';
      canvas.style.opacity = '0';
      const current = (water = { worker, canvas, night: shown.time === 'night' });
      const failed = () => {
        if (water !== current) return;
        waterFallback = true;
        closeWater();
        animateScene();
      };
      worker.onerror = failed;
      worker.onmessage = ({ data }) => {
        if (current !== water) return;
        if (data !== 'ready') return failed();
        clearTimeout(current.timer);
        canvas.style.opacity = '1';
        canvas.dataset.ready = 'true';
      };
      current.timer = setTimeout(failed, 9000);
      layer.insertBefore(canvas, air);
      positionWater();
      createImageBitmap(art).then((picture) => {
        if (current !== water) return picture.close();
        try {
          const surface = canvas.transferControlToOffscreen();
          current.active = playing();
          worker.postMessage(
            { canvas: surface, picture, night: current.night, rect: current.rect, active: current.active },
            [surface, picture]
          );
          current.sent = true;
        } catch {
          picture.close();
          failed();
        }
      }, failed);
      return true;
    } catch {
      closeWater();
      waterFallback = true;
      return false;
    }
  }

  let nightSky = null;
  function placeSky() {
    if (!nightSky) return;
    const f = framing(w, h, true, 'summer');
    Object.assign(nightSky.style, {
      left: f.x + 'px',
      top: f.y + 'px',
      bottom: 'auto',
      right: 'auto',
      width: f.aw + 'px',
      height: f.ah * 0.6 + 'px',
      objectFit: 'fill',
      maskImage: 'linear-gradient(black 88%, transparent)',
    });
  }
  function playSky() {
    if (shown?.season !== 'summer' || shown?.time !== 'night') return;
    if (!nightSky) {
      const video = document.createElement('video');
      nightSky = video;
      video.className = 'campus-motion';
      video.style.opacity = '0';
      video.loop = video.muted = video.defaultMuted = video.playsInline = true;
      video.disablePictureInPicture = true;
      video.setAttribute('aria-hidden', 'true');
      video.addEventListener('playing', () => {
        video.style.opacity = '1';
      });
      video.src = new URL('motion/sky-172.mp4', import.meta.url).href;
      layer.insertBefore(video, air);
    }
    placeSky();
    if (nightSky.paused) nightSky.play().catch(() => {});
  }
  let clip = null;
  let rejected = '';
  let bayClock = 0;

  function releaseClip() {
    if (nightSky) {
      nightSky.pause();
      nightSky.remove();
      nightSky.removeAttribute('src');
      nightSky.load();
      nightSky = null;
    }
    closeWater();
    const old = clip;
    old?.stopSequence?.();
    clip = null;
    if (!old) return;
    old.pause();
    old.remove();
    old.removeAttribute('src');
    old.load();
  }

  function animateScene() {
    if (!art || !shown || !enabled.checked || reduced.matches) {
      releaseClip();
      return;
    }
    surfaceRunning(playing());
    if (!playing() || fade) {
      if (!playing()) {
        clip?.pause();
        nightSky?.pause();
      }
      return;
    }
    if (water) {
      playSky();
      positionWater();
      surfaceRunning(true);
      return;
    }
    const name = new URL(art.src).pathname.split('/').pop().replace('.webp', '.mp4');
    const summer = shown.season === 'summer';
    if (rejected === name) {
      if (summer) {
        playSky();
        beginWater();
      }
      return;
    }
    if (clip?.dataset.scene !== name) {
      releaseClip();
      const video = document.createElement('video');
      if (
        !video.canPlayType(summer ? 'video/mp4; codecs="avc1.64002A"' : 'video/mp4; codecs="avc1.640033"')
      ) {
        rejected = name;
        if (summer) {
          playSky();
          beginWater();
        }
        return;
      }
      clip = video;
      video.className = 'campus-motion';
      video.style.opacity = '0';
      video.dataset.scene = name;
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.disablePictureInPicture = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('aria-hidden', 'true');
      video.addEventListener('playing', () => {
        if (clip !== video) return;
        if (!playing()) {
          video.pause();
          return;
        }
        video.style.opacity = '1';
      });
      const fail = () => {
        if (clip !== video) return;
        rejected = name;
        releaseClip();
        if (summer && playing() && !fade) beginWater();
      };
      layer.insertBefore(video, air);
      const url = new URL('motion/' + name + '?v=193', import.meta.url).href;
      if (summer) video.stopSequence = continuous(video, url, fail);
      else {
        video.addEventListener('error', fail);
        video.src = url;
      }
    }
    playSky();
    const video = clip;
    position(video, shown);
    if (video.paused)
      video.play().catch((e) => {
        if (clip !== video || !playing() || e.name === 'AbortError') return;
        if (summer && video.dataset.waterMode === 'native' && !video.error && e.name === 'NotSupportedError')
          return;
        rejected = name;
        releaseClip();
        if (summer && !fade) beginWater();
      });
  }

  function position(img, state) {
    const f = framing(w, h, state.time === 'night', state.season);
    const { px, py } = f;
    if (img.dataset.waterMode) {
      Object.assign(img.style, {
        left: f.x + 'px',
        top: f.y + f.ah * 0.6 + 'px',
        bottom: 'auto',
        right: 'auto',
        width: f.aw + 'px',
        height: f.ah * 0.36 + 'px',
        objectFit: 'fill',
        maskImage: 'linear-gradient(transparent, black 3%, black 97%, transparent)',
      });
      return;
    }
    img.style.objectPosition = 100 * px + '% ' + 100 * py + '%';
  }

  function stop() {
    if (document.hidden) {
      clip?.pause();
      nightSky?.pause();
      surfaceRunning(false);
    }
    cancelAnimationFrame(frame);
    last = frame = 0;
  }

  function playing() {
    return visible && enabled.checked && !document.hidden && !reduced.matches;
  }

  function activate(state) {
    if (shown?.season !== state.season || shown?.time !== state.time) bayClock = 0;
    shown = state;
    hero.dataset.campus = state.time;
    hero.dataset.season = state.season;
    hero.dataset.weather = state.weather;
  }

  function settle() {
    if (!fade) return;
    releaseClip();
    art?.remove();
    art = fade.image;
    art.style.opacity = '1';
    activate(fade.state);
    fade = null;
    animateScene();
  }

  function request(state) {
    wanted = state;
    const file =
      (state.time === 'night' ? state.season + '-night' : state.season === 'spring' ? 'quad' : state.season) +
      '.webp';
    const url = new URL('wide/' + file, import.meta.url).href;
    if (url === target) {
      if (fade) fade.state = state;
      else if (!pending && shown && shown.weather !== state.weather) {
        if (playing())
          weatherFade = {
            age: 0,
            state,
          };
        else activate(state);
      }
      return;
    }
    const id = ++ticket;
    target = url;
    weatherFade = null;
    if (fade) {
      if (fade.age > 1.7) settle();
      else {
        fade.image.remove();
        fade = null;
      }
    }
    if (art?.src === url) {
      pending = null;
      activate(state);
      return;
    }
    const img = new Image();
    pending = img;
    img.decoding = 'async';
    img.fetchPriority = art ? 'low' : 'high';
    img.alt = '';
    img.className = 'campus-art';
    img.src = url;
    const ready = () => {
      if (id !== ticket || !hero || !layer) return;
      pending = null;
      position(img, wanted);
      img.style.opacity = '0';
      layer.insertBefore(img, air);
      fade = {
        image: img,
        state: wanted,
        age: 0,
      };
      if (!art || !playing()) {
        settle();
        draw();
        settleFirstFrame();
      }
    };
    let retried = false;
    const failed = () => {
      if (id === ticket && !retried) {
        retried = true;
        img.onload = ready;
        img.onerror = failed;
        img.src = url + '?retry=1';
        return;
      }
      if (id === ticket) {
        pending = null;
        target = '';
        settleFirstFrame();
      }
    };
    if (typeof img.decode === 'function') img.decode().then(ready, failed);
    else {
      img.onload = ready;
      img.onerror = failed;
    }
  }

  let painter = null,
    painting = false,
    latest = null;
  function draw() {
    if (!shown || !w || !h) return;
    const data = {
      w,
      h,
      shown,
      elapsed,
      bayClock,
      still: reduced.matches,
      live:
        water?.canvas.dataset.ready || (clip?.dataset.waterMode && clip.style.opacity === '1')
          ? 'live'
          : clip?.style.opacity === '1',
    };
    if (!painter) {
      if (ctx) paintOverlay(ctx, data);
      return;
    }
    if (painting) {
      latest = data;
      return;
    }
    painting = true;
    painter.postMessage(data);
  }
  function attachAir() {
    ctx = null;
    latest = null;
    painting = false;
    if (!globalThis.localStudio && typeof Worker !== 'undefined' && air.transferControlToOffscreen && !reduced.matches) {
      const fallback = () => {
        painter?.terminate();
        painter = null;
        const replacement = document.createElement('canvas');
        replacement.className = 'campus-air';
        replacement.style.opacity = air.style.opacity;
        air.replaceWith(replacement);
        air = replacement;
        ctx = air.getContext('2d');
        render();
      };
      try {
        const job = (painter = new Worker(new URL('./atmosphere.js?v=777', import.meta.url), {
          type: 'module',
        }));
        job.onerror = (e) => {
          e.preventDefault();
          if (painter === job) fallback();
        };
        job.onmessage = ({ data }) => {
          if (painter !== job) return;
          if (data !== 'painted') {
            fallback();
            return;
          }
          if (latest) {
            job.postMessage(latest);
            latest = null;
          } else painting = false;
        };
        const surface = air.transferControlToOffscreen();
        job.postMessage({ surface }, [surface]);
        air.dataset.layer = 'worker';
        return;
      } catch {
        painter?.terminate();
        painter = null;

        const fresh = document.createElement('canvas');
        fresh.className = 'campus-air';
        air.replaceWith(fresh);
        air = fresh;
      }
    }
    ctx = air.getContext('2d');
  }
  function tick(now) {
    frame = 0;

    if (!playing()) {
      if (reduced.matches) render();
      else {
        clip?.pause();
        nightSky?.pause();
      }
      return;
    }

    const step = 1000 / 30;
    if (!last || now - last >= step - 0.8) {
      const count = last ? Math.max(1, Math.floor((now - last + 0.8) / step)) : 0;
      const dt = Math.min(0.25, (count * step) / 1000);
      last = last ? last + count * step : now;
      elapsed += dt;
      if (shown?.season === 'summer') bayClock += dt;
      const next = clock.advance(dt, ...inputs());
      if (next.season !== wanted.season || next.time !== wanted.time || next.weather !== wanted.weather)
        request(next);
      let strength = 1;
      if (fade) {
        fade.age += dt;
        const p = Math.min(1, fade.age / 3.4);
        fade.image.style.opacity = String(smooth(p));
        strength = smooth(Math.abs(1 - 2 * p));
        if (p >= 0.5 && shown !== fade.state) activate(fade.state);
        if (p === 1) settle();
      } else if (weatherFade) {
        weatherFade.age += dt;
        const p = Math.min(1, weatherFade.age / 2.6);
        strength = smooth(Math.abs(1 - 2 * p));
        if (p >= 0.5 && shown !== weatherFade.state) activate(weatherFade.state);
        if (p === 1) weatherFade = null;
      }
      air.style.opacity = String(strength);
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function render() {
    stop();
    for (const control of [season, light, weather]) control.disabled = !enabled.checked;
    if (!hero || !layer) return;
    layer.hidden = !enabled.checked;
    if (layer.hidden) {
      ticket++;
      pending = null;
      target = '';
      settle();
      releaseClip();
      delete hero.dataset.campus;
      delete hero.dataset.season;
      delete hero.dataset.weather;
      settleFirstFrame();
      return;
    }
    w = layer.clientWidth;
    h = layer.clientHeight;
    if (!w || !h) return;
    const state = clock.read(...inputs());
    hero.dataset.campus = shown?.time || state.time;
    if (art) {
      position(art, shown);
      if (clip) position(clip, shown);
      placeSky();
      positionWater();
    }
    if (fade) position(fade.image, fade.state);

    const dpi = 3840 / Math.max(w, h * 2.4);
    const width = Math.round(w * dpi),
      height = Math.round(h * dpi);
    if (!painter && (air.width !== width || air.height !== height)) {
      air.width = width;
      air.height = height;
    }
    ctx?.setTransform(dpi, 0, 0, dpi, 0, 0);
    request(state);
    if (reduced.matches) {
      settle();
      weatherFade = null;
      air.style.opacity = '1';
    }
    animateScene();
    draw();
    if (playing()) frame = requestAnimationFrame(tick);
  }

  function mount() {
    const next = document.querySelector('body.overview #home.hero');
    if (next === hero) {
      render();
      return;
    }
    stop();
    ++ticket;
    resize?.disconnect();
    observer?.disconnect();
    painter?.terminate();
    painter = null;
    latest = null;
    painting = false;
    unmount?.();
    releaseClip();
    layer?.remove();
    hero = next;
    visible = false;
    target = '';
    art = layer = pending = fade = weatherFade = shown = unmount = null;
    if (!hero) {
      settleFirstFrame();
      return;
    }
    unmount = addPanels(hero, hidden);
    layer = document.createElement('div');
    layer.className = 'campus-scene';
    layer.setAttribute('aria-hidden', 'true');
    air = document.createElement('canvas');
    air.className = 'campus-air';
    layer.append(air);
    attachAir();
    hero.prepend(layer);
    if ('ResizeObserver' in window) {
      resize = new ResizeObserver(render);
      resize.observe(hero);
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([e]) => {
        if (e.target === hero) {
          visible = e.isIntersecting;
          render();
        }
      });
      observer.observe(hero);
    } else visible = true;
    render();
  }

  function saveWeather(){
    saveScene('weather',enabled.checked?'on':'off');
    for(const name of ['season','daylight','climate','holiday'])saveScene(name,field(name).value);
  }
  function reset() {
    enabled.checked = studio.weather==='on';
    season.value=studio.season;light.value=studio.daylight;field('holiday').value=studio.holiday==='none'?'auto':studio.holiday;
    weather.value=studio.climate;saveWeather();
    const holiday = field('holiday');
    if (holiday) {
      holiday.value=studio.holiday==='none'?'auto':studio.holiday;
      holiday.dispatchEvent(new Event('change'));
    }
    clock.restart(...inputs());
    render();
  }
  for(const el of [enabled,season,light,weather,field('holiday')])el?.addEventListener('change',saveWeather);
  for (const control of [enabled, season, light, weather]) control.addEventListener('change', render);
  window.addEventListener('resize', mount, {
    passive: true,
  });
  window.addEventListener('pageshow', mount);
  window.addEventListener('pagehide', () => {
    stop();
    clip?.pause();
    nightSky?.pause();
    surfaceRunning(false);
  });
  reduced.addEventListener?.('change', render);
  document.addEventListener('visibilitychange', render);
  enabled.checked = studio.weather==='on';
  season.value=studio.season;light.value=studio.daylight;field('holiday').value=studio.holiday==='none'?'auto':studio.holiday;
  weather.value=studio.climate;
  enabled.checked=readScene('weather',studio.weather)==='on';
  for(const key of ['season','daylight','climate','holiday']){
    const el=field(key),value=readScene(key,el.value);
    if([...el.options].some(o=>o.value===value))el.value=value;
  }
  mount();
  return {
    ready,
    reset,
    mount,
    get busy() {
      return Boolean(pending || fade);
    },
    fallback(active, fallback) {
      if (active) fallback.append(section);
      else if (section.parentElement !== parent) parent.insertBefore(section, before);
    },
  };
}

export { sequence };
