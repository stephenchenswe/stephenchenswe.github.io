import {editor} from './motions.js?v=777';
import { factoryDefaults } from '../studio/factory.js?v=777';
import { inspection } from './inspect.js?v=777';
import { isScene, sceneTabs } from './scenes.js?v=777';
import { customColour, isColourField } from './colour.js?v=777';
import { swatches, openPicker } from './picker.js?v=777';
import { layoutTools, commit, current, destination, defaultSet, enabled, hidden } from './layout.js?v=777';
import { gowns, ornaments } from './evening.js?v=777';
import { labels } from './labels.js?v=777';
import { books } from './catalog.js?v=777';
import { jewels, pattern, sandals, isSandal, stockings } from './faculty.js?v=777';
import {
  wearingSwim,
  automaticLayers,
  selectedPiece,
  dyes,
  palette,
  piecesByTab,
  partName,
  standalone,
  available,
  people,
  profiles,
  member,
  native,
  hairOptions,
  collection,
  firstWoman,
  tailoredParts,
  selector,
} from './faculty.js?v=777';
import { asPerson, asOutfit } from './catalog.js?v=777';
import {
  extras,
  outfit,
  normalize,
  categories,
  styles,
  names,
  shoes,
  resolveLook,
  resolvePreset,
} from './catalog.js?v=777';
import { defaults as studio, prefix, author as authorMode, revision } from '../preferences.js?v=777';
const storageKey = prefix + 'look';
const src = (file) => new URL(file, import.meta.url).href;
const delay = (t) => new Promise((done) => setTimeout(done, t));
const nextFrame = () => new Promise((done) => requestAnimationFrame(done));
const same = (a, b) =>
  [...Object.keys(categories), ...Object.values(piecesByTab), 'model', 'uniform', 'gown', 'baseMode', 'cape'].every(
    (key) => a[key] === b[key]
  );
const required = ['top', 'bottom', 'shoes'];
const initialTab = 'set';

function curtains(layer, reduce) {
  const images = new Map(),
    ctx = layer.getContext('2d');
  function get(k) {
    if (!images.has(k)) {
      const img = new Image();
      img.src = src('drape/' + k + '.webp');
      images.set(k, img);
    }
    return images.get(k);
  }
  function paint(k) {
    const image = get(k);
    if (!image.naturalWidth) return false;
    ctx.clearRect(0, 0, layer.width, layer.height);
    ctx.drawImage(image, 0, 0, layer.width, layer.height);
    return true;
  }
  const spans = [
    [33, 46],
    [66, 90],
  ];
  async function decode(k) {
    const img = get(k);
    try {
      await img.decode();
      if (k === 0) paint(0);
    } catch {}
  }
  // First paint and the closed frame are sufficient to start a transition.
  // Queue other frames two at a time, yielding between decodes.
  const ready = (async () => {
    await Promise.allSettled([decode(0), decode(46)]);
    if (reduce.matches) return;
    for (const [a, b] of spans)
      for (let i = a; i <= b && layer.isConnected; i += 2) {
        await nextFrame();
        await Promise.allSettled([decode(i), i < b ? decode(i + 1) : null]);
      }
  })();
  async function run(from, to) {
    let start = performance.now(),
      last = -1;
    do {
      const n = Math.min(to, from + Math.floor((performance.now() - start) * 0.03));
      if (n !== last) paint(n);
      last = n;
      if (n >= to) return;
      await nextFrame();
    } while (true);
  }
  return async (change) => {
    if (reduce.matches) {
      layer.parentElement.classList.add('covered');
      await decode(46);
      paint(46);
      try { return await change(); }
      finally { layer.parentElement.classList.remove('covered'); paint(0); }
    }
    layer.closest(".atelier-stage").classList.add("changing");
    await Promise.race([ready, delay(240)]);
    await run(...spans[0]);
    paint(46);
    layer.parentElement.classList.add('covered');
    try {
      const [result] = await Promise.all([
        change().then(
          () => null,
          (e) => e
        ),
        delay(2000 / 3),
      ]);
      if (result) throw result;
    } finally {
      layer.parentElement.classList.remove('covered');
      await run(...spans[1]);
      paint(0);
      layer.closest(".atelier-stage").classList.remove("changing");
    }
  };
}

