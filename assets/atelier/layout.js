import { newLayout, factoryDefaults } from '../studio/factory.js?v=777';
import { author, prefix, record, recorded, sourceLayout, revision } from '../preferences.js?v=777';

import { options, scenery } from './scenes.js?v=777';

const special = ['underwear', 'no-outfit'];
export const factory = newLayout;
export const copy = (value) => JSON.parse(JSON.stringify(value));
function clean(value) {
  const draft = factory();
  if (!value || typeof value !== 'object') return draft;
  if (value.factoryDefaults === true) draft.factoryDefaults = true;
  const legacy = value.room === 0 ? Array.from({ length: 10 }, (_, i) => i + 1) : [value.room];
  draft.backgrounds = options(value.backgrounds || legacy, 1);
  if (/^mix-[0-9a-f]{6}-(?:100|[1-9]?[0-9])$/i.test(value.backdrop)) draft.backdrop = value.backdrop;
  for (const angle of ['vertical', 'roll']) {
    const degrees = value.angles?.[angle];
    if (Number.isFinite(degrees)) draft.angles[angle] = Math.min(60, Math.max(0, degrees));
  }
  for (const kind of ['defaults', 'look']) {
    if (!value[kind] || typeof value[kind] !== 'object') continue;
    const valid = Object.entries(value[kind]).filter(([key, item]) =>
      /^[a-z][a-zA-Z]{0,40}$/.test(key) && !['constructor', 'prototype'].includes(key) &&
      (kind !== 'defaults' || Object.hasOwn(factoryDefaults, key)) &&
      typeof item === 'string' && /^[a-zA-Z0-9_.-]{1,80}$/.test(item)
    );
    if (valid.length) draft[kind] = Object.fromEntries(valid);
  }
  if (typeof value.outfit === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value.outfit)) draft.outfit = value.outfit;
  for (const [group, entries] of Object.entries(value.groups || {})) {
    if (group.endsWith('/curtains')) continue;
    if (!/^[mf]\/[a-zA-Z]+$/.test(group) || !Array.isArray(entries)) continue;
    const used = new Set();
    draft.groups[group] = [];
    for (const item of entries) {
      if (typeof item?.id !== 'string' || !/^[a-zA-Z0-9_.-]{0,80}$/.test(item.id) || used.has(item.id)) continue;
      used.add(item.id);
      const next = { id: item.id, hide: !!item.hide };
      if (typeof item.name === 'string' && item.name.trim()) next.name = item.name.trim().slice(0, 56);
      draft.groups[group].push(next);
    }
  }
  return draft;
}

let published = clean(sourceLayout);
let settings = clean(recorded());
export const current = () => copy(settings);
export function hidden(layout, group, id) {
  return layout.groups[group]?.find((row) => row.id === id)?.hide ??
    (group === 'f/set' && special.includes(id));
}
export function enabled(id, layout = settings) {
  return !hidden(layout, 'f/tabs', 'set') && !hidden(layout, 'f/set', id);
}
export function defaultSet() {
  return settings.outfit && enabled(settings.outfit) ? settings.outfit : null;
}
export function position(layout, group, ids, from, to) {
  const prev = layout.groups[group] || [];
  const list = ids.map((id) => prev.find((o) => o.id === id) || { id, hide: hidden(layout, group, id) });
  if (from < 0 || from >= list.length || to < 0 || to >= list.length) return;
  list.splice(to, 0, ...list.splice(from, 1));
  layout.groups[group] = [...list, ...prev.filter((o) => !ids.includes(o.id))];
}
function change(layout, group, id) {
  const rows = layout.groups[group] ??= [];
  const row = rows.find((o) => o.id === id);
  if (row) return row;
  const created = { id, hide: hidden(layout, group, id) };
  rows.push(created);
  return created;
}
export function serialise(layout) {
  return 'globalThis.wardrobeLayout = ' + JSON.stringify(clean(layout), null, 2)
    .replaceAll('<', '\\u003c') + ';\n';
}
const start = 'globalThis.wardrobeLayout = ';
const linked = () => Boolean(target);
const supportsFolder = () => typeof window.showDirectoryPicker === 'function';
let target, snapshot, saving = false;

