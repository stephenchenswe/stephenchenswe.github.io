import {allowed} from '../../atelier/motions.js?v=777';
import {current} from '../../atelier/layout.js?v=777';
import {member} from '../../atelier/faculty.js?v=777';
import { author, defaults as studio, remember, recall } from '../../preferences.js?v=777';
import { firstLook, fittingRoom } from '../../atelier/room.js?v=777';
import { lowerCorner } from './Algorithms/idle.js?v=777';
import { walker } from './Algorithms/walk.js?v=777';
import { figureTouchesPanel, intersection, stageScale, findPlace } from './Algorithms/layout.js?v=777';
import { addGlass } from './Algorithms/speech.js?v=777';
import { attachZoom } from './Algorithms/zoom.js?v=777';
import { assetJSON } from './Algorithms/assets.js?v=777';
import { createDeck } from './notebook.js?v=777';
import * as actions from './Animation/actions.js?v=777';
import { prepareRuntime } from './runtime.js?v=777';
import { viewport, isPhone } from '../../guide/layout.js?v=777';
import { yieldToPage } from '../../companion.js?v=777';
import {
  departure,
  bubbleReturn,
  prepareFilm,
  starlight,
  entrance,
  createPicker,
  warm,
} from './passage.js?v=777';

export async function prepare(host, scene, attempt) {
  const { panel, open, channel, header, overlayRoot, language, reduceMotion } = host;
  const { campus, viewTools } = scene;
  const { lines } = language;
  const manifest = (path) => assetJSON(new URL(path, import.meta.url), attempt);
  const [models, clothes, extension] = await Promise.all([
    manifest('Model/models.json?v=193'),
    manifest('Clothing/outfits.json?v=193'),
    manifest('../extensions/Clothing/outfits.json?v=193'),
    ]);
  const model = models.models.find(m => m.id === studio.model && m.rig === clothes.outfits[0].rig) || models.models[0];
  const chosen = clothes.outfits.find((o) => o.id === clothes.default);
  if (
    !model?.file || !/^[a-zA-Z0-9_-]+[.]vrm$/.test(model.file) ||
    chosen?.file !== 'design-a.glb' ||
    !model.rig ||
    model.rig !== chosen.rig ||
    !model.sha256 ||
    !chosen.sha256 ||
    !model.bytes ||
    !chosen.bytes ||
    !lines.welcome ||
    !actions.duration.wave ||
    !createDeck().next()?.text ||
    !viewTools.querySelector('.scholar-motion-select') ||
    !document.querySelector('link[href*="interface.css"]')?.sheet ||
    !document.querySelector('link[href*="portfolio.css"]')?.sheet
  )
    throw Error('Incomplete core');
  const scholar = document.createElement('aside');
  scholar.className = 'floating-scholar';
  scholar.dataset.frame = '0';
  scholar.setAttribute('aria-label', 'Stephen’s digital avatar');
  scholar.innerHTML = `<button class="scholar-character" type="button" aria-label="Interact with Stephen’s website character; left-drag to move; right-drag to rotate; Option-right-drag to tilt; mouse wheel to resize"><span class="scholar-figure" aria-hidden="true"><canvas class="scholar-canvas" hidden></canvas></span></button><div class="scholar-controls" hidden><button type="button" class="scholar-talk" aria-label="Open research conversation"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="scholar-ring-inner" cx="24" cy="24" r="17.1"/><circle class="scholar-ring-segments" cx="24" cy="24" r="21" pathLength="120"/><g class="scholar-control-symbol" transform="translate(12 12)"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H8l-5 3v-6a7.5 7.5 0 0 1-1-4.5A7.5 7.5 0 0 1 9.5 4h3a7.5 7.5 0 0 1 7.5 7.5Z"/><path d="M7 11h.01M11 11h.01M15 11h.01" stroke-width="2.6"/></g></svg></button><button type="button" class="scholar-action" aria-label="Character settings and wardrobe" aria-expanded="false"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="scholar-ring-inner" cx="24" cy="24" r="17.1"/><circle class="scholar-ring-segments" cx="24" cy="24" r="21" pathLength="120"/><g class="scholar-control-symbol" transform="translate(12 12)"><path d="M9.26 4.48L9.82 1.73L14.18 1.73L14.74 4.48L15.38 4.75L17.72 3.19L20.81 6.28L19.25 8.62L19.52 9.26L22.27 9.82L22.27 14.18L19.52 14.74L19.25 15.38L20.81 17.72L17.72 20.81L15.38 19.25L14.74 19.52L14.18 22.27L9.82 22.27L9.26 19.52L8.62 19.25L6.28 20.81L3.19 17.72L4.75 15.38L4.48 14.74L1.73 14.18L1.73 9.82L4.48 9.26L4.75 8.62L3.19 6.28L6.28 3.19L8.62 4.75Z M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7Z" fill="currentColor" fill-rule="evenodd" stroke="none"/></g></svg></button><button type="button" class="scholar-close" aria-label="Hide character"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="scholar-ring-inner" cx="24" cy="24" r="17.1"/><circle class="scholar-ring-segments" cx="24" cy="24" r="21" pathLength="120"/><g class="scholar-control-symbol" transform="translate(12 12)"><path d="m5.5 5.5 13 13M18.5 5.5 5.5 18.5" stroke-width="2.6"/></g></svg></button></div><div class="scholar-bubble" hidden><div class="scholar-bubble-copy" role="status" aria-live="polite"></div></div>`;
  const wardrobe = document.createElement('section');
  wardrobe.className = 'scholar-wardrobe';
  wardrobe.hidden = true;
  wardrobe.setAttribute('aria-label', 'Character settings');
  wardrobe.innerHTML =
    '<header><strong>Settings</strong><button type="button" class="wardrobe-close" aria-label="Close settings">×</button></header><p class="wardrobe-status" role="status"></p>';
  scholar.append(wardrobe);
  const restore = document.createElement('button');
  restore.type = 'button';
  restore.className = 'scholar-restore';
  restore.textContent = 'Show avatar';
  restore.hidden = true;
  const character = scholar.querySelector('.scholar-character'),
  bubble = scholar.querySelector('.scholar-bubble'),
  bubbleCopy = scholar.querySelector('.scholar-bubble-copy');
  scholar.hidden = true;
  restore.hidden = true;
  const menu = scholar.querySelector('.scholar-controls'),
  canvas = scholar.querySelector('canvas');

  const progress = (n) => {
    scholar.dataset.progress = String(n);
  };
  prepareFilm(canvas);
  progress(12);
  const catalogIndex = new Map([...clothes.outfits, ...extension.outfits]
    .filter(o => o.rig === chosen.rig && o.slots && o.sha256 && /^[a-z0-9-]+[.]glb$/.test(o.file))
    .map(o => [o.id, o]));
  const initial = firstLook(catalogIndex, chosen, attempt > 0);
  const runtime = await prepareRuntime(canvas, { model, chosen: initial, attempt }, progress);
  void Promise.resolve().then(() => warm(attempt)).catch (() => {});
  let bubbleTimer = 0,
  customPosition = null,
  drag = null,
  suppressClick = false,
  dismissed = false,
  transferring = false,
  transferEpoch = 0,
  avoidTimer = 0;
  let automaticMove = false;

  let chatReadyAt = 0,
  dockedByChat = false;

  const welcomeSessionKey = 'portfolio-welcome-sequence-v1';
  const hasWelcomeInSession = () => {
    try { return sessionStorage.getItem(welcomeSessionKey) === '1'; } catch { return false; }
  };
  let guideEngaged = !panel.hidden,
  welcomed = hasWelcomeInSession();

  let loading = false,
  selected = initial.id;

  const spells = [starlight];
  const chooseSpell = createPicker(spells);
  function syncAvatarVisibility() {
    const parked = dismissed && dockedByChat;
    scholar.hidden = dismissed && !parked;
    scholar.toggleAttribute('data-parked', parked);
    scholar.inert = dismissed || transferring;
    restore.hidden = !dismissed || dockedByChat || !runtime.ready;
    if (parked) canvas.style.opacity = '0';
    runtime.activate(!dismissed);
  }

  function dismiss(focus = false) {
    hideBubble();
    idle.cancel();
    toggleMenu(false);
    dismissed = true;
    runtime.play('idle');
    syncAvatarVisibility();
    if (focus) restore.focus({ preventScroll: true });
  }

  function arrive(returning = false, fromChat = false) {
    const done = () => {
      if (!panel.hidden) {
        if (isPhone()) void dockPhone();
        else scheduleAvoid();
      } else if (returning) say(lines.return, 'welcome');
      else autoWelcome();
    };
    if (!autoAction.checked || reduceMotion.matches || !magicEnabled() || !runtime.ready) {
      canvas.style.opacity = '1';
      done();
      return;
    }
    transferring = true;
    scholar.inert = true;
    scholar.dataset.magicStyle = 'starlight';
    scholar.dataset.passage = fromChat ? 'bubbles' : 'arrival';
    canvas.style.opacity = '0';
    runtime.cast(fromChat ? bubbleReturn : entrance, {
      direction: readBox(character).x < viewport().w / 2 ? 1 : -1,
      relocate() {},
      onPhase(phase) {
        scholar.dataset.magicPhase = phase;
      },
      finish() {
        canvas.style.opacity = '1';
        releasePassage();
        placeScholar();
        idle.reset();
        done();
      },
      });
  }

  function showAgain(focus = false) {
    if (!dismissed || transferring) return;
    hideBubble();
    const fromChat = dockedByChat;
    dockedByChat = false;
    if (focus) customPosition = null;
    dismissed = false;
    syncAvatarVisibility();
    placeScholar();
    idle.reset();
    arrive(true, fromChat);
    if (focus && !transferring) character.focus({ preventScroll: true });
  }

  async function dockPhone() {
    if (dismissed || transferring || drag || scholar.hidden || panel.hidden || !runtime.ready) return;
    if (loading) {
      scheduleAvoid();
      return;
    }
    hideBubble();
    toggleMenu(false);
    idle.cancel();
    dockedByChat = true;
    const finish = () => {
      releasePassage();
      dismiss();
      fittedViewport = '';
      if (panel.hidden || !isPhone()) showAgain();
    };
    if (!autoAction.checked || reduceMotion.matches || !magicEnabled()) {
      finish();
      return;
    }
    transferring = true;
    scholar.inert = true;
    scholar.dataset.magicStyle = 'bubbles';
    scholar.dataset.passage = 'dock';
    runtime.cast(departure, {
      departureOnly: true,
      direction: readBox(character).x < viewport().w / 2 ? 1 : -1,
      relocate() {},
      onPhase(phase) {
        scholar.dataset.magicPhase = phase;
      },
      finish,
      });
  }

  async function connectExtensions() {
    const root = new URL('../extensions/', import.meta.url);
    const queue = async () => {
      await yieldToPage(scene);
      while (transferring || loading || document.hidden) await new Promise((r) => setTimeout(r, 350));
    };
    async function effects() {
      const module = await import('../extensions/Magic/index.js?v=777');
      for (const item of module.spells) {
        await queue();
        try {
          const effect = await item.load();
          if (!effect.pose(0, 1).phase || !effect.duration) continue;
          if (spells.some((s) => s.id === item.id)) continue;

          const stage = document.createElement('div');
          stage.id = 'portfolio-overlays';
          const surface = document.createElement('canvas');
          stage.append(surface);
          const probe = await effect.prepare(surface);
          try {
            const t = effect.duration / 4;
            probe.draw(t, effect.pose(t, 1), { x: 80, y: 150, H: 110, grip: [102, 82], direction: 1 });
          } finally {
            probe.dispose();
          }
          spells.push(item);
          magic.add(new Option(item.label, item.id));
          if (studio.effect === item.id && magic.value === 'random') magic.value = item.id;
          magic.closest('.preferences').hidden = false;
          field('auto-move').closest('label').hidden = false;
          syncMagic();
        } catch {}
      }
    }
    async function music() {
      const { installMusic } = await import('../extensions/music.js?v=777');
      await installMusic(viewTools);
    }
    await Promise.allSettled([effects(), music()]);
  }
  const defaultZoom = Number(studio.size) / 100;
  const number = (key, value, min, max) => {
    const n = Number(recall(key, value));
    return Number.isFinite(n) && n >= min && n <= max ? n : Number(value);
  };
  let zoom = number('zoom', defaultZoom, .6, 2);
  try {
    const pos = JSON.parse(recall('position', 'null'));
    const v = viewport();
    if (pos && [pos.x, pos.y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)) customPosition = { x: pos.x * v.w,
      y: pos.y * v.h };
  } catch {}
  scholar.style.setProperty('--scholar-zoom', String(zoom));
  const actionChoices = actions.choices;
  wardrobe.append(viewTools);
  const updateScroll = settingsRail(wardrobe, viewTools);
  const field = (key) => viewTools.querySelector('.scholar-' + key);
  const fittingButton = field('fitting');
  const profile = /Macintosh|Mac OS X/.test(navigator.userAgent) ? 'mac' : 'win';
  runtime.setColorProfile(['Brightness', 'Saturation', 'Warmth'].map(k => Math.max(.8, Math.min(1.2, (Number(studio[profile + k]) ||
    100) / 100))));
  const autoAction = field('auto-action'),
  follow = field('mouse-follow'),
  magic = field('magic-type'),
  cast = field('cast');

  const magicEnabled = () => !!spells.length && field('magic-on').checked;
  magic.closest('.preferences').hidden = false;
  field('auto-move').closest('label').hidden = false;
  const wardrobeButton = scholar.querySelector('.scholar-action');
  magic.add(new Option('Random', 'random', true, true));
  magic.add(new Option(starlight.label, starlight.id));

  const syncMagic = () => {
    cast.disabled = !magicEnabled() || !autoAction.checked;
    if (runtime?.ready && !transferring) {
      scheduleAvoid();
    }
  };

  function updateAutomatic() {
    const off = !autoAction.checked;
    runtime.pause(off);
    for (const key of ['play-motion', 'motion-select']) field(key).disabled = off;
    if (off) {
      hideBubble();
      clearTimeout(avoidTimer);
      greetingExpires = 0;
    }
    syncMagic();
  }
  function defaults(saved = false) {
    autoAction.checked = !author && (saved ? recall('automatic', studio.autoAction) : studio.autoAction) === 'on';
    follow.checked = (saved ? recall('mouse', studio.mouseFollow) : studio.mouseFollow) === 'on';
    automaticMove = field('auto-move').checked = (saved ? recall('move', studio.autoMove) : studio.autoMove) === 'on';
    field('magic-on').checked = (saved ? recall('magic', studio.magic) : studio.magic) === 'on';
    magic.value = spells.some(s => s.id === studio.effect) ? studio.effect : 'random';
    syncMagic();
  }
  defaults(true);
  field('magic-on').addEventListener('change', () => {
    remember('magic', field('magic-on').checked ? 'on' : 'off');
    syncMagic();
    });
  autoAction.addEventListener('change', () => {
    remember('automatic', autoAction.checked ? 'on' : 'off');
    updateAutomatic();
    if (autoAction.checked) welcomed = true;
    });
  cast.addEventListener('click', () => {
    if (!magicEnabled() || !runtime?.ready || loading) return;
    if (!panel.hidden) open(false);
    toggleWardrobe(false);
    relocateTo(
      destination({
      manual: true,
      }),
      true
    );
    });
  const resetGaze = () => runtime?.setGaze(0, 0);
  follow.addEventListener('change', () => {
    remember('mouse', follow.checked ? 'on' : 'off');
    resetGaze()
    });
  window.addEventListener(
    'pointermove',
    (e) => {
    if (reduceMotion.matches || !follow.checked || !runtime?.ready || e.pointerType === 'touch') return;
    if (drag || transferring || dismissed || document.hidden || !wardrobe.hidden) {
      resetGaze();
      return;
    }
    const r = character.getBoundingClientRect();
    runtime.setGaze(
      (e.clientX - r.left - r.width / 2) / Math.max(180, innerWidth * 0.42),
      (e.clientY - r.top - r.height * 0.12) / Math.max(180, innerHeight * 0.48)
      );
    },
    {
    passive: true,
    }
  );
  document.addEventListener('pointerleave', resetGaze);
  window.addEventListener('blur', resetGaze);
  viewTools
    .querySelector('.scholar-light')
    .addEventListener('input', (e) => runtime?.setLighting?.(Number(e.target.value) / 100));
  const qualityInput = viewTools.querySelector('.scholar-quality');
  qualityInput.addEventListener('change', () => runtime?.setQuality?.(qualityInput.value));
  const tiltInput = viewTools.querySelector('.scholar-tilt'),
  rollInput = viewTools.querySelector('.scholar-roll');
  tiltInput.addEventListener('input', () => {
    runtime?.setTilt(Number(tiltInput.value));
    syncRotation();
    });
  rollInput.addEventListener('input', () => {
    runtime?.setRoll(Number(rollInput.value));
    syncRotation();
    });
  const rotationInput = viewTools.querySelector('.scholar-rotation'),
  sizeInput = viewTools.querySelector('.scholar-size'),
  motionSelect = viewTools.querySelector('.scholar-motion-select');
  for (const [value, label] of actionChoices) {
    const o = document.createElement('option');
    o.value = value;
    o.textContent = label;
    motionSelect.append(o);
  }
  function restoreView() {
    runtime.setRotation(+studio.rotation);
    runtime.setViewTilt(+studio.tilt, +studio.roll);
    field('light').value = studio.light;
    runtime.setLighting(+studio.light / 100);
    qualityInput.value = studio.quality;
    runtime.setQuality(studio.quality);
    motionSelect.value = studio.action;
    sizeInput.value = studio.size;
    syncRotation();
  }
  restoreView();
  field('light').value = number('light', studio.light, +field('light').min, +field('light').max);
  runtime.setLighting(+field('light').value / 100);
  const quality = recall('quality', studio.quality);
  if ([...qualityInput.options].some(o => o.value === quality)) qualityInput.value = quality;
  runtime.setQuality(location.hash==="#campus"?"native":qualityInput.value);
  sizeInput.value = Math.round(zoom * 100);
  runtime.setRotation(number('rotation', studio.rotation, -360, 360));
  runtime.setViewTilt(number('tilt', studio.tilt, -90, 90), number('roll', studio.roll, -180, 180));
  syncRotation();
  function rememberView() {
    for (const [key, input] of Object.entries({ rotation: rotationInput, tilt: tiltInput, roll: rollInput,
      light: field('light'), quality: qualityInput })) remember(key, input.value);
  }
  for (const input of [rotationInput, tiltInput, rollInput, field('light'), qualityInput]) input.addEventListener('change',
    rememberView);
  function syncRotation() {
    if (runtime?.ready) {
      rotationInput.value = Math.round(runtime.rotation) % 360;
      tiltInput.value = Math.round(runtime.tilt || 0);
      rollInput.value = Math.round(runtime.roll || 0);
      viewTools.refresh();
    }
  }

  function setZoom(value) {
    if (transferring) return;
    const r = scholar.getBoundingClientRect(),
    v = viewport();
    const prev = Number(scholar.style.getPropertyValue('--scholar-zoom')) || 1,
    baseW = r.width / prev,
    baseH = r.height / prev;
    const max = Math.min(2, (v.w - 24) / baseW, (v.h - 24) / baseH);
    zoom = Math.max(0.6, Math.min(max, value));
    fittedViewport = '';
    scholar.style.setProperty('--scholar-zoom', String(zoom));
    sizeInput.value = Math.round(zoom * 100);
    remember('zoom', String(zoom));
    viewTools.refresh();
    if (customPosition) {
      const next = scholar.getBoundingClientRect();
      customPosition = {
        x: r.right - next.width,
        y: r.bottom - next.height,
      };
    }
    hideBubble();

    placeScholar();
    scheduleAvoid();
  }
  const preview = document.createElement('button');
  preview.type = 'button';
  preview.className = 'turn-preview';
  preview.textContent = 'Turn 360°';
  preview.setAttribute('aria-pressed', 'false');
  rotationInput.closest('label').after(preview);
  let orbit = 0;
  function cancelOrbit() {
    if (orbit) cancelAnimationFrame(orbit);
    orbit = 0;
    preview.textContent = 'Turn 360°';
    preview.setAttribute('aria-pressed', 'false');
  }
  preview.addEventListener('click', () => {
    if (orbit) return cancelOrbit();
    if (loading || transferring || !runtime?.ready) return;
    const start = runtime.rotation;
    let elapsed = 0,
    previous = 0;
    preview.textContent = 'Stop turn';
    preview.setAttribute('aria-pressed', 'true');
    function rotate(now) {
      if (document.hidden || wardrobe.hidden || loading || transferring || dismissed || drag)
        return cancelOrbit();
      if (previous) elapsed += Math.min(90, now - previous);
      previous = now;
      const u = Math.min(1, elapsed / 9400);

      runtime.setRotation(start + 360 * (u - Math.sin(u * 2 * Math.PI) / (2 * Math.PI)));
      syncRotation();
      if (u >= 1) {
        runtime.setRotation(start);
        syncRotation();
        cancelOrbit();
        return;
      }
      orbit = requestAnimationFrame(rotate);
    }
    orbit = requestAnimationFrame(rotate);
    });
  rotationInput.addEventListener('input', () => {
    cancelOrbit();
    runtime?.setRotation(Number(rotationInput.value));
    });
  sizeInput.addEventListener('input', () => setZoom(Number(sizeInput.value) / 100));
  field('reset-view').addEventListener('click', async () => {
    cancelOrbit();
    if (transferring) return;
    const home = lowerCorner(viewport(), readBox(scholar), false);
    defaults();
    remember('magic', studio.magic);
    remember('mouse', studio.mouseFollow);
    remember('move', studio.autoMove);
    remember('automatic', studio.autoAction);
    updateAutomatic();
    campus.reset();
    resetGaze();
    restoreView();
    runtime?.play('idle');
    syncRotation();
    setZoom(defaultZoom);
    rememberView();
    remember('position', 'null');
    const corner = lowerCorner(viewport(), readBox(scholar), false);
    await room.defaults().catch (() => {});
    if (customPosition && Math.hypot(home.x - customPosition.x, home.y - customPosition.y) > 3) {
      toggleWardrobe(false);
      if (magicEnabled() && !reduceMotion.matches) relocateTo(corner, true);
      else customPosition = null;
    }
    placeScholar();
    });
  field('auto-move').addEventListener('change', (e) => {
    automaticMove = e.target.checked;
    remember('move', automaticMove ? 'on' : 'off');

    scheduleAvoid();
    });
  field('play-motion').addEventListener('click', () => {
    if (!runtime?.ready || loading) return;
    if(transferring)return;
    if(motionSelect.value.startsWith('maid-')){toggleWardrobe(false);runtime.play(motionSelect.value,{manual:true});return}
    if(!autoAction.checked)return;
    toggleWardrobe(false);
    const key = motionSelect.value;
    playSelectedAction(key);
    if (key !== 'idle')
      showCloud(
      key === 'wave' ? language.pick('salutation') : noteDeck.forGesture(key).text,
      7200,
      false,
      true
    );
    });

  let menuTimer = 0;

  function toggleMenu(value) {
    clearTimeout(menuTimer);
    menu.hidden = !value;
    if (!value) {
      if (!wardrobe.hidden) toggleWardrobe(false);
      return;
    }

    menuTimer = setTimeout(() => {
      if (menu.contains(document.activeElement)) character.focus({ preventScroll: true });
      menu.hidden = true;
      scheduleAvoid();
      }, 7000);
  }
  function clamp(n, min, max) {
    return Math.max(min, Math.min(Math.max(min, max), n));
  }
  function placeScholar() {
    const v = viewport(),
    gap = 8;
    if (dismissed || scholar.hidden) {
      toggleMenu(false);

      return;
    }
    if (!transferring) {
      fitStage();
      const r = scholar.getBoundingClientRect();
      const { x, y } =
        customPosition ??
      lowerCorner(
        v,
        {
        w: r.width,
        h: r.height,
        },
        false
      );
      scholar.style.left = clamp(x, v.x + gap, v.x + v.w - r.width - gap) + 'px';
      scholar.style.top = clamp(y, v.y + gap, v.y + v.h - r.height - gap) + 'px';
    }
    placeBubble();
    placeWardrobe();
  }

  function boxOf(r) {
    return {
      x: r.left,
      y: r.top,
      w: r.width,
      h: r.height,
    };
  }

  function textObstacles(v) {
    const boxes = [];
    const range = document.createRange();
    for (const root of document.querySelectorAll('main, footer, .top')) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (!n.textContent.trim()) continue;
        const el = n.parentElement;
        if (!el || el.closest('.research-guide,script,style,[hidden],.guide-sr')) continue;
        const er = el.getBoundingClientRect();
        if (
          er.bottom < v.y ||
          er.top > v.y + v.h ||
          er.right < v.x ||
          er.left > v.x + v.w ||
          !er.width ||
          !er.height ||
          getComputedStyle(el).visibility === 'hidden'
        )
          continue;
        range.selectNodeContents(n);
        for (const rr of range.getClientRects()) {
          if (rr.width && rr.height && rr.bottom > v.y && rr.top < v.y + v.h) boxes.push(boxOf(rr));
        }
      }
    }
    return boxes;
  }
  const glass = addGlass(bubble),
  noteDeck = createDeck();

  const readBox = (el) => boxOf(el.getBoundingClientRect());
  const headerEdge = () => Math.max(0, header.getBoundingClientRect().bottom);
  const chatBox = () => (panel.hidden ? null : readBox(panel));

  let fittedViewport = '';

  function fitStage() {
    if (scholar.hidden) return;
    const v = viewport();
    const sizeKey = [v.w, v.h, zoom].join('/');
    if (sizeKey === fittedViewport) return;
    fittedViewport = sizeKey;
    const style = getComputedStyle(scholar),
    rail = parseFloat(style.getPropertyValue('--scholar-rail-reserve')) || 20;
    const applied = parseFloat(scholar.style.getPropertyValue('--scholar-zoom')) || 1;
    const base = scholar.getBoundingClientRect().height / applied;
    const size = stageScale(v, null, base, rail, zoom, headerEdge());
    if (Math.abs(size - applied) > 0.0001) scholar.style.setProperty('--scholar-zoom', String(size));
  }

  function readingMap(v) {
    const boxes = textObstacles(v);
    for (const el of document.querySelectorAll(
      'main img:not(.campus-art),main video:not(.campus-motion),main canvas:not(.campus-air,.campus-water),main svg,main input,main button,main .btn,main summary,.top'
      )) {
      if (el.closest('.campus-folded,.campus-minimize')) continue;
      const o = readBox(el);
      if (o.w && o.h && o.y < v.y + v.h && o.y + o.h > v.y)
        boxes.push({
        ...o,
        weight: el.matches('.hero-portrait img') ? 0.45 : 1.8,
        });
    }
    return boxes;
  }

  function destination({ manual = false, note = null, near = false, anchor = null, side, obstacles } = {}) {
    const r = readBox(scholar),
    v = viewport(),
    chat = chatBox();
    return findPlace({
      v,
      header: headerEdge(),
      size: {
        w: r.w,
        h: r.h,
      },
      rail: r.w - character.getBoundingClientRect().width,
      obstacles: obstacles || readingMap(v),
      anchor: anchor || r,
      chat,
      note,
      near,
      manual,
      side: side || (chat || (manual && r.x + r.w * 0.5 > v.x + v.w * 0.5) ? 'left' : 'right'),
      });
  }

  let greetingExpires = 0;

  function releasePassage() {
    transferring = false;
    delete scholar.dataset.magicPhase;
    delete scholar.dataset.magicStyle;
    delete scholar.dataset.passage;
    scholar.inert = false;
    resetGaze();

  }

  function relocateTo(target, manual = false, dock = false) {
    if (!target || transferring || dismissed || !runtime?.ready || drag || loading) return;
    if (!magicEnabled() || (reduceMotion.matches && !manual)) return;
    const r = readBox(scholar);
    if (Math.hypot(target.x - r.x, target.y - r.y) < 3) return;

    const landing = { x: target.x, y: target.y };
    const spell = chooseSpell(magic.value);
    const id = ++transferEpoch;
    let moved = false;
    hideBubble();
    toggleMenu(false);
    clearTimeout(avoidTimer);
    resetGaze();
    idle.cancel();
    transferring = true;
    scholar.inert = true;
    scholar.dataset.magicStyle = spell.id;
    scholar.dataset.passage = 'full';
    scholar.dataset.magicPhase = 'preparing';

    function move() {
      if (id !== transferEpoch || moved) return;

      const v = viewport();
      const size = readBox(scholar);
      customPosition = {
        x: clamp(landing.x, v.x + 8, v.x + v.w - size.w - 8),
        y: clamp(landing.y, v.y + 8, v.y + v.h - size.h - 8),
      };
      scholar.style.left = customPosition.x + 'px';
      scholar.style.top = customPosition.y + 'px';
      moved = true;
    }

    function finish() {
      if (id !== transferEpoch || !transferring) return;
      releasePassage();
      placeScholar();
      idle.reset();

      if (!moved) return;
      requestAnimationFrame(() => {
        if (id !== transferEpoch || transferring || dismissed) return;

        if (!panel.hidden) avoidPanel();
        if (!transferring) {
          if (dock && !panel.hidden && greetingExpires > performance.now()) animateMood('welcome');
          greetingExpires = 0;
          scheduleAvoid();
        }
        });
    }

    runtime.cast(spell, {
      direction: landing.x < r.x ? -1 : 1,
      relocate: move,
      onPhase(phase) {
        scholar.dataset.magicPhase = phase;
      },
      finish,
      });
  }

  function avoidPanel() {
    if (scholar.hidden || panel.hidden || transferring || drag || !runtime?.ready) return;
    if (isPhone()) {
      void dockPhone();
      return;
    }
    const chat = chatBox();
    if (!figureTouchesPanel(readBox(character), chat, selected === 'doctoral')) return;
    const v = viewport();
    const stage = readBox(scholar);
    const corner = lowerCorner(v, stage, true);
    const target = intersection({ ...stage, ...corner }, chat, 3) ? destination({ side: 'left' }) : corner;

    if (!target) return;
    if (autoAction.checked && magicEnabled() && !reduceMotion.matches) relocateTo(target, false, true);
    else {
      customPosition = { x: target.x, y: target.y };
      placeScholar();
    }
  }

  function placeBubble() {
    if (bubble.hidden || scholar.hidden) return;
    const v = viewport(),
    r = readBox(character),
    note = readBox(bubble),
    w = note.w,
    h = note.h;
    const center = r.x + r.w / 2,
    hair = r.y + r.h * (selected === 'doctoral' ? 0.031 : 0.061);
    const tail = clamp(r.h * 0.078, 17, 28),
    gap = clamp(r.h * 0.035, 8, 13);
    let x = clamp(center - w / 2, v.x + 10, v.x + v.w - w - 10);
    let y = hair - h - tail - gap,
    orientation = 'above',
    tip = center - x;
    const chat = chatBox(),
    top = Math.max(headerEdge() + 6, v.y + 8);
    if (
      chat &&
      intersection(
      {
      x,
      y,
      w,
      h,
      },
      chat,
      5
      )
      ) {
      if (center < chat.x) x = Math.max(v.x + 8, chat.x - w - 9);
      else if (center > chat.x + chat.w) x = Math.min(v.x + v.w - w - 8, chat.x + chat.w + 9);
      tip = center - x;
    }
    if (
      y < top ||
      (chat &&
      intersection(
      {
      x,
      y,
      w,
      h,
      },
      chat,
      2
      ))
      ) {
      const side = center > v.x + v.w / 2 ? -1 : 1;
      const edge = center + side * (r.w * 0.235 + gap + tail);
      const sx = side < 0 ? edge - w : edge;
      const sy = clamp(hair + r.h * 0.071 - h * 0.48, v.y + 8, v.y + v.h - h - 8);
      if (
        sx >= v.x + 5 &&
        sx + w <= v.x + v.w - 5 &&
        (!chat ||
        !intersection(
        {
        x: sx,
        y: sy,
        w,
        h,
        },
        chat
        ))
        ) {
        x = sx;
        y = sy;
        orientation = side < 0 ? 'left' : 'right';
        tip = clamp(hair + r.h * 0.071 - y, 22, h - 22);
      } else {
        y = clamp(y, v.y + 7, v.y + v.h - h - 8);
        tip = clamp(center - x, 24, w - 24);
        if (y + h > hair - gap) {
          y = clamp(r.y + r.h + gap + tail, v.y + 6, v.y + v.h - h - 6);
          orientation = 'below';
        }
      }
    }
    bubble.style.left = x + 'px';
    bubble.style.top = y + 'px';
    glass(w, h, tip, tail, orientation);
  }

  function hideBubble() {
    clearTimeout(bubbleTimer);
    bubble.hidden = true;
    bubbleCopy.textContent = '';
  }

  function showCloud(text, ms = 7200, first = false, requested = false, nextWelcome = null) {
    if (!autoAction.checked) return;
    if (
      dismissed ||
      scholar.hidden ||
      transferring ||
      !wardrobe.hidden ||
      (!panel.hidden && !requested) ||
      !text
    )
      return;
    clearTimeout(bubbleTimer);
    bubbleCopy.textContent = text;
    bubble.hidden = false;
    const v = viewport(),
    chat = chatBox();
    const width = Math.min(
      clamp(v.w * 0.155, 186, 238),
      v.w - 20,
      chat && readBox(character).x < chat.x ? Math.max(156, chat.x - v.x - 20) : Infinity
    );
    if (first && text === lines.welcome && v.h - headerEdge() < 220) bubbleCopy.textContent = lines.shortWelcome;
    bubble.dataset.compact = String(width < 208);
    bubble.style.width = width + 'px';
    bubble.style.setProperty('--note-min', Math.round(width * 0.54) + 'px');
    placeBubble();

    if (!requested && !first && readingMap(v).some((o) => intersection(readBox(bubble), o, 4))) {
      hideBubble();
      return;
    }
    bubbleTimer = setTimeout(nextWelcome ? () => {
      hideBubble();
      bubbleTimer = setTimeout(nextWelcome, 250);
    } : hideBubble, ms);
  }

  function say(text, gesture = 'welcome') {
    animateMood(gesture);
    showCloud(text);
  }
  function placeWardrobe() {
    if (wardrobe.hidden) return;
    const r = scholar.getBoundingClientRect(),
    v = viewport(),
    w = Math.min(338, v.w - 24);
    wardrobe.style.width = w + 'px';
    wardrobe.style.maxHeight = Math.max(60, Math.min(492, v.h * 0.73, v.h - 24)) + 'px';
    const h = wardrobe.getBoundingClientRect().height;
    updateScroll();
    const x =
      r.left - w - 12 >= v.x + 12
      ? r.left - w - 12
      : r.right + w + 24 <= v.x + v.w
      ? r.right + 12
      : v.x + (v.w - w) / 2;
    const y =
      w + r.width + 38 > v.w && r.top - h - 10 > v.y + 12 ? r.top - h - 10 : r.top + (r.height - h) / 2;
    wardrobe.style.left = clamp(x, v.x + 12, v.x + v.w - w - 12) + 'px';
    wardrobe.style.top = clamp(y, v.y + 12, v.y + v.h - h - 12) + 'px';
  }

  function toggleWardrobe(value) {
    if (value && !panel.hidden) open(false);
    if (!value) cancelOrbit();
    wardrobe.hidden = !value;
    wardrobeButton.setAttribute('aria-expanded', String(value));
    if (value) {
      room.preload();
      wardrobe.scrollTop = 0;
      wardrobe.focus({ preventScroll: true });
      hideBubble();
      resetGaze();
      syncRotation();
      placeWardrobe();
    } else scheduleAvoid();
  }

  function labelLook(id) {
    selected = id;
    scholar.dataset.avatar = canvas.dataset.avatar;
    scholar.dataset.outfit = id;
    motionSelect.options[0].textContent = 'At rest';
    motionSelect.querySelector('optgroup[data-maid]')?.remove();
    const clips=allowed(current(),member(canvas.dataset.avatar).sex);
    if(clips.length){
      const menu=document.createElement('optgroup');menu.dataset.maid='true';menu.label='Maid';
      for(const c of clips)menu.append(new Option(c.name,c.id));
      motionSelect.append(menu);
      field('play-motion').disabled=motionSelect.disabled=false;
    }
  }
  const room = fittingRoom({
    button: fittingButton, author,
    initial,
    catalogIndex,
    chosen,
    canvas,
    runtime,
    reduce: reduceMotion,
    load: async () => {
      const extra = await manifest('../extensions/Clothing/outfits.json?v=193');
      return { outfits: [...clothes.outfits, ...extra.outfits] };
    },
    before() {
      if (loading || transferring || dismissed) return false;
      cancelOrbit();
      hideBubble();
      idle.cancel();
      clearTimeout(menuTimer);
      menu.hidden = true;
      return true;
    },
    after() {
      if(author)window.dispatchEvent(new Event('studio-return'));else toggleWardrobe(false);
      syncRotation();
      idle.reset();
      scheduleAvoid();
    },
    async change(item) {
      if (loading || transferring) return false;
      loading = true;
      try {
        if (!(await runtime.wear(item))) return false;
        labelLook(item.id);
        return true;
      } finally {
        loading = false;
      }
    },
    });
  labelLook(initial.id);
  canvas.addEventListener('outfit-reset', () => labelLook(initial.id));
  function nextAction() {
    if (transferring) return;
    toggleMenu(menu.hidden);
    hideBubble();
    if (!autoAction.checked || !runtime?.ready || loading) return;
    const note = noteDeck.next();
    if (!reduceMotion.matches) runtime.play(note.gesture);
    showCloud(note.text, 7200, false, true);
    scheduleAvoid();
  }
  scholar.querySelector('.scholar-talk').addEventListener('click', () => {
    toggleMenu(false);
    open(true, true);
    });
  wardrobeButton.addEventListener('click', () => toggleWardrobe(wardrobe.hidden));
  wardrobe.querySelector('.wardrobe-close').addEventListener('click', () => toggleWardrobe(false));
  document.addEventListener('pointerdown', (e) => {
    if (!room.active && !scholar.contains(e.target)) toggleMenu(false);
    });
  scholar.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleMenu(false);
      hideBubble();
      character.focus({
        preventScroll: true,
        });
    }
    });

  scholar.querySelector('.scholar-close').addEventListener('click', () => {
    if (transferring) return;
    dockedByChat = false;
    dismiss(true);
    });
  restore.addEventListener('click', () => {
    if (transferring) return;
    if (isPhone() && !panel.hidden) open(false);
    showAgain(true);
    });
  attachZoom(menu, () => (runtime?.ready ? zoom : 0), setZoom);
  const zooming = attachZoom(
    character,
    () => (runtime?.ready ? zoom : 0),
    setZoom,
    () => {
    drag = null;
    suppressClick = true;
    clearTimeout(avoidTimer);
    }
  );
  character.addEventListener('pointerdown', (e) => {
    if (transferring || zooming() || drag || (e.button !== 0 && e.button !== 2)) return;
    suppressClick = false;
    clearTimeout(avoidTimer);
    const r = scholar.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      rotateAt: e.timeStamp - 10,
      lastY: e.clientY,
      left: r.left,
      top: r.top,
      moved: false,
      button: e.button,
      mode: !runtime?.ready
        ? 'move'
        : e.pointerType === 'touch'
        ? 'move'
        : e.button === 2
        ? e.altKey
        ? 'tilt'
        : 'rotate'
        : 'move',
    };
    character.setPointerCapture(e.pointerId);
    });
  character.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (drag.moved) {
      hideBubble();
      if (drag.mode === 'move') {
        const oldX = parseFloat(scholar.style.left),
        oldY = parseFloat(scholar.style.top);
        customPosition = {
          x: drag.left + dx,
          y: drag.top + dy,
        };
        placeScholar();
        const mx = parseFloat(scholar.style.left) - oldX,
        my = parseFloat(scholar.style.top) - oldY;
        if (Number.isFinite(mx + my)) runtime.movedBy(mx, my);
      } else if (drag.mode === 'tilt') {
        runtime?.tiltViewBy((e.clientY - drag.lastY) * 0.45, (e.clientX - drag.lastX) * 0.45);
        syncRotation();
      } else {
        const cap = +studio.turnLimit > 0 ? Math.max(0, e.timeStamp - drag.rotateAt) * Number(studio.turnLimit) / 1000 : Infinity;
        drag.rotateAt = e.timeStamp;
        runtime?.rotateBy(Math.max(-cap, Math.min(cap, (e.clientX - drag.lastX) * 1.1)));
        runtime?.tiltBy(Math.max(-cap * .4, Math.min(cap * .4, (e.clientY - drag.lastY) * .45)));
        syncRotation();
      }
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    }
    });

  function endDrag(e) {
    if (!drag || drag.id !== e.pointerId) return;
    suppressClick = drag.moved || drag.button !== 0 || e.type !== 'pointerup';
    if (drag.moved && drag.mode === 'move') {
      idle.reset();
      const r = readBox(scholar), v = viewport();
      remember('position', JSON.stringify({ x: r.x / v.w, y: r.y / v.h }));
    } else if (drag.moved) rememberView();
    drag = null;

    setTimeout(() => {
      suppressClick = false;
      }, 0);
    scheduleAvoid();
  }
  character.addEventListener('pointerup', endDrag);
  character.addEventListener('pointercancel', endDrag);
  character.addEventListener('lostpointercapture', endDrag);
  character.addEventListener('contextmenu', (e) => e.preventDefault());
  character.addEventListener('click', (e) => {
    if (e.button === 0 && !suppressClick && !transferring) {
      nextAction();
    }
    });
  character.addEventListener('keydown', (e) => {
    if (transferring) return;
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom(zoom + 0.1);
      return;
    }
    if (e.key === '-') {
      e.preventDefault();
      setZoom(zoom - 0.1);
      return;
    }
    if (e.altKey && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      runtime?.tiltViewBy(
        e.key === 'ArrowDown' ? 5 : e.key === 'ArrowUp' ? -5 : 0,
        e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0
      );
      syncRotation();
      return;
    }
    if (!e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      runtime?.rotateBy(e.key === 'ArrowLeft' ? -15 : 15);
      syncRotation();
      return;
    }
    if (!e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      runtime?.tiltBy(e.key === 'ArrowUp' ? -5 : 5);
      syncRotation();
      return;
    }
    const d = {
      ArrowLeft: [-20, 0],
      ArrowRight: [20, 0],
      ArrowUp: [0, -20],
      ArrowDown: [0, 20],
    }[e.key];
    if (d) {
      e.preventDefault();
      const r = scholar.getBoundingClientRect();
      customPosition = {
        x: r.left + d[0],
        y: r.top + d[1],
      };
      idle.reset();
      hideBubble();
      placeScholar();
      scheduleAvoid();
    }
    });
  function animateMood(value) {
    scholar.dataset.mood = value;
    const key = actions.inConversation[value];
    greetingExpires = 0;
    if (!key || !autoAction.checked || reduceMotion.matches || !runtime?.ready || dismissed || scholar.hidden)
      return;
    if (transferring) {
      if (value === 'welcome' && !panel.hidden) greetingExpires = performance.now() + 7000;
      return;
    }

    if (runtime.action === 'idle' || value !== 'thinking' || runtime.action === 'wave') runtime.play(value === 'welcome' ? 'wave' : noteDeck.gesture());
  }

  function autoMoveAvailable() {
    return (
      automaticMove && !room.active &&
      !reduceMotion.matches &&
      !document.hidden &&
      !dismissed &&
      !scholar.hidden &&
      runtime?.ready &&
      panel.hidden
    );
  }

  function readerBusy() {
    if (transferring || drag || loading || runtime.action !== 'idle' || !wardrobe.hidden || !menu.hidden || !bubble.hidden) return true;

    const editing = document.activeElement?.matches('input,select,textarea,[contenteditable=true]');
    return (
      zooming() ||
      editing ||
      !!window.getSelection()?.toString() ||
      performance.now() - quietSince < 620
    );
  }

  function scheduleAvoid() {
    clearTimeout(avoidTimer);
    if (dismissed || scholar.hidden || transferring) return;
    if (panel.hidden) return;

    avoidTimer = setTimeout(
      () => {
      if (!document.hidden && !dismissed && !loading && wardrobe.hidden) {
        avoidPanel();
      }
      },
      Math.max(80, chatReadyAt - performance.now())
      );
  }

  function playSelectedAction(key) {
    if (!actionChoices.some(([id]) => id === key) || !runtime?.ready) return;
    scholar.dataset.action = key;
    runtime.play(key);
  }
  reduceMotion.addEventListener?.('change', () => {
    if (transferring) return;
    runtime?.play('idle');
    resetGaze();
    scheduleAvoid();
    });
  function autoWelcome() {
    if (
      transferring ||
      !autoAction.checked ||
      guideEngaged ||
      welcomed ||
      dismissed ||
      !runtime?.ready ||
      document.hidden ||
      document.activeElement?.matches('input,textarea,select,[contenteditable=true]')
      )
      return;
    welcomed = true;
    const greet = () => {
      if (
        guideEngaged ||
        dismissed ||
        !runtime?.ready ||
        document.hidden ||
        drag ||
        transferring ||
        !menu.hidden ||
        !autoAction.checked
      ) {
        welcomed = false;
        return;
      }
      if (canvas.dataset.complete !== 'true') {
        requestAnimationFrame(greet);
        return;
      }
      if (!reduceMotion.matches) runtime.play('wave');
      const greetings = [
        [lines.welcome, 7000],
        [lines.welcomeLibrary, 12000],
        [lines.welcomeGame, 15000],
      ];
      const showWelcome = (index) => {
        if (
          guideEngaged || dismissed || !runtime?.ready || document.hidden ||
          drag || transferring || !menu.hidden || !autoAction.checked
        ) return;
        const [text, duration] = greetings[index];
        if (index === greetings.length - 1) {
          idleSpeechNotBefore = performance.now() + duration + 60000;
          try { sessionStorage.setItem(welcomeSessionKey, '1'); } catch {}
        }
        showCloud(text, duration, true, false,
          index + 1 < greetings.length ? () => showWelcome(index + 1) : null);
      };
      showWelcome(0);
      idle.reset();
    };
    requestAnimationFrame(greet);
  }
  let idleSpeechNotBefore = 0;
  let quietSince = performance.now();
  const pauseReading = () => {
    quietSince = performance.now();
  };
  for (const name of ['scroll', 'pointerdown', 'keydown', 'visibilitychange'])
    window.addEventListener(name, pauseReading, {
    passive: true,
    });

  const idle = walker({
    enabled: autoMoveAvailable,
    steps: Number(studio.walkSteps),
    canWalk: () => !readerBusy(),
    locate() {
      const stage = readBox(scholar);
      const pieces = room.look;
      const long = ['bamboo', 'sakura', 'wisteria', 'frost', 'matsuri', 'kimono', 'doctoral', 'graduate'];
      return {
        view: viewport(),
        stage,
        height: canvas.getBoundingClientRect().height || stage.h,
        short: long.includes(pieces.bottom) || long.includes(pieces.top)
      };
    },
    place(x) {
      const r = readBox(scholar);
      customPosition = { x, y: r.y };
      scholar.style.left = x + 'px';
      runtime.movedBy(x - r.x, 0);
    }
    });
  runtime.setWalker(idle.tick);

  function restartIdle() {
    idle.reset();
    scheduleAvoid();
  }

  for (const key of ['auto-move', 'reset-view']) {
    field(key).addEventListener(key === 'reset-view' ? 'click' : 'change', restartIdle);
  }
  reduceMotion.addEventListener?.('change', restartIdle);
  document.addEventListener('visibilitychange', restartIdle);
  window.addEventListener('pagehide', idle.cancel);
  window.addEventListener('pageshow', restartIdle);

  function occasional() {
    const typing = document.activeElement?.matches('input,select,textarea,[contenteditable=true]');
    const available = !room.active && autoAction.checked && runtime?.action === 'idle' && !runtime.walking && runtime.ready;
    const visible =
      !dismissed &&
      !scholar.hidden &&
      !document.hidden &&
      !document.querySelector('#home[data-scenery-only]');
    const quiet = !typing && !window.getSelection()?.toString() && performance.now() - quietSince > 4000;
    const clear = panel.hidden && wardrobe.hidden && menu.hidden && bubble.hidden;
    let spoke = false;
    if (
      available &&
      visible &&
      quiet &&
      clear &&
      !transferring &&
      !drag &&
      !loading &&
      !reduceMotion.matches &&
      performance.now() >= idleSpeechNotBefore
    ) {
      const note = noteDeck.next();
      const home = document.querySelector('#home')?.getBoundingClientRect();
      const inProfile = home && home.top <= headerEdge() + 8 && home.bottom > innerHeight * 0.57;
      showCloud(note.text, 6700, false, !!inProfile);
      runtime.play(note.gesture);
      spoke = !bubble.hidden;
      scholar.dataset.idleGesture = note.gesture;
      scholar.dataset.idleCount = String(1 + Number(scholar.dataset.idleCount || 0));
    }
    setTimeout(
      occasional,
      spoke
        ? +studio.interval * 1000 * (1 + Math.random() * .45)
        : available && visible && quiet && clear
        ? Math.max(3500, Math.min(21000, idleSpeechNotBefore - performance.now()))
        : 3500
    );
  }
  setTimeout(occasional, Math.min(+studio.interval * 1000, 24000 + Math.random() * 8000));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) autoWelcome();
    else resetGaze();
    });

  function reposition() {
    if (dockedByChat && !isPhone() && !transferring) showAgain();
    if (!transferring) placeScholar();
    placeWardrobe();
    scheduleAvoid();
  }
  function bind() {
    scholar.dataset.outfit = selected;
    scholar.dataset.model = 'vrm';
    scholar.dataset.avatar = canvas.dataset.avatar;
    dockedByChat = isPhone() && !panel.hidden;
    dismissed = dockedByChat;
    if (dismissed) welcomed = true;
    wardrobe.tabIndex = 0;
    channel.addEventListener('mood', (e) => animateMood(e.detail));
    channel.addEventListener('chat', (e) => {
      hideBubble();
      toggleMenu(false);
      if (e.detail) {
        guideEngaged = true;
        chatReadyAt = performance.now() + 120;
        idle.cancel();
        if (isPhone()) void dockPhone();
      } else {
        if (dockedByChat && !transferring) showAgain();
        idle.reset();
      }
      scheduleAvoid();
      });
    for (const [target, event] of [
      [window, 'resize'],
      [window, 'portfolio-route'],
      [window.visualViewport, 'resize'],
      [window.visualViewport, 'scroll'],
      ]) {
      target?.addEventListener(event, reposition, { passive: true });
    }
    window.addEventListener('scroll', scheduleAvoid, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => runtime.resized()).observe(character);
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideBubble();
      });
  }
  updateAutomatic();

  return {
    mount() {
      try {
        if (!runtime.ready || canvas.dataset.complete !== 'true' || canvas.dataset.outfit !== selected ||
          canvas.dataset.avatar !== (initial.look.model || 'scholar'))
          throw Error('Incomplete avatar');
        bind();
        progress(100);
        overlayRoot.append(scholar, restore);
        canvas.hidden = false;
        syncAvatarVisibility();
        placeScholar();
        if(author){
          dismissed=false;scholar.hidden=false;toggleWardrobe(false);
          void import('../../studio/panel.js?v=777').then(({studioPanel})=>studioPanel(room)).catch(error=>globalThis.studioFailure?.(error))
         }else if(location.hash==='#campus'){
          dismissed=false;scholar.hidden=false;runtime.activate(true);void room.open()
        }else if(!dismissed)arrive();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          performance.mark('portfolio-avatar-visible');
          void connectExtensions();
          void import('../../preload.js?v=777').then(({ background }) => background(scene, room, runtime, () => loading ||
            transferring || !!drag)).catch (() => {});
          }));
      } catch (error) {
        scholar.remove();
        restore.remove();
        runtime.dispose();
        throw error;
      }
    },
  };
}

