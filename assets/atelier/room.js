import {piecesByTab,partName,standalone,available,people,profiles,member,native,hairOptions,collection,firstWoman,tailoredParts,selector} from './faculty.js';
import {asPerson,asOutfit} from './catalog.js';
import {extras,outfit,normalize,categories,styles,names,shoes,resolveLook,resolvePreset} from './catalog.js';
import {defaults as studio,prefix} from '../preferences.js';
const storageKey = prefix+'look';
const src = (file) => new URL(file, import.meta.url).href;
const delay = (t) => new Promise((done) => setTimeout(done, t));
const nextFrame = () => new Promise((done) => requestAnimationFrame(done));
const same = (a, b) => [...Object.keys(categories),...Object.values(piecesByTab),"model","uniform"].every((key) => a[key] === b[key]);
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
  const ready = Promise.all(
    [0, 46, ...spans.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))].map(
      async (k) => {
        const img = get(k);
        try {
          await img.decode();
          if (k === 0) paint(0);
        } catch {}
      }
    )
  );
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
    if (reduce.matches) return change();
    await ready;
    await run(...spans[0]);
    const canCover = paint(46);
    layer.parentElement.classList.toggle('covered', !canCover);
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
    }
  };
}

export function fittingRoom({ button, chosen, load, runtime, canvas, reduce, change, before, after }) {
  let index = new Map([[chosen.id, chosen]]),
    loading,
    live = outfit(chosen),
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
  const resolve=look=>resolveLook(look,index);
  async function apply(look) {
    look=normalize(look,index);
    if (same(live, look)) return;
    if (!(await change(resolve(look)))) throw Error('Unable to fit look');
    live = { ...look };
  }
  function store() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(live));
      return true;
    } catch {
      return false;
    }
  }
  const preset=()=>resolvePreset(studio,index,chosen);
  async function restore() {
    let stored;
    try {
      stored = JSON.parse(localStorage.getItem(storageKey));
    } catch {}
    if(!stored){
      try{await catalog();await apply(preset())}catch{}
      return;
    }
    if(same(live,stored))return;
    try {
      await catalog();
      const fallback = outfit(chosen),
        restored = {};
      for (const [key, id] of Object.entries(stored)) {
        if (
          (['model','uniform','original','hair',...Object.values(piecesByTab)].includes(key)&&native(id))||
          (key === 'hair' && Object.hasOwn(styles, id)) ||
          Object.hasOwn(extras[key]||{},id) || (key === 'shoes' && ['classic','barefoot'].includes(id)) ||
          index.get(id)?.slots.includes(key)
        )
          restored[key] = id;
      }
      for (const key of required) restored[key] ??= fallback[key];
      await apply(restored);
      if (!same(stored, restored)) store();
    } catch {}
  }
  async function open() {
    if (dialog || !before()) return;
    const baseline = { ...live },
      parent = canvas.parentElement,
      anchor = canvas.nextSibling;
    const previous = [runtime.rotation, runtime.tilt, runtime.roll];
    let sex=collection(live),tab = initialTab,
      busy = false;
    dialog = document.createElement('dialog');
    dialog.className = 'fitting-room';
    dialog.setAttribute('aria-label', 'Wardrobe Room');
    dialog.innerHTML = `<div class="atelier-layout">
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
    const tabs = el('tabs'),
      tiles = el('tiles'),
      status = el('status'),
      stage = el('stage'),
      silk = el('silk');
    document.body.append(dialog);
    document.documentElement.classList.add('fitting-open');
    silk.before(canvas);
    dialog.showModal();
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
    const transition = curtains(silk, reduce);
    const observer = new ResizeObserver(() => runtime.resized());
    observer.observe(stage);
    let pan = null,dragAt=0;
    stage.onpointerdown = (e) => {
      if (busy) return;
      pan = e.clientX;dragAt=e.timeStamp-10;
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = (e) => {
      if (pan === null) return;
      const cap=+studio.turnLimit>0?Math.max(0,e.timeStamp-dragAt)*Number(studio.turnLimit)/1000:Infinity;dragAt=e.timeStamp;runtime.rotateBy(Math.max(-cap,Math.min(cap,(e.clientX-pan)*.62)));
      pan = e.clientX;
    };
    stage.onlostpointercapture = () => (pan = null);
    stage.ondblclick = () => runtime.setRotation(0);
    const previousChoice={m:'graduate-student',f:firstWoman};
    const chooseCollection=selector(el('title'),value=>{
      if(busy||value===sex)return;
      previousChoice[sex]=live.model||'scholar';
      sex=value;
      if(sex==='m'&&tab==='legwear')tab='set';
      if(member(live.model).sex!==value)void dress(asPerson(live,previousChoice[value],index));else draw();
    });
    function mark(){
      chooseCollection(sex);
      for(const child of tiles.querySelectorAll('button')){
        const id=child.dataset.id;
        let selected=false;
        if(tab==='set') selected=native(id)?live.uniform===id:!live.uniform&&live.top===id&&live.bottom===id;
        else if(tab==='model')selected=(live.model||'scholar')===id;
        else if(piecesByTab[tab]&&(live[piecesByTab[tab]]||live.uniform))selected=(live[piecesByTab[tab]]||live.uniform)===id;
        else selected=(live[tab]||'')===id&&!(live.uniform&&tailoredParts.includes(tab));
        child.setAttribute('aria-pressed',String(selected));
      }
    }
    function draw() {
      for(const child of tabs.children){
        const key=child.dataset.key;
        child.hidden=sex==='m'&&key==='legwear'||sex==='f'&&tailoredParts.includes(key)&&!piecesByTab[key]&&key!==tab;
        child.setAttribute('aria-pressed', String(key===tab));
      }
      tiles.replaceChildren();
      function item(id, label, image) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.id = id;
        b.title = label;
        if (image) {
          const pic = new Image();
          pic.alt = '';
          pic.decoding = 'async';pic.loading='lazy';
          pic.src = src('items/' + image + '.webp?v=' + '193');
          b.append(pic);
        } else {
          const icon = document.createElement('i');
          icon.textContent = '∅';
          icon.ariaHidden = 'true';
          b.append(icon);
        }
        const span = document.createElement('span');
        span.textContent = label;
        b.append(span);
        b.onclick = () => {
          if(tab==='model'){void dress(asPerson(live,id,index));return}
          if(tab==='set'&&member(live.model).sex!==member(id).sex)return;
          if(piecesByTab[tab]&&native(id)){void dress(standalone(live,tab,id,index));return}
          if(piecesByTab[tab]&&!id&&(live.uniform||live[piecesByTab[tab]])){const next={...live};delete next[piecesByTab[tab]];void dress(next);return}
          const next=tab==='set'?asOutfit(live,id,index):{...live,[tab]:id};
          if(tailoredParts.includes(tab)){
            if(live.uniform&&member(live.model).sex==='m')for(const [key,k] of Object.entries(piecesByTab))if(key!==tab&&available(live.uniform,key))next[k]??=live.uniform;
            delete next.uniform;delete next[piecesByTab[tab]];
          }
          if (!id) delete next[tab];
          if(tab==='top'){
            const base=outfit(index.get(id));
            for(const k of ['shirt','vest','tie','wrap','obi'])if(!live[k]||live[k]===live.top){
              if(base[k])next[k]=base[k];else delete next[k];
            }
          }
          if(['wrap','obi'].includes(tab)&&id&&!index.get(next.top).slots.includes('wrap')){
            next.top=id;next.wrap=next.obi=id;
          }
          if((tab==='shirt'||tab==='vest')&&id&&!index.get(next.top).slots.includes('shirt')){
            next.top=id;next.shirt=id;
          }
          if(tab==='tie'&&id&&!index.get(next.top).slots.includes('tie')&&!index.get(next.top).slots.includes('shirt')) {
            next.top=id; if(index.get(id).slots.includes('shirt'))next.shirt=id;
          }
          void dress(next);
        };
        tiles.append(b);
      }
      if(tab==='model'){
        for(const p of profiles)if(p.sex===sex)item(p.id,p.label,'portrait-'+p.id);
      }else if(tab==='hair'){
        item('', 'Original','portrait-'+(live.model||'scholar'));
        for(const p of hairOptions(live.model))item(p.id,p.label,'portrait-'+p.id);
        if(sex==='m')for(const [id,label] of Object.entries(styles))item(id,label,id+'-hair');
      } else if (tab !== 'set' && !required.includes(tab)&&!['shirt','wrap','obi'].includes(tab)) item('', ['skin','mood','earShape','legwear'].includes(tab)?'Original':'None');
      if(piecesByTab[tab]&&live[piecesByTab[tab]]&&required.includes(tab))item('','Use outfit');
      if (Object.hasOwn(extras,tab)){
        for(const [id,label] of Object.entries(extras[tab]))item(id,label,'detail-'+id);
      }
      if(sex==='m'&&tab==='shoes')item('barefoot','Bare feet','barefoot-shoes');
      if (sex==='m'&&tab === 'shoes') item('classic', shoes.classic, 'seminar-classic');
      if(piecesByTab[tab])for(const p of people)if(p.sex===sex&&available(p.id,tab))item(p.id,p.label,partName(p.id,tab));
      if(sex==='m'||['hat','eyes'].includes(tab))for (const o of index.values()) {
        if ((Object.hasOwn(extras,tab)&&tab!=='eyes') || (tab !== 'set' && !o.slots.includes(tab))) continue;
        if (tab === 'shoes' && o.id === 'doctoral') continue;
        const label=(tab==='shoes'&&shoes[o.id])||names[o.id]||o.label;
        item(o.id,label,o.id+'-'+tab);
      }
      if(tab==='set')for(const p of people)if(p.sex===sex)item(p.id,p.label,p.outfitOnly?p.id+'-set':'source-'+p.id);
      if(!tiles.childElementCount){const tip=document.createElement('p');tip.textContent='No separate pieces in this collection.';tip.style.cssText='grid-column:1/-1;color:#ffedcf';tiles.append(tip)}
      mark();
      tiles.scrollTop=0;
    }
    for (const [key, label] of Object.entries({model:"Avatars",...categories})) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.key = key;
      b.textContent = label;
      b.onclick = () => {
        if (!busy) {
          tab = key;
          draw();
        }
      };
      tabs.append(b);
    }
    function lock(value) {
      busy = value;
      dialog.setAttribute('aria-busy', String(value));
      for (const b of dialog.querySelectorAll('button')) b.disabled = value;
    }
    async function dress(next) {
      if (busy) return;
      lock(true);
      pan = null;
      status.textContent = '';
      let timer = setTimeout(() => (status.textContent = 'Fitting…'), 1650);
      try {
        await transition(async () => {
          const old=tiles.scrollTop,priorModel=live.model;
          await apply(next);
          if(tab==='model'||tab==='set'||tab==='hair'||next===baseline||next.model!==priorModel){
            if(next===baseline){sex=collection(live);tab='set'}
            draw();tiles.scrollTop=old;
          }else mark();
        });
        if (!reduce.matches && !runtime.paused) runtime.play('straighten', { duration: 1.88 });
      } catch {
        sex=collection(live);draw();status.textContent = 'Unable to change this item. Try again.';
      } finally {
        clearTimeout(timer);
        if (status.textContent === 'Fitting…') status.textContent = '';
        lock(false);
      }
    }
    async function close(save) {
      if (busy) return;
      lock(true);
      if (!save)
        try {
          await apply(baseline);
        } catch {
          status.textContent = 'Unable to restore. Try Back again.';
          lock(false);
          return;
        }
      if (save && !store()) button.title = 'Saved for this visit only';
      viewport?.removeEventListener('resize', fitViewport);
      viewport?.removeEventListener('scroll', fitViewport);
      window.removeEventListener('resize', fitViewport);
      observer.disconnect();
      runtime.fitting(false);
      runtime.play('idle');
      runtime.setRotation(previous[0]);
      runtime.setViewTilt(previous[1], previous[2]);
      parent.insertBefore(canvas, anchor);
      dialog.close();
      dialog.remove();
      dialog = null;
      document.documentElement.classList.remove('fitting-open');
      runtime.resized();
      after();
      button.focus({ preventScroll: true });
    }
    dialog.oncancel = (e) => {
      e.preventDefault();
      void close(false);
    };
    el('actions').onclick = (e) => {
      const act = e.target.closest('button')?.dataset.do;
      if (act === 'reset') void dress(baseline);
      if (act === 'back' || act === 'save') void close(act === 'save');
    };
    draw();
    try {
      await catalog();
      if (dialog) draw();
    } catch {
      if (dialog) status.textContent = 'Some outfits are unavailable.';
    }
  }
  button.addEventListener('click', open);
  canvas.addEventListener('outfit-reset', () => {
    live = outfit(chosen);
  });
  return {
    get look(){return {...live}},
    get active() {
      return !!dialog;
    },
    preload: () => catalog().catch(() => {}),
    restore,
    async defaults() {
      await catalog();await apply(preset());
      store();
    },
  };
}