// Resolve saved choices against the current manifest before creating a renderer.
function presetLook(index, chosen) {
  const state = current();
  const base = state.factoryDefaults ? factoryDefaults : studio;
  let look = resolvePreset({ ...base, ...state.defaults }, index, chosen);
  const source = state.look;
  if (source?.top && source.bottom && source.shoes && (!source.baseMode || enabled(source.baseMode))) {
    try {
      look = resolveLook(normalize(source, index), index).look;
    } catch {}
  }
  const id = defaultSet();
  if (!id) return look;
  try {
    const base = collection(look) === 'f' ? look : asPerson(look, firstWoman, index);
    return normalize(asOutfit(base, id, index), index);
  } catch {
    return look;
  }
}

export function firstLook(index, chosen, ignoreSaved = false) {
  if (!ignoreSaved && !authorMode)
    try {
      const cache = JSON.parse(localStorage.getItem(storageKey));
      const stored = cache?.revision === revision ? cache.value : null;
      if (stored && typeof stored === 'object') {
        const candidate = {};
        for (const [key, id] of Object.entries(stored)) {
          if (typeof id !== 'string') continue;
          if (
            (['model', 'uniform', 'original', 'hair', ...Object.values(piecesByTab)].includes(key) &&
              native(id)) ||
            (key === 'hair' && Object.hasOwn(styles, id)) ||
            (key === 'shoes' && ['classic', 'barefoot'].includes(id)) ||
            (key === 'shoePiece' && isSandal(id)) ||
            (id === 'none' && Object.values(piecesByTab).includes(key)) ||
            (isColourField(key) && customColour(id)) ||
            Object.hasOwn(extras[key] || {}, id) ||
            index.get(id)?.slots.includes(key)
          )
            candidate[key] = id;
        }
        if (candidate.baseMode && !enabled(candidate.baseMode)) delete candidate.baseMode;
        if (required.every((k) => candidate[k])) return resolveLook(normalize(candidate, index), index);
      }
    } catch {}
  return resolveLook(presetLook(index, chosen), index);
}

