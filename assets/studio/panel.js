import { defaults } from '../preferences.js?v=777';
import { factoryDefaults } from './factory.js?v=777';
import { commit, connect, current, destination, resetStudio, exportLayout } from '../atelier/layout.js?v=777';
import { rooms } from '../atelier/scenes.js?v=777';
import { member } from '../atelier/faculty.js?v=777';

const fields = [
  ['Wardrobe camera', [
    ['vertical', 'Vertical travel', 0, 60, '°'],
    ['roll', 'Roll travel', 0, 60, '°'],
  ]],
  ['Website portrait', [
    ['rotation', 'Rotation', 0, 360, '°'],
    ['tilt', 'Pitch', -30, 30, '°'],
    ['roll', 'Roll', -30, 30, '°'],
    ['size', 'Size', 60, 200, '%'],
    ['light', 'Lighting', 75, 115, '%'],
    ['quality', 'Resolution', ['auto', 'native', '2k', '4k', '5k']],
  ]],
  ['Movement & effects', [
    ['autoAction', 'Auto actions', ['on', 'off']],
    ['autoMove', 'Auto walk', ['on', 'off']],
    ['mouseFollow', 'Follow cursor', ['on', 'off']],
    ['interval', 'Action interval', 5, 300, 's'],
    ['turnLimit', 'Turn speed · 0 for free', 0, 1440, '°/s'],
    ['magic', 'Magic effects', ['on', 'off']],
  ]],
  ['Atmosphere', [
    ['weather', 'Weather', ['on', 'off']],
    ['season', 'Season', ['auto', 'spring', 'summer', 'fall', 'winter']],
    ['holiday', 'Holiday', ['auto', 'off']],
    ['music', 'Music', ['off', 'on']],
  ]],
  ...['mac', 'win'].map(os => [os === 'mac' ? 'Mac display' : 'Windows display',
    ['Brightness', 'Saturation', 'Warmth'].map(name => [os + name, name, 80, 120, '%'])
  ]),
];

function element(tag, text, name) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (name) el.className = name;
  return el;
}

export async function studioPanel(room) {
  const shell = document.getElementById('studio-shell');
  if (!shell) return;
  const card = shell.querySelector('article');
  const form = element('form');
  const status = element('output', '', 'studio-status');
  status.setAttribute('role', 'status');
  const title = element('header');
  title.append(element('small', 'STEPHEN CHEN   /   AUTHOR TOOLS'), element('h1', 'Studio'));
  const controls = element('div', '', 'studio-sections');
  const actions = element('footer');
  const modes = element('nav');
  const summary = element('p');
  const inputs = [];
  let saving = false;
  function button(parent, label, click, name) {
    const b = element('button', label, name);
    b.type = 'button';
    b.onclick = click;
    parent.append(b);
    return b;
  }
  function describe(message) {
    const s = current();
    const name = member(s.look?.model || (s.look ? 'scholar' : (s.factoryDefaults ? factoryDefaults : defaults).model)).label;
    const label = (which, list) => s[which].length > 1
      ? s[which].length + ' in rotation' : list[s[which][0] - 1];
    summary.textContent = [s.outfit || name, label('backgrounds', rooms)].join('   ·   ');
    const url = new URL('../atelier/rooms/' + s.backgrounds[0] + '.webp', import.meta.url);
    shell.style.setProperty('--studio-art', 'url("' + url.href + '")');
    save.textContent = destination();
    status.textContent = message || (save.textContent === 'Save to source'
      ? 'Linked to assets/studio/layout.js' : 'Select a site folder to write defaults.');
  }
  async function guarded(task) {
    if (saving) return;
    saving = true;
    form.inert = true;
    try { await task(); }
    catch (e) {
      status.textContent = e.name === 'AbortError' ? 'Cancelled. Draft retained.' : e.message;
    } finally {
      saving = false;
      form.inert = false;
    }
  }
  function open(editing) {
    return guarded(async () => {
      status.textContent = 'Opening the wardrobe…';
      if (await room.open(editing)) shell.hidden = true;
      else status.textContent = 'The avatar is still loading. Try again shortly.';
    });
  }
  button(modes, '01   Default Outfit', () => open(false));
  button(modes, '02   Wardrobe Layout', () => open(true));
  button(modes,'03   Motions',()=>open('motions'));
  for (const [section, entries] of fields) {
    const angles = section === fields[0][0];
    const group = element('details');
    group.open = angles;
    group.append(element('summary', section));
    const grid = element('div');
    if (angles) grid.append(element('p', 'Horizontal 360°  ·  Drag to turn  ·  Alt-drag to roll'));
    for (const [key, label, min, max, unit] of entries) {
      const row = element('label', label);
      const el = element(Array.isArray(min) ? 'select' : 'input');
      if (Array.isArray(min)) {
        for (const choice of min) el.add(new Option(choice, choice));
      } else {
        el.type = 'number';
        el.required = true;
        el.min = min;
        el.max = max;
        el.step = '1';
      }
      row.append(el, element('span', unit));
      grid.append(row);
      inputs.push({ el, angles, key });
    }
    group.append(grid);
    controls.append(group);
  }
  function fill(reset = false) {
    const state = current();
    const preset = reset || state.factoryDefaults ? factoryDefaults : defaults;
    for (const { el, key, angles } of inputs) {
      el.value = angles ? state.angles[key] : state.defaults?.[key] ?? preset[key];
    }
  }
  function collect() {
    const state = current();
    state.defaults ??= {};
    for (const { el, key, angles } of inputs) {
      if (angles) state.angles[key] = Number(el.value);
      else if (el.value) state.defaults[key] = el.value;
    }
    return state;
  }
  button(actions, 'Reset', () => guarded(async () => {
    if (!confirm('Restore all original factory settings, outfit, camera, names, order, and background in this package?')) return;
    const written = await resetStudio();
    fill(true);
    describe(written ? 'Factory settings written and verified.'
      : 'Exported factory layout. Replace assets/studio/layout.js to publish.');
  }), 'studio-reset');
  button(actions, 'Back', () => {
    fill();
    describe('Unsaved panel changes discarded.');
    location.href = new URL('index.html', location.href).href;
  });
  if (window.showDirectoryPicker) button(actions, 'Link folder', () => guarded(async () => {
    await connect();
    describe();
  }));
  button(actions, 'Export', () => {
    if (!form.reportValidity()) return;
    exportLayout(collect());
    status.textContent = 'Replace assets/studio/layout.js with the exported file.';
  });
  const save = button(actions, 'Save', () => guarded(async () => {
    if (!form.reportValidity()) return;
    const written = await commit(collect(), true);
    describe(written ? 'Saved and verified in assets/studio/layout.js'
      : 'Exported layout.js. Replace assets/studio/layout.js to publish.');
  }), 'studio-save');
  form.onsubmit = e => { e.preventDefault(); save.click(); };
  title.append(summary);
  form.append(title, modes, controls, status, actions);
  card.replaceChildren(form);
  fill();
  window.addEventListener('studio-return', () => {
    shell.hidden = false;
    describe(window.studioNotice);
    delete window.studioNotice;
  });
  if (globalThis.studioFolder) {
    try { await connect(globalThis.studioFolder); }
    catch (e) { describe(e.message); return; }
  }
  describe();
}
