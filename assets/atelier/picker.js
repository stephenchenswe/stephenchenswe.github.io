import { customColour } from './colour.js?v=777';

const clamp = n => Math.min(1, Math.max(0, n));
const pi = Math.PI;
const defaults = ['b37457', 'dca97e', 'efd6af', 'c388a9', '7471ae', '459d99'];

export function swatches(key) {
  let data = {};
  try { data = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  return {
    last: (person, field) => data[person + '/' + field],
    recent(field) {
      const list = data['recent/' + field];
      return Array.isArray(list) ? list.filter(x => customColour(x)).slice(0, 6) : [];
    },
    remember(person, field, value) {
      if (!customColour(value)) return;
      data[person + '/' + field] = value;
      data['recent/' + field] = [value, ...this.recent(field).filter(x => x !== value)].slice(0, 6);
      try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
    },
  };
}

function rgb(h, s, v) {
  return [5, 3, 1].map(i => {
    const k = (i + h * 6) % 6;
    return Math.round(255 * v * (1 - s * clamp(Math.min(k, 4 - k))));
  });
}
function hsv(hex) {
  const [r, g, b] = hex.match(/../g).map(n => parseInt(n, 16) / 255);
  const v = Math.max(r, g, b), d = v - Math.min(r, g, b);
  const hue = !d ? 0 : v === r ? (g - b) / d : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(hue + 6) % 6 / 6, v ? d / v : 0, v];
}
function hex(h, s, v) {
  return rgb(h, s, v).map(n => n.toString(16).padStart(2, '0')).join('');
}
function coordinates(x, y) {
  return [(Math.atan2(y, x) / (2 * pi) + 1.25) % 1, clamp(Math.hypot(x, y))];
}
function wheel(canvas) {
  const n = canvas.width, ctx = canvas.getContext('2d');
  const image = ctx.createImageData(n, n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const [h, s] = coordinates(2 * (i + 0.5) / n - 1, 2 * (j + 0.5) / n - 1);
      image.data.set([...rgb(h, s, 1), 255], 4 * (j * n + i));
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function openPicker(panel, config) {
  const { field, initial, base, saved, original, change, finish, button } = config;
  const label = { skin: 'Skin Tone', hairColor: 'Hair Color', backgrounds: 'Background' }[field];
  const value = customColour(initial) || { hex: base, amount: field === 'backgrounds' ? 0.42 : 1 };
  let [h, s, v] = hsv(value.hex), amount = value.amount;
  const veil = document.createElement('div');
  veil.className = 'palette-overlay';
  veil.innerHTML = `<section class="palette-card" role="dialog" aria-label="${label}" aria-modal="false">
    <header><h3>${label}</h3><span class="tone-sample"><i></i></span></header>
    <div class="tone-pad">
      <canvas width="376" height="376" tabindex="0" role="slider" aria-label="Hue and saturation" aria-valuemin="0" aria-valuemax="360"></canvas>
      <i></i>
    </div>
    <label>Brightness <input type="range" min="0" max="100" step="1" name="light"></label>
    <label>Opacity <input type="range" min="0" max="100" step="1" name="opacity"></label>
    <div class="saved-tones" aria-label="Recent colors"></div>
    <small aria-live="polite"></small>
    <footer><button type="button" data-color="back">Back</button>
      <button type="button" data-color="save">Save</button></footer>
  </section>`;
  const siblings = Array.from(panel.children).map(child => [child, child.inert]);
  siblings.forEach(([child]) => child.inert = true);
  panel.append(veil);
  const get = q => veil.querySelector(q);
  const pad = get('.tone-pad'), canvas = get('canvas'), mark = get('.tone-pad i');
  const light = get('[name=light]'), alpha = get('[name=opacity]'), note = get('small');
  const buttons = veil.querySelectorAll('footer button');
  let current = original, desired = original, pending, delay, closing = false;
  wheel(canvas);

  function refresh() {
    const angle = (h - 0.25) * 2 * pi;
    mark.style.left = (50 + 49 * s * Math.cos(angle)) + '%';
    mark.style.top = (50 + 49 * s * Math.sin(angle)) + '%';
    light.value = Math.round(v * 100);
    alpha.value = Math.round(amount * 100);
    canvas.setAttribute('aria-valuenow', Math.round(h * 360));
    canvas.setAttribute('aria-valuetext', Math.round(h * 360) + ' degrees, ' + Math.round(s * 100) + '% saturation');
    canvas.style.filter = 'brightness(' + (0.25 + 0.75 * v) + ')';
    veil.style.setProperty('--bright', '#' + hex(h, s, 1));
    veil.style.setProperty('--selected', '#' + hex(h, s, v));
    get('.tone-sample i').style.opacity = amount;
  }
  // One change in flight. Sample the newest pointer position when the curtain
  // closes. A later move during the reveal gets a separate pass.
  async function flush() {
    clearTimeout(delay);
    if (pending) return pending;
    pending = (async () => {
      while (desired !== current) {
        note.textContent = '';
        let sample;
        await change(() => (sample = desired));
        current = sample;
      }
      note.textContent = '';
    })();
    try { await pending; }
    finally { pending = null; }
  }
  function preview() {
    if (closing) return;
    refresh();
    desired = 'mix-' + hex(h, s, v) + '-' + Math.round(amount * 100);
    clearTimeout(delay);
    delay = setTimeout(() => flush().catch(() => { note.textContent = 'Preview unavailable. Try again.'; }), 55);
  }
  const point = e => {
    const r = canvas.getBoundingClientRect();
    [h, s] = coordinates((e.clientX - r.left) * 2 / r.width - 1, (e.clientY - r.top) * 2 / r.height - 1);
    preview();
  };
  canvas.onpointerdown = e => {
    if (e.isTrusted) canvas.setPointerCapture(e.pointerId);
    point(e);
  };
  canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) point(e); };
  canvas.onkeydown = e => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    if (e.key === 'ArrowLeft') h = (h + 0.99) % 1;
    if (e.key === 'ArrowRight') h = (h + 0.01) % 1;
    if (e.key === 'ArrowDown') s = clamp(s - 0.02);
    if (e.key === 'ArrowUp') s = clamp(s + 0.02);
    preview();
  };
  light.oninput = () => { v = Number(light.value) / 100; preview(); };
  alpha.oninput = () => { amount = Number(alpha.value) / 100; preview(); };
  const recent = saved.recent(field);
  const list = Array.from(new Set([...recent, ...defaults.map(x => 'mix-' + x + '-100')]));
  list.slice(0, 6).forEach((id, i) => {
    const color = customColour(id);
    const b = document.createElement('button');
    b.type = 'button';
    b.style.background = '#' + color.hex;
    b.setAttribute('aria-label', 'Swatch ' + (i + 1));
    b.onclick = () => { [h, s, v] = hsv(color.hex); amount = color.amount; preview(); };
    get('.saved-tones').append(b);
  });
  async function close(save) {
    if (closing) return;
    closing = true;
    clearTimeout(delay);
    desired = save ? 'mix-' + hex(h, s, v) + '-' + Math.round(amount * 100) : original;
    veil.classList.add('saving');
    try {
      await flush();
      if (current !== desired) await flush();
      siblings.forEach(([child, inert]) => child.inert = inert);
      veil.remove();
      finish(save, desired);
      button.focus({ preventScroll: true });
    } catch {
      closing = false;
      veil.classList.remove('saving');
      note.textContent = 'Could not apply this color. Try again.';
    }
  }
  buttons[0].onclick = () => close(false);
  buttons[1].onclick = () => close(true);
  refresh();
  canvas.focus({ preventScroll: true });
  return { back: () => close(false) };
}