export function fittingRoom({
  button,
  author,
  chosen,
  initial,
  catalogIndex,
  load,
  runtime,
  canvas,
  reduce,
  change,
  before,
  after,
}) {
  let index = catalogIndex,
    loading,
    live = { ...initial.look },
    dialog = null;
  async function catalog() {
    if (index.size > 1) return;
    loading ??= load()
      .then(({ outfits }) => {
        for (const o of outfits)
          if (o.rig === chosen.rig && o.slots && o.sha256 && /^[a-z-]+[.]glb$/.test(o.file))
            index.set(o.id, o);
      })
      .finally(() => (loading = null));
    await loading;
  }
  const resolve = (look) => resolveLook(look, index);
  async function apply(look) {
    look = normalize(look, index);
    if (same(live, look)) return;
    if (!(await change(resolve(look)))) throw Error('Unable to fit look');
    live = { ...look };
  }
  function store() {
    try {
      if (!author) localStorage.setItem(storageKey, JSON.stringify({ revision, value: live }));
      return true;
    } catch {
      return false;
    }
  }
  const preset = () => presetLook(index, chosen);
  async function open(editing = false) {
    const motionMode=editing==='motions';
    if(motionMode&&!author)return false;
    if(motionMode)editing=false;
    if (dialog || !before() || (editing && !author)) return false;
    if (author) {
      try {
        await apply(preset());
      } catch (error) {
        // The layout editor must stay accessible even if a saved item is missing.
        if (!editing) throw error;
      }
    }
    performance.mark('portfolio-wardrobe-open');
    let baseline = { ...live },
      parent = canvas.parentElement,
      anchor = canvas.nextSibling;
    const previous = [runtime.rotation, runtime.tilt, runtime.roll];
    let sex = editing ? 'f' : collection(live),
      tab = initialTab,
      busy = false;
    dialog = document.createElement('dialog');
    dialog.className = 'fitting-room';
    dialog.setAttribute('aria-label', editing ? 'Wardrobe Layout' : 'Wardrobe Room');
    dialog.innerHTML = `<div class="atelier-layout">
      <button class="atelier-camera" aria-label="Camera mode" aria-pressed="false" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path d="M3 6.8h4L9 4h6l2 2.8h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.8a1 1 0 0 1 1-1Z"/>
          <circle cx="12" cy="13" r="4"/><path d="M18 10h1.5"/>
        </svg><span>Back</span>
      </button>
      <div class="atelier-stage">
        <div class="atelier-booth">
          <i class="atelier-post"></i><i class="atelier-floor"></i>
          <img class="atelier-ring" src="${src('drape/room.webp')}" alt="">
          <i class="atelier-shadow"></i>
          <canvas class="atelier-silk" width="840" height="1120"></canvas>
        </div>
      </div>
      <section class="atelier-panel" aria-label="Clothing">
        <div class="atelier-title"><i aria-hidden="true">✦</i><h2>Wardrobe Room</h2><i aria-hidden="true">✦</i></div>
        <div class="atelier-body"><div class="atelier-tabs" role="group" aria-label="Categories"></div>
          <div class="atelier-tiles" role="group" aria-label="Items"></div>
        </div>
        <div class="atelier-footnote"><span class="atelier-status" role="status"></span></div>
        <div class="atelier-actions"><button data-do="back">Back</button><button data-do="reset">Reset</button><button data-do="save">Save</button></div>
      </section></div>`;
    const el = (key) => dialog.querySelector('.atelier-' + key);
    let tabs = el('tabs'),
      tiles = el('tiles'),
      status = el('status'),
      stage = el('stage'),
      silk = el('silk');
    document.body.append(dialog);
    document.documentElement.classList.add('fitting-open');
    silk.before(canvas);
    dialog.showModal();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => performance.mark('portfolio-wardrobe-visible'))
    );
    // Keep actions within the visible viewport as mobile browser chrome changes.
    const viewport = window.visualViewport;
    function fitViewport() {
      if (!dialog) return;
      const height = Math.floor(viewport?.height || window.innerHeight);
      const width = Math.floor(viewport?.width || window.innerWidth);
      dialog.style.setProperty('--room-height', height + 'px');
      dialog.style.setProperty('--room-width', width + 'px');
      dialog.style.setProperty('--room-y', (viewport?.offsetTop || 0) + 'px');
      dialog.style.setProperty('--room-x', (viewport?.offsetLeft || 0) + 'px');
      dialog.dataset.layout = width <= height && width <= 820 ? 'phone' : height < 580 ? 'wide' : 'regular';
    }
    fitViewport();
    viewport?.addEventListener('resize', fitViewport);
    viewport?.addEventListener('scroll', fitViewport);
    window.addEventListener('resize', fitViewport);
    runtime.setViewTilt(0, 0);
    runtime.setRotation(0);
    runtime.play('idle');
    runtime.fitting(!reduce.matches);
    runtime.resized();
    const cover=author?curtains(silk,reduce):null;
    const transition=fn=>view.change(cover,fn);

    let picker;
    const view = inspection(stage, canvas, runtime, current().angles, () => busy||!!picker,reduce,author,{
      look:()=>({...live}),exit:()=>close(false,true),show:()=>el('camera').click(),
      async restore(saved){if(!saved)return;await catalog();await apply(saved);baseline={...live};sex=collection(live);view.setSex(member(live.model).sex);store();draw()},
      async swim(on){
        if(on)await catalog();
        const id=member(live.model).sex==='f'?'fellow-blossom':'shoreline';
        const next=on?normalize(asOutfit(live,id,index),index):live;
        if(on)delete next.gadget;
        if(!await change(resolve(next)))throw Error('Wardrobe unavailable');return on?id:true;
      }
    });
    const observer = new ResizeObserver(view.fit);
    observer.observe(stage);
    const ui = layoutTools(dialog, editing, draw, () => ({ sex, tab }), view.reset);
    const saved = swatches(prefix + (author ? 'author-' : '') + 'colours');
    el('camera').onclick=()=>{
      if(busy||picker)return;
      if(author)return view.camera();
      if(view.isCamera()){baseline={...live};view.camera();draw()}
    };
    if(!author){
      view.fit();
      dialog.querySelector('.world-exit').textContent='Menu'
    }
    if (author && !editing && !motionMode) {
      el('title').querySelector('h2').textContent = 'Default Outfit';
      dialog.querySelector('[data-do="save"]').textContent = destination();
    }
    const collections = {};
    const chooseCollection = selector(el('title'), (value) => {
      if (busy || picker || value === sex) return;
      view.reset();
      if (editing) {
        ui.flush();
        sex = value;
        tab = 'set';
        draw();
        return;
      }
      collections[sex] = { ...live };
      sex = value;
      if (
        (sex === 'm' && tab === 'legwear') ||
        (sex === 'f' && ['wrap', 'obi', 'shirt', 'vest'].includes(tab))
      )
        tab = 'set';
      const restored = collections[value];
      if (restored) void dress({ ...restored });
      else void dress(asPerson(live, sex === 'f' ? firstWoman : 'graduate-student', index));
    });
    function mark() {
      chooseCollection(sex);
      if (editing || isScene(tab)) return;
      for (const child of tiles.querySelectorAll('button')) {
        const id = child.dataset.id;
        let selected = false;
        if (isColourField(tab) && id === 'custom') {
          selected = !!customColour(live[tab]);
          const pick = customColour(live[tab]) || customColour(saved.last(sex, tab));
          child.querySelector('i').style.background = pick ? '#' + pick.hex : '';
        } else if (tab === 'set' && sex === 'f') {
          const outer = Object.values(piecesByTab).some((k) => live[k]);
          selected = live.baseMode ? live.baseMode === id : live.gown ? live.gown === id : live.uniform === id && !outer;
        } else if (tab === 'scarf' && live.cape) selected = id === live.cape;
        else if (live.gown && ['top', 'bottom'].includes(tab)) selected = false;
        else if (sex === 'f' && piecesByTab[tab])
          selected =
            !(['top', 'bottom'].includes(tab) && wearingSwim(live)) && selectedPiece(live, tab) === id;
        else if (tab === 'set')
          selected = native(id)
            ? live.uniform === id
            : !live.uniform && live.top === id && live.bottom === id;
        else if (tab === 'books' || tab === 'gadget') {
          const choice = books.has(live.gadget) === (tab === 'books') ? live.gadget : '';
          selected = (choice || '') === id;
        } else if (tab === 'model') selected = (live.model || 'scholar') === id;
        else if (piecesByTab[tab] && (live[piecesByTab[tab]] || live.uniform))
          selected = (live[piecesByTab[tab]] || live.uniform) === id;
        else selected = (live[tab] || '') === id && !(live.uniform && tailoredParts.includes(tab));
        child.setAttribute('aria-pressed', String(selected));
      }
    }
    const remembered=new Map();
    let lastGrid;
    function draw() {
      if(!dialog||motionMode)return;
      const scroll=tabs.scrollTop;
      if(lastGrid)remembered.set(lastGrid,tiles.scrollTop);
      drawItems();view.setSex(member(live.model).sex);
      lastGrid=sex+'/'+tab;tiles.scrollTop=remembered.get(lastGrid)||0;tabs.scrollTop=scroll;
    }
    function drawItems(){
      for (const child of tabs.children) {
        const key = child.dataset.key;
        child.hidden =
          (sex === 'm' && key === 'legwear') ||
          (sex === 'f' && tailoredParts.includes(key) && !piecesByTab[key] && key !== tab);
        child.setAttribute('aria-pressed', String(key === tab));
      }
      const visibleTabs = ui.tabs();
      if (!visibleTabs.includes(tab)) {
        tab = visibleTabs[0] || '';
        for (const child of tabs.children) child.setAttribute('aria-pressed', String(child.dataset.key === tab));
      }
      tiles.replaceChildren();
      tiles.classList.remove('scene-grid');
      if (!tab) {
        status.textContent = 'No categories are visible.';
        return;
      }
      tiles.dataset.category = tab;
      if (isScene(tab)) {
        ui.scenes.render(tab, b => editColour('backgrounds', b));
        chooseCollection(sex);
        tiles.scrollTop = 0;
        status.textContent = editing ? 'Select one or more' : '';
        return;
      }
      if (status.textContent === 'Select one or more' || status.textContent === 'Click to fix · Tick to shuffle')
        status.textContent = editing ? 'Tap to hide · Double-click to rename · Drag to move' : '';
      function item(id, label, image) {
        if (!editing && hidden(ui.draft, sex + '/' + tab, id)) return;
        if (tab !== 'set' && tab !== 'hair' && tab !== 'model') label = labels[tab]?.[id] || label;
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.id = id;
        b.setAttribute('aria-label', label);
        b.setAttribute('aria-label', label);
        if (tab === 'hairColor' || tab === 'skin') {
          const sample = document.createElement('i');
          sample.className = 'colour-chip';
          sample.setAttribute('aria-hidden', 'true');
          if (id === 'custom') {
            sample.classList.add('wheel-icon');
            const pick = customColour(live[tab] || '') || customColour(saved.last(sex, tab));
            if (pick) sample.style.background = '#' + pick.hex;
          } else if (id) sample.style.setProperty('--sample', '#' + (tab === 'hairColor' ? dyes : palette)[id]);
          else sample.classList.add('natural');
          b.append(sample);
        } else if (image) {
          const pic = new Image();
          pic.alt = '';
          pic.decoding = 'async';
          pic.loading = 'lazy';
          const vector =
            ['crystal-fringe', 'silver-cross', 'ribbon-wrap', 'rose-knot', 'pave-curve'].includes(id) ||
            stockings.includes(id) || ['underwear', 'no-outfit', 'lace-cape'].includes(id);
          pic.src = src('items/' + image + (vector ? '.svg' : '.webp') + '?v=777');
          b.append(pic);
        } else {
          const icon = document.createElement('i');
          icon.textContent = '∅';
          icon.ariaHidden = 'true';
          b.append(icon);
        }
        const span = document.createElement('span');
        span.textContent = label;b.title=label;
        b.append(span);
        b.onclick = () => {
          if (busy || picker) return;
          if (id === 'custom' && isColourField(tab)) {
            editColour(tab, b);
            return;
          }
          if (tab === 'scarf' && (id === 'lace-cape' || live.cape)) {
            const next = { ...live };
            delete next.cape;
            delete next.scarf;
            if (id === 'lace-cape') next.cape = id;
            else if (id) next.scarf = id;
            void dress(next);
            return;
          }
          if (tab === 'books' || tab === 'gadget') {
            if (!id && books.has(live.gadget) !== (tab === 'books')) return;
            const next = { ...live };
            if (id) next.gadget = id;
            else delete next.gadget;
            void dress(next);
            return;
          }
          if (tab === 'model') {
            view.reset();
            void dress(asPerson(live, id, index));
            return;
          }
          if (tab === 'set' && (Object.hasOwn(gowns, id) || Object.hasOwn(extras.baseMode, id))) {
            void dress(asOutfit(live, id, index));
            return;
          }
          if (tab === 'set' && member(live.model).sex !== member(id).sex) return;
          if (sex === 'f' && piecesByTab[tab] && (id === 'none' || (tab === 'shoes' && isSandal(id)))) {
            void dress(standalone(live, tab, id, index));
            return;
          }
          if (piecesByTab[tab] && native(id)) {
            void dress(standalone(live, tab, id, index));
            return;
          }
          if (piecesByTab[tab] && !id && (live.uniform || live[piecesByTab[tab]])) {
            const next = { ...live };
            delete next[piecesByTab[tab]];
            void dress(next);
            return;
          }
          const next = tab === 'set' ? asOutfit(live, id, index) : { ...live, [tab]: id };
          if (tailoredParts.includes(tab)) {
            if (live.uniform && member(live.model).sex === 'm')
              for (const [key, k] of Object.entries(piecesByTab))
                if (key !== tab && available(live.uniform, key)) next[k] ??= live.uniform;
            delete next.uniform;
            delete next[piecesByTab[tab]];
          }
          if (tab === 'hair' && id !== (live.hair || '')) delete next.hairColor;
          if (!id) delete next[tab];
          if (tab === 'top') {
            const base = outfit(index.get(id));
            for (const k of ['shirt', 'vest', 'tie', 'wrap', 'obi'])
              if (!live[k] || live[k] === live.top) {
                if (base[k]) next[k] = base[k];
                else delete next[k];
              }
          }
          if (['wrap', 'obi'].includes(tab) && id && !index.get(next.top).slots.includes('wrap')) {
            next.top = id;
            next.wrap = next.obi = id;
          }
          if ((tab === 'shirt' || tab === 'vest') && id && !index.get(next.top).slots.includes('shirt')) {
            next.top = id;
            next.shirt = id;
          }
          if (
            tab === 'tie' &&
            id &&
            !index.get(next.top).slots.includes('tie') &&
            !index.get(next.top).slots.includes('shirt')
          ) {
            next.top = id;
            if (index.get(id).slots.includes('shirt')) next.shirt = id;
          }
          void dress(next);
        };
        tiles.append(b);
      }
      if (isColourField(tab)) item('custom', 'Custom');
      if (tab === 'model') {
        for (const p of profiles) if (p.sex === sex) item(p.id, p.label, 'portrait-' + p.id);
      } else if (tab === 'hair') {
        const head = editing ? (sex === 'f' ? firstWoman : 'graduate-student') : live.model || 'scholar';
        const picture = (id) => (sex === 'm' ? 'hair-' : 'portrait-') + id;

        for (const p of hairOptions(head)) {
          if (!editing && sex === 'f' && p.id === head && live.hair !== head) continue;
          item(p.id, p.label, picture(p.id));
        }
      }
      if (tab === 'scarf' && sex === 'f' && (live.gown || editing))
        item('lace-cape', 'Lace Cape', 'detail-lace-cape');
      if (tab === 'set' && sex === 'f')
        for (const [id, name] of Object.entries(extras.baseMode)) item(id, name, 'detail-' + id);
      const fields = extras[tab === 'books' ? 'gadget' : tab];
      if (fields)
        for (const [id, label] of Object.entries(fields)) {
          if ((tab === 'books' || tab === 'gadget') && books.has(id) !== (tab === 'books')) continue;
          if (
            (tab === 'legwear' && id === 'bare') ||
            (tab === 'hat' && sex !== 'f' && Object.hasOwn(ornaments, id))
          )
            continue;
          if (jewels[tab] && Object.hasOwn(jewels[tab], id) !== (sex === 'f')) continue;
          item(id, label, 'detail-' + id);
        }
      if (sex === 'm' && tab === 'shoes') item('classic', shoes.classic, 'seminar-classic');
      if (piecesByTab[tab]) {
        const options = people.filter(
          (p) => p.sex === sex && available(p.id, tab) && pattern(p.id, tab) === p.id
        );
        if (sex === 'f' && tab === 'shoes') {
          const heels = Object.entries(sandals);
          // Leave ordinary shoes at both ends of the collection.
          for (let i = heels.length - 1; i >= 0; i--) {
            const [id, label] = heels[i];
            const position = Math.round(
              ((i + 1) * options.filter((p) => !p.heel).length) / (heels.length + 1)
            );
            options.splice(position, 0, { id, label, heel: true });
          }
        }
        for (const p of options)
          item(p.id, labels[tab]?.[p.id] || p.label, p.heel ? 'detail-' + p.id : partName(p.id, tab));
      }
      if (sex === 'm' || ['hat', 'eyes'].includes(tab))
        for (const o of index.values()) {
          if (
            (Object.hasOwn(extras, tab) && !['hat', 'eyes'].includes(tab)) ||
            (tab !== 'set' && !o.slots.includes(tab))
          )
            continue;
          if (tab === 'hat' && o.id === 'werewolf') continue;
          if (tab === 'shoes' && o.id === 'doctoral') continue;
          const label = (tab === 'shoes' && shoes[o.id]) || names[o.id] || o.label;
          item(o.id, label, o.id + '-' + tab);
        }
      if (tab === 'set' && sex === 'f')
        for (const [id, set] of Object.entries(gowns)) item(id, set.title, id + '-set');
      if (tab === 'set')
        for (const p of people)
          if (p.sex === sex) item(p.id, p.label, p.outfitOnly ? p.id + '-set' : 'source-' + p.id);
      // Reset and removal choices stay at the end, even after filtering.
      if (tab === 'hair') item('', 'Original', 'portrait-' + (editing ? (sex === 'f' ? firstWoman : 'graduate-student') : live.model || 'scholar'));
      else if (sex === 'f' && piecesByTab[tab]) {
        item('none', { top: 'No Top', bottom: 'No Bottoms', shoes: 'Bare Feet', tie: 'No Tie' }[tab]);
      } else if (tab === 'legwear') {
        item('', 'Original');
        item('bare', 'Bare Legs', 'detail-bare');
      } else if (
        tab !== 'model' &&
        tab !== 'set' &&
        !required.includes(tab) &&
        !['shirt', 'wrap', 'obi'].includes(tab)
      ) {
        item('', ['skin', 'hairColor', 'earShape'].includes(tab) ? 'Original' : 'None');
      }
      if (sex === 'm' && piecesByTab[tab] && live[piecesByTab[tab]] && required.includes(tab))
        item('', 'Use Outfit');
      if (sex === 'm' && tab === 'shoes') item('barefoot', 'Bare Feet', 'barefoot-shoes');
      ui.tiles();
      if (!tiles.childElementCount) {
        const tip = document.createElement('p');
        tip.textContent = 'No separate pieces in this collection.';
        tip.style.cssText = 'grid-column:1/-1;color:#ffedcf';
        tiles.append(tip);
      }
      mark();
      tiles.scrollTop = 0;
    }
    for (const [key, label] of Object.entries({ model: 'Avatars', ...categories, ...sceneTabs })) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.key = key;
      b.dataset.ordinal = tabs.children.length;
      b.textContent = label;
      b.onclick = () => {
        if (!busy) {
          ui.flush();
          tab = key;
          draw();
        }
      };
      tabs.append(b);
    }
    function editColour(field, button) {
      if (busy || picker || editing && field !== 'backgrounds') return;
      const background = field === 'backgrounds';
      const old = { ...live };
      const original = background ? ui.draft.backdrop : old[field];
      const initial = customColour(original) ? original : saved.last(sex, field);
      const choices = field === 'skin' ? palette : dyes;
      const base = choices[original] || (field === 'skin' ? 'f5cdba' : background ? 'd6c0ad' : '915236');
      picker = openPicker(el('panel'), {
        field, saved, base, initial, original, button,
        change: async (read) => {
          if (background) { ui.scenes.tint(read()); return; }
          view.release();
          await (async () => {
            const candidate = { ...old };
            const value = read();
            if (value) candidate[field] = value;
            else delete candidate[field];
            await apply(candidate);
          })();
        },
        finish: (save, id) => {
          if (save) {
            saved.remember(sex, field, id);
            if (background) ui.draft.backdrop = id;
          }
          picker = null;
          if (!background) mark();
          else ui.scenes.tint(ui.draft.backdrop);
        },
      });
    }
    function lock(value) {
      busy = value;
      dialog.setAttribute('aria-busy', String(value));
      for (const b of dialog.querySelectorAll('button')) b.disabled = value;
    }
    async function dress(next) {
      if (busy || picker) return;
      lock(true);
      view.release();
      status.textContent = '';
      try {
        await transition(async () => {
          const old = tiles.scrollTop,
            priorModel = live.model;
          await apply(next);
          if (
            tab === 'model' ||
            tab === 'set' ||
            tab === 'hair' ||
            next === baseline ||
            next.model !== priorModel
          ) {
            if (next === baseline) {
              sex = collection(live);
              tab = 'set';
            }
            draw();

          } else mark();
        });
        if (!reduce.matches && !runtime.paused && !['skin', 'hairColor'].includes(tab))
          runtime.play('straighten', { duration: 1.88 });
      } catch (error) {
        console.warn('Wardrobe', error);
        sex = collection(live);
        draw();
        status.textContent = 'Unable to change this item. Try again.';
      } finally {
        lock(false);
      }
    }
    async function close(save,exit=false) {
      if (busy || picker) return;
      if(!author&&!exit&&!save&&!view.system.entered){view.system.open();return}
      if(author&&view.isCamera())view.camera();
      if(exit&&view.isCamera()&&view.endTrip)await view.endTrip();
      if(!view.isCamera())view.reset();
      if(motionMode) runtime.play("idle");
      if (save) ui.flush();
      else ui.cancel();
      lock(true);
      if (save) {
        try {
          if (author && !editing && !motionMode) {
            ui.draft.look = { ...live };
            delete ui.draft.outfit;
          }
          const kept = await commit(ui.draft, author);
          if (author) window.studioNotice = kept ? 'Saved and verified in assets/studio/layout.js'
            : 'Exported layout.js. Replace assets/studio/layout.js to publish.';
          if (!kept) button.setAttribute('aria-description', 'Saved for this visit only');
        } catch (error) {
          status.textContent = error.name === 'AbortError' ? 'Save cancelled. Draft retained.'
            : error.name === 'Error' ? error.message : 'Cannot write layout.js. Use Export or link the site folder.';
          lock(false);
          return;
        }
      }
      // Restore from a neutral, full-body projection. A failed network request
      // must never keep the top-layer dialog or its pointer capture alive.
      if (!save || editing || motionMode) {
        const restore = editing && save ? preset() : baseline;
        try {
          if (!same(live, restore)) await transition(() => apply(restore));
        } catch (error) {
          await delay(120);
          try {
            await apply(restore);
          } catch {
            console.warn('Wardrobe restore deferred', error);
            button.setAttribute('aria-description', 'Could not reload the previous outfit. Reload to recover.');
          }
        }
      } else if (!author && !store()) button.setAttribute('aria-description', 'Saved for this visit only');
      if(!exit&&!author){
        if(save)baseline={...live};
        sex=collection(live);
        for(const k of Object.keys(collections))delete collections[k];
        lock(false);
        if(!view.isCamera())view.camera();view.system.enter();
        view.setSex(member(live.model).sex);
        return;
      }
      viewport?.removeEventListener('resize', fitViewport);
      viewport?.removeEventListener('scroll', fitViewport);
      window.removeEventListener('resize', fitViewport);
      view.dispose();

      observer.disconnect();
      runtime.fitting(false);
      runtime.play('idle');
      runtime.setRotation(previous[0]);
      runtime.setViewTilt(previous[1], previous[2]);
      parent.insertBefore(canvas, anchor?.parentElement === parent ? anchor : null);
      dialog.close();
      dialog.remove();
      dialog = null;
      document.documentElement.classList.remove('fitting-open');
      runtime.resized();
      after();
      if (!author) button.focus({ preventScroll: true });
    }
    dialog.oncancel = (e) => {
      e.preventDefault();
      if (picker) return picker.back();
      if(author&&view.isCamera())return view.camera();
      if(!view.closeStrip()){if(!author)view.system.handleEscape();else void close(false,view.isCamera())}
    };
    el('actions').onclick = (e) => {
      const act = e.target.closest('button')?.dataset.do;
      if (act === 'reset') {
        if (editing) {
          ui.reset();
          tab = initialTab;
          draw();
        } else {
          view.reset();
          void dress(baseline);
        }
      }
      if (act === 'back' || act === 'save') void close(act === 'save');
    };
    if(motionMode){
      await catalog();
      dialog.classList.add('motion-studio');
      editor(dialog,ui.draft,collection(live),async s=>{
        lock(true);
        try{await apply(asPerson(live,s==='f'?firstWoman:'graduate-student',index));view.reset()}
        finally{lock(false)}
      },runtime,()=>close(true),()=>close(false));
      status=dialog.querySelector('.atelier-status');
      view.fit();return true;
    }
    draw();
    try {
      await catalog();
      if (dialog) draw();
    } catch {
      if (dialog) status.textContent = 'Some outfits are unavailable.';
    }finally{if(!author&&dialog)view.system.ready()}
    return true;
  }
  button.addEventListener('click', () => open());
  canvas.addEventListener('outfit-reset', () => {
    live = { ...initial.look };
  });
  return {
    open,
    get look() {
      return { ...live };
    },
    get active() {
      return !!dialog;
    },
    preload: () => catalog().catch(() => {}),

    async defaults() {
      await catalog();
      await apply(preset());
      store();
    },
  };
}