function settingsRail(box, content) {
  const heading = box.querySelector('header');
  const track = document.createElement('div'),
  thumb = document.createElement('i');
  track.className = 'settings-rail';
  track.setAttribute('aria-hidden', 'true');
  track.append(thumb);
  heading.append(track);
  let max = 0,
  travel = 0,
  grab = 0,
  dragId = null;
  function position() {
    thumb.style.transform =
      'translateY(' + travel * Math.max(0, Math.min(1, box.scrollTop / (max || 1))) + 'px)';
  }
  function update() {
    if (box.hidden) return;
    const h = box.clientHeight,
    top = heading.offsetHeight;
    const extent = Math.max(0, h - top - 18);
    max = Math.max(0, box.scrollHeight - h);
    track.hidden = !max || extent < 35;
    if (track.hidden) return;
    const size = Math.max(32, (extent * (h - top)) / (h - top + max));
    track.style.height = extent + 'px';
    thumb.style.height = size + 'px';
    travel = extent - size;
    position();
  }
  const seek = (e) => {
    if (e.pointerId !== dragId || !travel) return;
    box.scrollTop = (max * (e.clientY - track.getBoundingClientRect().top - grab)) / travel;
  };
  track.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    dragId = e.pointerId;
    track.setPointerCapture(dragId);
    const r = thumb.getBoundingClientRect();
    grab = e.clientY >= r.top && e.clientY <= r.bottom ? e.clientY - r.top : r.height / 2;
    seek(e);
    });
  track.addEventListener('pointermove', seek);
  track.addEventListener('lostpointercapture', () => {
    dragId = null;
    });
  box.addEventListener('scroll', position, { passive: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(update);
    for (const node of [box, heading, content, box.querySelector('.wardrobe-status')]) observer.observe(node);
    box.classList.add('has-rail');
  } else track.remove();
  return update;
}