function checkSource(text) {
  const content = text.trim();
  if (!content.startsWith(start) || !content.endsWith(';')) throw Error('Select the correct site folder.');
  const data = JSON.parse(content.slice(start.length, -1));
  if (Object.keys(data).some((key) => !['backgrounds', 'backdrop', 'curtains', 'angles', 'groups', 'factoryDefaults', 'defaults', 'look', 'outfit', 'room'].includes(key))
    || JSON.stringify(clean(data)) !== JSON.stringify(published)) {
    throw Error('Source has changed. Export the draft and reopen Studio.');
  }
}
export async function connect(directory) {
  if (!author) throw Error('Open Studio.html to edit this package.');
  const root = directory || await window.showDirectoryPicker({ mode: 'readwrite' });
  const assets = await root.getDirectoryHandle('assets');
  const studio = await assets.getDirectoryHandle('studio');
  const file = await studio.getFileHandle('layout.js');
  const text = await (await file.getFile()).text();
  checkSource(text);
  target = file;
  snapshot = text;
}
async function writeConfig(config) {
  const before = await (await target.getFile()).text();
  const verify = () => {
    if (before !== snapshot) throw Error('Source changed. Export the draft and reopen Studio.');
  };
  verify();
  checkSource(before);
  const code = serialise(config);
  const stream = await target.createWritable({ mode: 'exclusive' });
  try {
    if (await (await target.getFile()).text() !== before) throw Error('Source changed. Reopen Studio.');
    await stream.write(code);
    await stream.close();
  } catch (error) {
    await stream.abort().catch(() => {});
    throw error;
  }
  const after = await (await target.getFile()).text();
  if (after !== code) throw Error('Source verification failed. Export the draft.');
  snapshot = code;
  published = clean(config);
}
export function destination() {
  if (linked()) return 'Save to source';
  return supportsFolder() ? 'Save to folder' : 'Save as file';
}
export function exportLayout(config) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([serialise(config)], { type: 'text/javascript' }));
  link.download = 'layout.js';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export async function commit(draft, editing) {
  if (saving) throw Error('A save is already in progress.');
  saving = true;
  try {
    const config = clean(draft);
    if (!enabled(config.outfit, config)) delete config.outfit;
    if (config.look?.baseMode && !enabled(config.look.baseMode, config)) delete config.look;
    if (editing) {
      if (!author) throw Error('Author mode required.');
      if (!linked() && !supportsFolder()) exportLayout(config);
      else {
        if (!linked()) await connect();
        await writeConfig(config);
      }
      settings = config;
      if (linked()) globalThis.wardrobeLayout = copy(config);
      return linked();
    }
    let kept = false;
    try {
      localStorage.setItem(record, JSON.stringify({ base: revision, value: config }));
      kept = true;
    } catch {}
    settings = config;
    return kept;
  } finally {
    saving = false;
  }
}

export async function resetStudio() {
  const reset = factory();
  reset.factoryDefaults = true;
  await commit(reset, true);
  // Only the Studio namespace belongs to this action. Visitor choices use
  // a source revision guard and stay separate from the author session.
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix) && key !== record) localStorage.removeItem(key);
    }
  } catch {}
  return linked();
}

function node(tag, name, label) {
  const el = document.createElement(tag);
  el.className = name;
  if (label !== undefined) el.textContent = label;
  return el;
}
function tool(parent, label, description, action) {
  const b = node('button', '', label);
  b.type = 'button';
  b.title = description;
  b.setAttribute('aria-label', description);
  b.onclick = action;
  parent.append(b);
  return b;
}

