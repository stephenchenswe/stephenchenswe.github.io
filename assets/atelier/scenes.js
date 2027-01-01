import { customColour } from './colour.js?v=777';
export const rooms = [
  'Pearl Conservatory', 'Rose Atelier', 'Blue Porcelain', 'Green Tea', 'Star Gallery',
  'Wisteria Cloister', 'Champagne Suite', 'Snow Camellia', 'Coral Pavilion', 'Moon Library',
];
export const sceneTabs = { backgrounds: 'Background' };
const all = rooms.map((_, i) => i + 1);
const memory = new Map();
const source = path => new URL(path + '.webp?v=777', import.meta.url).href;
export const isScene = tab => Object.hasOwn(sceneTabs, tab);

export function options(pool, fallback) {
  const unique = new Set(Array.isArray(pool) ? pool : []);
  const list = all.filter(n => unique.has(n));
  return list.length ? list : [fallback];
}

// Each selected pool has its own draw order. A preview never consumes an entry.
export function drawOne(key, pool, random = Math.random) {
  if (pool.length < 2) return pool[0];
  const id = 'wardrobe.draw.v777.' + key + '.' + pool.join('-');
  let state = memory.get(id);
  try { state = JSON.parse(sessionStorage.getItem(id)) || state; } catch {}
  if (!Array.isArray(state?.bag) || !state.bag.every(n => pool.includes(n)) ||
      state.bag.length !== new Set(state.bag).size) state = { bag: [] };
  if (!state.bag.length) {
    const a = state.bag = pool.slice();
    for (let k = a.length - 1; k > 0; k--) {
      const j = Math.floor(random() * (k + 1));
      [a[k], a[j]] = [a[j], a[k]];
    }
    if (a.at(-1) === state.last) [a[0], a[a.length - 1]] = [a.at(-1), a[0]];
  }
  state.last = state.bag.pop();
  memory.set(id, state);
  try { sessionStorage.setItem(id, JSON.stringify(state)); } catch {}
  return state.last;
}

export function scenery(dialog, draft, editing) {
  const tiles = dialog.querySelector('.atelier-tiles');
  const visible = {};
  function preview(tab, n) {
    visible[tab] = n;
    dialog.style.setProperty('--wardrobe-scene', 'url("' + source('rooms/' + n) + '")');

  }
  function tint(value) {
    const choice = customColour(value);
    const swatch = tiles.querySelector('.tint-control');
    if (swatch) swatch.style.setProperty('--saved-tone', choice ? '#' + choice.hex : 'transparent');
    dialog.style.setProperty('--room-tint', choice
      ? '#' + choice.hex + Math.round(choice.amount * 255).toString(16).padStart(2, '0')
      : 'transparent');
  }
  function enter(reset = false) {
    tint(draft.backdrop);
    for (const key of Object.keys(sceneTabs)) {
      preview(key, editing || reset ? draft[key][0] : drawOne(key, draft[key]));
    }
  }
  enter();
  function render(tab, open) {
    const names = rooms;
    tiles.classList.add('scene-grid');
    const head = document.createElement('div');
    head.className = 'scene-pool';
    const info = document.createElement('span');
    const list = [];
    function mark() {
      const active = draft[tab];
      info.textContent = active.length === 1 ? 'Fixed · ' + names[active[0] - 1]
        : active.length + ' selected · Shuffle without repeats';
      list.forEach((b, n) => {
        b.setAttribute('aria-pressed', String(n ? active.includes(n) : active.length === all.length));
        b.classList.toggle('current-scene', n === visible[tab]);
      });
    }
    const random = document.createElement('button');
    random.type = 'button';
    random.textContent = 'Random';
    random.title = 'Select all ten, or return to the visible choice';
    random.onclick = () => {
      draft[tab] = draft[tab].length === 10 ? [visible[tab]] : all.slice();
      mark();
    };
    list.push(random);
    const tintButton = document.createElement('button');
    tintButton.className = 'tint-control';
    tintButton.textContent = 'Color';
    tintButton.type = 'button';
    tintButton.onclick = () => open(tintButton);
    head.append(info, tintButton, random);
    if(dialog.classList.contains('seaside')){
      const bay=document.createElement('button');bay.type='button';bay.textContent='3D';
      const choose=value=>dialog.dispatchEvent(new CustomEvent('shore-scenery',{detail:value}));
      bay.onclick=()=>choose(false);
      for(const b of [random,tintButton])b.addEventListener('click',()=>choose(true));
      head.append(bay)
    }
    tiles.append(head);
    tint(draft.backdrop);
    names.forEach((label, i) => {
      const number = i + 1;
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = String(number);
      b.setAttribute('aria-label', label);
      b.title = 'Preview ' + label + ' · tick the corner to add or remove';
      const pic = new Image();
      pic.alt = '';
      pic.decoding = 'async';
      pic.src = source('rooms/p' + number);
      const text = document.createElement('span');
      text.textContent = label;
      const tick = document.createElement('i');
      tick.className = 'scene-tick';
      tick.title = 'Include in rotation';
      b.append(pic, tick, text);
      b.onclick = e => {
        dialog.dispatchEvent(new CustomEvent('shore-scenery',{detail:true}));
        delete draft.backdrop;
        tint();
        const selected = draft[tab];
        if (e.target === tick || e.shiftKey || e.ctrlKey || e.metaKey || editing) {
          if (selected.includes(number)) {
            if (selected.length > 1) draft[tab] = selected.filter(id => id !== number);
          } else draft[tab] = options([...selected, number], number);
        } else draft[tab] = [number];
        preview(tab, draft[tab].includes(number) ? number : draft[tab][0]);
        mark();
      };
      list.push(b);
      tiles.append(b);
    });
    mark();
  }
  return { enter, render, tint };
}