export function layoutTools(dialog, editing, draw, context, restoreView) {
  const el = (name) => dialog.querySelector('.atelier-' + name);
  const tabs = el('tabs'), tiles = el('tiles'), note = el('status');
  const bar = node('div', 'layout-tools');
  el('footnote').prepend(bar);
  const draft = current();
  const original = new WeakMap();
  let focus, timer, dragging;
  const scenes = scenery(dialog, draft, editing);

  if (editing) {
    dialog.classList.add('layout-edit');
    const save = dialog.querySelector('[data-do="save"]');
    save.textContent = destination();
    el('title').querySelector('h2').textContent = 'Wardrobe Layout';
    note.textContent = 'Tap to hide · Double-click to rename · Drag to move';
    tool(bar, '↑', 'Move selected entry earlier', () => move(-1));
    tool(bar, '↓', 'Move selected entry later', () => move(1));
    tool(bar, 'Rename', 'Rename selected entry', () => rename(focus));
    tool(bar, 'Hide', 'Toggle visibility', () => toggle(focus));
    tool(bar, '☆', 'Set or clear the default women’s outfit', () => {
      if (focus?.group !== 'f/set') {
        note.textContent = 'Select an entry under Women’s Outfits first.';
        return;
      }
      cancel();
      if (draft.outfit === focus.id) delete draft.outfit;
      else {
        draft.outfit = focus.id;
        focus.row().hide = false;
        change(draft, 'f/tabs', 'set').hide = false;
      }
      note.textContent = draft.outfit ? 'Default outfit set' : 'Using the site default';
      redraw();
    });
    tool(bar, 'Export', 'Export assets/studio/layout.js', () => {
      if (timer) toggle(focus);
      exportLayout(draft);
      note.textContent = 'Replace assets/studio/layout.js to publish this layout.';
    });
    if (window.showDirectoryPicker) {
      const folder = tool(bar, target ? 'Linked' : 'Link folder', 'Select the site root to save directly', async () => {
        try {
          await connect();
          save.textContent = destination();
          folder.textContent = 'Linked';
          note.textContent = 'Save will update assets/studio/layout.js';
        } catch (error) {
          if (error.name !== 'AbortError') note.textContent = error.name === 'Error'
            ? error.message : 'Choose the folder containing index.html or use Export.';
        }
      });
    }
  }
  function cancel() {
    clearTimeout(timer);
    timer = null;
  }
  function redraw() {
    const scroll = tiles.scrollTop;
    draw();
    tiles.scrollTop = scroll;
  }
  function select(entry) {
    focus?.button.classList.remove('entry-focus');
    focus = entry;
    entry.button.classList.add('entry-focus');
  }
  function toggle(entry) {
    cancel();
    if (!entry) return;
    const row = entry.row();
    row.hide = !row.hide;
    if (draft.outfit && !enabled(draft.outfit, draft)) delete draft.outfit;
    select(entry);
    entry.button.classList.toggle('muted-choice', row.hide);
    entry.button.classList.toggle('default-choice', entry.group === 'f/set' && draft.outfit === entry.id);
    const indicator = entry.button.querySelector('.tab-switch');
    if (indicator) {
      indicator.textContent = row.hide ? '○' : '●';
      indicator.title = row.hide ? 'Show category' : 'Hide category';
    }
  }
  function rename(entry) {
    cancel();
    if (!entry) return;
    const name = window.prompt('Display name', entry.label);
    if (name == null) return;
    entry.row().name = name.trim().slice(0, 56);
    select(entry);
    redraw();
  }
  function move(offset, to) {
    cancel();
    if (!focus) return;
    const { button, group, id } = focus;
    const parent = button.parentElement;
    if (!parent) return;
    const all = Array.from(parent.children).filter((b) => !b.hidden);
    const from = all.indexOf(button);
    position(draft, group, all.map((b) => b.dataset.id ?? b.dataset.key), from, to ? all.indexOf(to) : from + offset);
    redraw();
    if (focus?.id === id) focus.button.scrollIntoView({ block: 'nearest' });
  }
  function decorate(parent, group, isTab) {
    const rows = draft.groups[group] || [];
    const children = Array.from(parent.querySelectorAll('button'));
    const idOf = (b) => isTab ? b.dataset.key : b.dataset.id;
    const rank = (b) => {
      const n = rows.findIndex((row) => row.id === idOf(b));
      return n < 0 ? rows.length : n;
    };
    // Record the original order before any edits, including single-item hides.
    if (isTab) children.sort((a, b) => Number(a.dataset.ordinal) - Number(b.dataset.ordinal));
    if (editing && children.length) {
      const ids = children.filter((b) => !b.hidden).map(idOf);
      if (!rows.length) position(draft, group, ids, 0, 0);
      else for (const id of ids) change(draft, group, id);
    }
    for (const button of children.sort((a, b) => rank(a) - rank(b))) {
      const id = idOf(button);
      if (!original.has(button)) original.set(button, { label: isTab ? button.textContent : button.title, click: button.onclick });
      const fallback = original.get(button);
      const label = rows.find((r) => r.id === id)?.name || fallback.label;
      const off = hidden(draft, group, id);
      if (isTab) button.textContent = label;
      else button.querySelector('span:last-child').textContent = label;
      button.title = label;
      button.setAttribute('aria-label', label);
      if (!editing && off) {
        if (isTab) button.hidden = true;
        else button.remove();
      } else parent.append(button);
      if (!editing) continue;
      button.classList.toggle('muted-choice', off);
      button.classList.toggle('default-choice', group === 'f/set' && draft.outfit === id);
      const entry = { id, label, button, group, row: () => change(draft, group, id) };
      if (focus && focus.id === id && focus.group === group) select(entry);
      if (isTab) {
        const eye = node('span', 'tab-switch', off ? '○' : '●');
        eye.title = off ? 'Show category' : 'Hide category';
        button.prepend(eye);
      }
      button.draggable = true;
      button.onclick = (event) => {
        if (timer && (entry.id !== focus?.id || entry.group !== focus?.group)) toggle(focus);
        cancel();
        select(entry);
        if (isTab && !event.target.closest('.tab-switch')) {
          fallback.click();
          return;
        }
        if (event.detail < 2) {
          entry.beforeClick = { hide: entry.row().hide, outfit: draft.outfit };
          timer = setTimeout(() => toggle(entry), 320);
        }
      };
      button.ondblclick = () => {
        if (entry.beforeClick) {
          entry.row().hide = entry.beforeClick.hide;
          draft.outfit = entry.beforeClick.outfit;
          delete entry.beforeClick;
        }
        rename(entry);
        redraw();
      };
      button.onkeydown = (e) => {
        select(entry);
        if (e.key === 'F2') rename(entry);
        else if (e.altKey && ['ArrowUp', 'ArrowDown'].includes(e.key)) move(e.key === 'ArrowUp' ? -1 : 1);
        else return;
        e.preventDefault();
      };
      button.ondragstart = (e) => {
        cancel();
        select(entry);
        dragging = group;
        e.dataTransfer.setData('text/plain', id);
      };
      button.ondragover = (e) => { if (dragging === group) e.preventDefault(); };
      button.ondrop = (e) => {
        e.preventDefault();
        if (dragging === group) move(0, button);
        dragging = null;
      };
      button.ondragend = () => { dragging = null; };
    }
  }
  return {
    draft, scenes,
    tabs() {
      const { sex, tab } = context();
      if (focus && ![sex + '/tabs', sex + '/' + tab].includes(focus.group)) {
        focus.button.classList.remove('entry-focus');
        focus = null;
      }
      decorate(tabs, sex + '/tabs', true);
      return Array.from(tabs.children).filter((b) => !b.hidden).map((b) => b.dataset.key);
    },
    tiles() {
      const { sex, tab } = context();
      decorate(tiles, sex + '/' + tab, false);
    },
    cancel,
    flush() { if (timer) toggle(focus); },
    reset() {
      cancel();
      focus?.button.classList.remove('entry-focus');
      focus = null;
      delete draft.outfit;
      const standard = factory();
      draft.groups = standard.groups;
      draft.backgrounds = standard.backgrounds;
      delete draft.backdrop;
      scenes.enter(true);
      restoreView();
      note.textContent = 'Factory layout restored · Save to keep';
    },
  };
}
