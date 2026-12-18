const { pauseBeforeCast, awayFromEdges, lowerCorner, oppositeCorner, idleClock } = (() => {
// Routine changes are several minutes apart. A real obstruction can be
// cleared sooner, but never twice within a minute. Chat has its own priority.
const delays = {
  routine: [120, 210],
  clearance: [75, 105],
  settle: [3, 5]
};

function pauseBeforeCast(reason = 'routine', random = Math.random) {
  const [low, high] = delays[reason] || delays.routine;
  return 1000 * (low + ((high - low) * (random() + random())) / 2);
}

function awayFromEdges(view, stage) {
  const left = stage.x - view.x;
  const right = view.x + view.w - stage.x - stage.w;
  const margin = Math.max(16, Math.min(48, view.w * 0.04));
  return Math.min(left, right) > margin;
}

function lowerCorner(view, stage, left = false) {
  return {
    x: view.x + (left ? 8 : Math.max(8, view.w - stage.w - 8)),
    y: view.y + Math.max(8, view.h - stage.h - 18)
  };
}

function oppositeCorner(view, stage) {
  const onRight = stage.x + stage.w / 2 >= view.x + view.w / 2;
  return lowerCorner(view, stage, onRight);
}

// One timeout per avatar. A busy reader gets another chance, never a backlog.
function idleClock(available, attempt) {
  let timer;

  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }

  function check() {
    timer = undefined;
    if (!available()) return;
    if (!attempt()) timer = setTimeout(check, 1800 + Math.random() * 1400);
  }

  function reset(reason) {
    cancel();
    if (available()) timer = setTimeout(check, pauseBeforeCast(reason));
  }
  return { cancel, reset };
}
  return { pauseBeforeCast, awayFromEdges, lowerCorner, oppositeCorner, idleClock };
})();

const { panelGeometry, figureTouchesPanel, intersection, stageScale, findPlace } = (() => {
// All geometry here is in CSS pixels in the visual viewport's coordinate space.
const clamp = (x, a, b) => Math.min(Math.max(x, a), Math.max(a, b));
// Desktop height comes from the message stack. Only the message history scrolls.
// A phone uses an inset chat sheet above a dedicated row for the restore button.
function panelGeometry(v, headerBottom, phone = false) {
  const gap = phone ? 10 : Math.min(24, Math.round(v.w * 0.025));
  const w = phone
    ? Math.min(510, v.w - 2 * gap)
    : Math.min(440, Math.max(300, v.w * 0.3), v.w - 2 * gap);
  const x = v.x + v.w - gap - w,
    foot = phone ? 52 : gap;
  let y = Math.max(v.y + gap, headerBottom + 10);
  if (v.y + v.h - y - foot < Math.min(240, v.h * 0.66)) y = v.y + gap;
  const limit = Math.max(1, v.y + v.h - y - foot);
  return {
    x,
    y,
    w,
    limit,
    h: phone ? Math.min(limit, 720) : null
  };
}

function figureTouchesPanel(body, chat, hat = false) {
  if (!chat) return false;
  // Test occupied bands of the figure rather than transparent stage padding.
  const bands = [
    [hat ? 0.03 : 0.061, 0.22, hat ? 0.175 : 0.276],
    [0.22, 0.59, 0.095],
    [0.59, 0.971, hat ? 0.26 : 0.33]
  ];
  return bands.some(
    ([a, b, margin]) =>
      intersection(
        {
          x: body.x + body.w * margin,
          y: body.y + body.h * a,
          w: body.w * (1 - 2 * margin),
          h: body.h * (b - a)
        },
        chat
      ) > 0
  );
}

function intersection(a, b, g = 0) {
  return (
    Math.max(0, Math.min(a.x + a.w, b.x + b.w + g) - Math.max(a.x, b.x - g)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h + g) - Math.max(a.y, b.y - g))
  );
}

function stageScale(v, panel, h, rail, zoom, header) {
  const height = Math.max(52, v.h - Math.max(0, header - v.y) - 18);
  const side = panel ? Math.max(40, panel.x - v.x - 22) : v.w - 16;
  const lane = panel && v.w >= 960 ? Math.min(side, clamp(v.w * 0.108, 106, 160)) : side;
  return Math.min(zoom, height / h, Math.max(0.19, (lane - rail) / (0.6 * h)));
}
// Candidate rectangles are scored as a pair. A chat obstruction is forbidden.
// Among the rest, a clear reading area wins before distance or a preferred edge.
function findPlace({
  v,
  header,
  size,
  rail,
  chat = null,
  note = null,
  obstacles = [],
  anchor,
  side = 'right',
  manual = false,
  near = false
}) {
  const lo = v.x + 8,
    hi = v.x + v.w - size.w - 8;
  const top = Math.min(v.y + v.h - size.h - 8, Math.max(v.y + 8, header + 5));
  const bottom = v.y + v.h - size.h - 12,
    focus = (size.w - rail) * 0.5;
  const pad = note ? note.h + 40 : 0,
    minTop = Math.min(bottom, top + pad);
  const homeX = side === 'left' ? lo : hi;
  // The edge lattice is supplemented by exact boundaries of visible lines.
  const xs = new Set([homeX, hi, lo, clamp(anchor.x, lo, hi)]);
  const ys = new Set([bottom, minTop, clamp(anchor.y, minTop, bottom)]);
  if (chat) {
    xs.add(chat.x - size.w - 14);
    ys.add(chat.y + chat.h + 14);
    ys.add(chat.y - size.h - 14);
  }
  for (let y = bottom; y > minTop; y -= Math.max(18, size.h / 8)) ys.add(y);
  for (const o of obstacles) {
    if (o.x < lo + size.w * 2 || o.x + o.w > hi - size.w) ys.add(Math.round(o.y - size.h - 6));
    if (o.x + o.w < lo + size.w * 1.6) xs.add(Math.round(o.x + o.w + 7));
    if (o.x > hi - size.w * 1.6) xs.add(Math.round(o.x - size.w - 7));
  }
  if (!near) for (let x = lo; x < hi; x += Math.max(48, size.w * 0.62)) xs.add(x);
  let best = null,
    cost = Infinity;
  for (const x of xs)
    for (const y of ys) {
      if (x < lo - 0.1 || x > hi + 0.1 || y < minTop - 0.1 || y > bottom + 0.1) continue;
      const box = {
        x,
        y,
        ...size
      };
      if (chat && intersection(box, chat, 9)) continue;
      if (manual && Math.abs(x - anchor.x) < Math.min(70, v.w * 0.2)) continue;
      const tip = x + focus;
      let speech = null;
      if (note) {
        speech = {
          ...note,
          x: clamp(tip - note.w / 2, v.x + 10, v.x + v.w - note.w - 10),
          y: y - note.h - 39
        };
        if (speech.y < top - 1 || (chat && intersection(speech, chat, 8))) continue;
      }
      let loss =
        Math.hypot(x - homeX, y - bottom) * 0.63 +
        Math.hypot(x - anchor.x, y - anchor.y) * (near ? 8 : 0.12);
      if (loss >= cost) continue;
      for (const o of obstacles) {
        loss += intersection(box, o, 5) * (o.weight ?? 1) * 7;
        if (speech) loss += intersection(speech, o, 6) * (o.weight ?? 1) * 17;
        if (loss >= cost) break;
      }
      if (loss < cost) {
        cost = loss;
        best = {
          x,
          y,
          speech,
          cost
        };
      }
    }
  return best;
}
  return { panelGeometry, figureTouchesPanel, intersection, stageScale, findPlace };
})();

const { addGlass } = (() => {
// The outline, rim and curved tail share one path. SVG keeps the edge sharp at
// fractional zoom levels and high pixel densities without a large bitmap.
function addGlass(bubble) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'glass-shell');
  svg.innerHTML = `
    <defs>
      <linearGradient id="pearl" x1="0" y1="0" x2=".28" y2="1">
        <stop stop-color="#fffcf2"/><stop offset=".19" stop-color="#ffffff"/>
        <stop offset=".65" stop-color="#fffefa"/><stop offset=".91" stop-color="#f8f7f1"/>
        <stop offset="1" stop-color="#e7e2d7"/>
      </linearGradient>
      <linearGradient id="glaze" x1=".2" y1="0" x2=".77" y2="1">
        <stop stop-color="white"/><stop offset=".4" stop-color="#f5eddc"/>
        <stop offset=".78" stop-color="#b5c5ce"/><stop offset="1" stop-color="#fffcf6"/>
      </linearGradient>
      <linearGradient id="shine" x1="0" x2=".95" y1="0" y2=".2">
        <stop stop-color="#fff" stop-opacity="0"/><stop offset=".36" stop-color="#fff"/>
        <stop offset=".81" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path class="shell-edge" fill="url(#pearl)" stroke="url(#glaze)" stroke-width="1.35"/>
    <path class="shell-light" stroke="url(#shine)" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <path class="shell-reflection" stroke="#fff" stroke-width="1.3" opacity=".89" fill="none"/>`;
  bubble.prepend(svg);
  return (w, h, tip, tail, side = 'above') => {
    const across = side === 'left' || side === 'right';
    if (side === 'left') tip = h - tip;
    if (across) [w, h] = [h, w];
    tip = Math.max(18, Math.min(w - 18, tip));
    const angle = {
      left: 'rotate(-90deg)',
      right: 'rotate(90deg)',
      below: 'scaleY(-1)',
      above: ''
    }[side];
    Object.assign(svg.style, {
      width: w + 'px',
      height: h + 'px',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%,-50%) ' + angle,
      transformOrigin: '50% 50%'
    });
    const round = Math.min(h * 0.405, w * 0.24),
      base = Math.max(round + 13, Math.min(w - round - 13, tip + (tip > w * 0.56 ? -12 : 12)));
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    const path = [
      'M',
      round,
      1,
      'C',
      w * 0.39,
      -1,
      w * 0.64,
      -1,
      w - round,
      1,
      'C',
      w - round * 0.32,
      3,
      w - 1,
      round * 0.41,
      w - 1,
      round,
      'L',
      w - 1,
      h - round,
      'C',
      w - 1,
      h - round * 0.37,
      w - round * 0.37,
      h - 1,
      w - round,
      h - 1,
      'L',
      base + 12,
      h - 1,
      'C',
      base + 4,
      h,
      tip + 5,
      h + tail * 0.75,
      tip,
      h + tail,
      'C',
      tip - 1,
      h + tail * 0.29,
      base - 4,
      h,
      base - 12,
      h - 1,
      'L',
      round,
      h - 1,
      'C',
      round * 0.32,
      h - 1,
      1,
      h - round * 0.38,
      1,
      h - round,
      'L',
      1,
      round,
      'C',
      1,
      round * 0.41,
      round * 0.32,
      3,
      round,
      1,
      'Z'
    ];
    svg.querySelector('.shell-edge').setAttribute('d', path.join(' '));
    svg
      .querySelector('.shell-light')
      .setAttribute(
        'd',
        ['M', 6, round, 'Q', 9, 5, round + 4, 5, 'L', w - round, 5, 'Q', w - 7, 6, w - 6, round].join(
          ' '
        )
      );
    svg
      .querySelector('.shell-reflection')
      .setAttribute('d', ['M', w - 6, h - round, 'Q', w - 9, h - 7, w - round, h - 6].join(' '));
  };
}
  return { addGlass };
})();

const { wheelFactor, attachZoom } = (() => {
// Scope zoom to the avatar. Native gestures send an absolute scale, whereas
// wheel events send increments. A matched native gesture takes precedence.
function wheelFactor(event, height) {
  const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? Math.max(120, height) : 1;
  const dy = event.deltaY * unit;
  if (!Number.isFinite(dy)) return 1;
  if (event.ctrlKey) return Math.exp(-Math.max(-50, Math.min(50, dy)) * 0.01);
  const direction = event.webkitDirectionInvertedFromDevice === true ? 1 : -1;
  return Math.exp(direction * Math.max(-160, Math.min(160, dy)) * 0.0016);
}

function attachZoom(target, read, write, cancelDrag = () => {}) {
  const fingers = new Map(),
    options = {
      passive: false
    };
  let start = 0,
    startSpan = 0,
    gesture = false,
    blocked = false,
    lastNative = -Infinity;
  const distance = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  target.addEventListener(
    'wheel',
    e => {
      if (!e.deltaY || !read()) return;
      e.preventDefault();
      if (gesture || blocked || (e.ctrlKey && performance.now() - lastNative < 100)) return;
      write(read() * wheelFactor(e, target.clientHeight));
    },
    options
  );
  target.addEventListener(
    'gesturestart',
    e => {
      if (!read()) return;
      e.preventDefault();
      if (blocked) return;
      cancelDrag();
      start = read();
      gesture = true;
    },
    options
  );
  target.addEventListener(
    'gesturechange',
    e => {
      if (!gesture) return;
      e.preventDefault();
      if (Number.isFinite(e.scale) && e.scale > 0) write(start * e.scale);
    },
    options
  );
  target.addEventListener(
    'gestureend',
    e => {
      if (!gesture) return;
      e.preventDefault();
      gesture = false;
      lastNative = performance.now();
    },
    options
  );
  target.addEventListener(
    'pointerdown',
    e => {
      if (e.pointerType !== 'touch' || !read()) return;
      fingers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
      });
      if (fingers.size >= 2) {
        e.preventDefault();
        cancelDrag();
        blocked = true;
        gesture = false;
        target.setPointerCapture?.(e.pointerId);
        start = read();
        startSpan = Math.max(1, distance());
      }
    },
    options
  );
  target.addEventListener(
    'pointermove',
    e => {
      if (!fingers.has(e.pointerId)) return;
      fingers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
      });
      if (blocked && fingers.size === 2) {
        e.preventDefault();
        write((start * distance()) / startSpan);
      }
    },
    options
  );

  function end(e) {
    if (!fingers.delete(e.pointerId)) return;
    if (!fingers.size) blocked = false;
    else if (fingers.size === 2) {
      start = read();
      startSpan = Math.max(1, distance());
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    target.addEventListener(type, end);
  window.addEventListener('blur', () => {
    fingers.clear();
    gesture = blocked = false;
  });
  return () => blocked || gesture;
}
  return { wheelFactor, attachZoom };
})();

import { campus, viewTools, basePainted, loadPages } from '../../campus/start.js?v=144';
import { createDeck } from '../Content/en-US/notebook.js?v=142';
import { assetJSON } from './assets.js';
import * as language from '../Content/en-US/dialogue.js?v=142';
import * as actions from '../Animation/actions.js?v=142';
import { spells, chooseSpell } from '../Magic/index.js?v=142';

const header = document.querySelector('.top');
const portfolioAssetRoot = new URL('../../../', import.meta.url);
const characterBase = new URL('../', import.meta.url);
const { lines } = language;

function initResearchGuide() {
  // The portfolio and local guide work even when the WebGL renderer is unavailable.
  const avatar = () =>
    `<span class="assistant-avatar loba-avatar" aria-hidden="true"><span class="loba-face"></span></span>`;
  const dock = document.querySelector('.utility-dock'),
    controls = dock.querySelector('.utility-controls');
  const launcher = controls.querySelector('.guide-launcher') || document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'guide-launcher';
  launcher.id = 'research-guide-launcher';
  launcher.setAttribute('aria-label', 'Ask Stephen a question');
  launcher.setAttribute('aria-controls', 'research-guide-panel');
  launcher.setAttribute('aria-expanded', 'false');
  if (!launcher.querySelector('.assistant-avatar')) launcher.innerHTML = avatar();
  const guide = document.createElement('span');
  guide.className = 'research-guide';
  guide.dataset.mood = 'idle';
  guide.dataset.frame = '0';
  guide.setAttribute('aria-label', 'Ask me anything');
  guide.append(launcher);
  const panel = document.createElement('div');
  panel.className = 'guide-panel';
  panel.id = 'research-guide-panel';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Ask a research question');
  panel.hidden = true;
  panel.innerHTML = `
        <div class="guide-head"><span class="assistant-heading">${avatar()}<span class="assistant-title">Library Engine<small class="assistant-state">Here to help</small></span></span><button class="guide-close" type="button" aria-label="Close questions">×</button></div>
        <div class="guide-body" tabindex="0" role="region" aria-label="Scrollable conversation"><div class="guide-history" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions"><div class="guide-message guide-incoming"><div class="guide-chat-bubble">${lines.intro.replace('\n\n', '<br><br>')}</div></div><details class="guide-examples"><summary>Sample questions</summary><div class="guide-suggestions" aria-label="Suggested questions"></div></details></div></div>
        <form class="guide-form"><label for="research-guide-query" class="guide-sr">Enter a question or keywords</label><input id="research-guide-query" type="text" maxlength="320" placeholder="Type a message…" autocomplete="off" required><button type="submit" aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 9-18 9 4-9-4-9zM7 12h14"/></svg></button></form>`;
  guide.append(panel);
  while (controls.firstChild) controls.removeChild(controls.firstChild);
  controls.appendChild(guide);
  dock.hidden = false;
  const input = panel.querySelector('input'),
    history = panel.querySelector('.guide-history'),
    suggestions = panel.querySelector('.guide-suggestions');
  // the launcher alone belongs to the navigation. All floating UI lives
  // in a separate fixed, body-level stacking context, outside header/main/footer.
  const overlayRoot = document.createElement('div');
  overlayRoot.id = 'portfolio-overlays';
  const chatHost = document.createElement('div');
  chatHost.className = 'utility-dock research-guide conversation-overlay';
  chatHost.dataset.mood = guide.dataset.mood;
  chatHost.dataset.frame = guide.dataset.frame;
  chatHost.append(panel);
  overlayRoot.append(chatHost);
  document.body.append(overlayRoot);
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
  const compatibilityNotice = document.createElement('aside');
  compatibilityNotice.className = 'scholar-compatibility';
  compatibilityNotice.hidden = true;
  compatibilityNotice.setAttribute('role', 'status');
  compatibilityNotice.setAttribute('aria-live', 'polite');
  compatibilityNotice.innerHTML =
    '<div class="scholar-compatibility-head"><strong>3D preview unavailable</strong><button type="button" class="scholar-compatibility-close" aria-label="Dismiss compatibility information">×</button></div><p></p><small class="scholar-compatibility-browser"></small>';
  overlayRoot.append(scholar, restore, compatibilityNotice);
  const character = scholar.querySelector('.scholar-character'),
    bubble = scholar.querySelector('.scholar-bubble'),
    bubbleCopy = scholar.querySelector('.scholar-bubble-copy');
  scholar.hidden = true;
  restore.hidden = true;
  let bubbleTimer = 0,
    customPosition = null,
    drag = null,
    suppressClick = false,
    dismissed = false,
    runtime = null,
    transferring = false,
    transferEpoch = 0,
    avoidTimer = 0;
  let automaticMove = false;
  let chatReadyAt = 0,
    restoreAfterPhone = false;
  const isPhone = () =>
    window.innerWidth <= 600 ||
    matchMedia('(pointer:coarse) and (max-width:960px) and (max-height:540px)').matches;
  try {
    restoreAfterPhone = isPhone() && sessionStorage.getItem('stephen.hideOnPhone') === '1';
  } catch {}

  function rememberPhone(value) {
    restoreAfterPhone = value;
    try {
      if (value) sessionStorage.setItem('stephen.hideOnPhone', '1');
      else sessionStorage.removeItem('stephen.hideOnPhone');
    } catch {}
  }
  const menu = scholar.querySelector('.scholar-controls'),
    canvas = scholar.querySelector('canvas');

  const windowsChromeCompat = /Windows NT/i.test(navigator.userAgent)
    && /Chrome\//i.test(navigator.userAgent)
    && !/(Edg\/|OPR\/|SamsungBrowser\/)/i.test(navigator.userAgent);
  const avatarGLSettings = {
    alpha: true,
    antialias: !windowsChromeCompat,
    powerPreference: windowsChromeCompat ? 'low-power' : 'high-performance',
    failIfMajorPerformanceCaveat: false
  };
  function detectWebGL2(target) {
    console.info('[Avatar V149]', new Date().toISOString(), 'gpu-probe', { windowsChromeCompat, avatarGLSettings });
    try {
      const moduleProbe = document.createElement('script');
      if (!('noModule' in moduleProbe))
        return {
          supported: false,
          reason:
            'This browser is too old to load the native JavaScript modules required by the 3D avatar.'
        };
      const gl = target.getContext('webgl2', {
        alpha: true,
        ...avatarGLSettings
      });
      if (!gl || gl.isContextLost())
        return {
          supported: false,
          reason: 'WebGL 2 is unavailable or disabled by this browser, device, or school policy.'
        };
      const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0),
        maxRenderbufferSize = Number(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || 0);
      if (maxTextureSize < 2048 || maxRenderbufferSize < 1024)
        return {
          supported: false,
          reason: 'The available WebGL 2 graphics limits are below the minimum required by the 3D model.'
        };
      return {
        supported: true,
        maxTextureSize,
        maxRenderbufferSize,
        tier: maxTextureSize >= 4096 ? 'high' : 'compatible'
      };
    } catch (error) {
      return {
        supported: false,
        reason: 'WebGL 2 could not be initialized: ' + String(error?.message || error)
      };
    }
  }
  let webglStatus = null,
    webglAvailable = false,
    fallbackMode = false;
  let preflightComplete = false,
    modelReady = false,
    compatibilityEntryAvailable = false;
  // V147: explicit lifecycle, bounded retries, and timestamped diagnostics.
  let avatarState = 'idle';
  let initializationPromise = null;
  let recoveryGeneration = 0;
  let contextLost = false;
  const avatarSleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function avatarLog(stage, details = {}) {
    avatarState = stage;
    scholar.dataset.avatarState = stage;
    console.info('[Avatar V148]', new Date().toISOString(), stage, details);
  }
  function isTransientAvatarError(error) {
    return /network|fetch|timeout|context|temporar|failed to fetch|load failed/i.test(String(error?.message || error));
  }

  function detectedBrowser() {
    const ua = navigator.userAgent || '';
    const tests = [
      [/EdgiOS\/([\d.]+)/, 'Microsoft Edge (iOS)'],
      [/EdgA?\/([\d.]+)/, 'Microsoft Edge'],
      [/OPR\/([\d.]+)/, 'Opera'],
      [/FxiOS\/([\d.]+)/, 'Firefox (iOS)'],
      [/Firefox\/([\d.]+)/, 'Firefox'],
      [/CriOS\/([\d.]+)/, 'Chrome (iOS)'],
      [/Chrome\/([\d.]+)/, 'Chrome'],
      [/Version\/([\d.]+).*Safari/, 'Safari']
    ];
    for (const [pattern, name] of tests) {
      const match = ua.match(pattern);
      if (match) return name + ' ' + match[1];
    }
    return 'Browser version unavailable';
  }

  function webglCompatibilityNotice() {
    return 'The 3D character needs WebGL 2. You can still explore the portfolio and ask questions here.';
  }
  const defaultZoom = Number(viewTools.querySelector('.scholar-size').defaultValue) / 100;
  let zoom = defaultZoom;
  scholar.style.setProperty('--scholar-zoom', String(defaultZoom));
  const actionChoices = actions.choices;
  wardrobe.append(viewTools);
  const field = key => viewTools.querySelector('.scholar-' + key);
  const clothing = field('clothing'),
    modelInput = field('model');
  const autoAction = field('auto-action'),
    follow = field('mouse-follow'),
    magic = field('magic-type'),
    cast = field('cast');
  const magicEnabled = () => field('magic-on').checked;
  magic.add(new Option('Random', 'random'));
  for (const item of spells) magic.add(new Option(item.label, item.id));
  const syncMagic = () => {
    cast.disabled = !magicEnabled();
    if (runtime?.ready && !transferring) {
      placePanel();
      scheduleAvoid();
    }
  };

  function defaults() {
    autoAction.checked = true;
    follow.checked = false;
    automaticMove = field('auto-move').checked = true;
    field('magic-on').checked = true;
    field('magic-off').checked = false;
    magic.value = 'random';
    syncMagic();
  }
  defaults();
  field('magic-on').addEventListener('change', syncMagic);
  field('magic-off').addEventListener('change', syncMagic);
  autoAction.addEventListener('change', () => {
    if (!autoAction.checked && !transferring && !arriving) {
      runtime?.play('idle');
      hideBubble();
    }
  });
  cast.addEventListener('click', () => {
    if (!magicEnabled() || !runtime?.ready || loading) return;
    if (!panel.hidden) open(false);
    toggleWardrobe(false);
    relocateTo(
      destination({
        manual: true
      }),
      true
    );
  });
  const resetGaze = () => runtime?.setGaze(0, 0);
  follow.addEventListener('change', resetGaze);
  window.addEventListener(
    'pointermove',
    e => {
      if (reduceMotion.matches || !follow.checked || !runtime?.ready || e.pointerType === 'touch')
        return;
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
      passive: true
    }
  );
  document.addEventListener('pointerleave', resetGaze);
  window.addEventListener('blur', resetGaze);
  viewTools
    .querySelector('.scholar-light')
    .addEventListener('input', e => runtime?.setLighting?.(Number(e.target.value) / 100));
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
  motionSelect.value = 'idle';

  function syncRotation() {
    if (runtime?.ready) {
      rotationInput.value = Math.round(runtime.rotation) % 360;
      tiltInput.value = Math.round(runtime.tilt || 0);
      rollInput.value = Math.round(runtime.roll || 0);
      viewTools.refresh();
    }
  }

  function setZoom(value) {
    if (transferring || arriving) return;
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
    viewTools.refresh();
    if (customPosition) {
      const next = scholar.getBoundingClientRect();
      customPosition = {
        x: r.right - next.width,
        y: r.bottom - next.height
      };
    }
    hideBubble();
    placePanel();
    placeScholar();
    scheduleAvoid();
  }
  rotationInput.addEventListener('input', () => runtime?.setRotation(Number(rotationInput.value)));
  sizeInput.addEventListener('input', () => setZoom(Number(sizeInput.value) / 100));
  field('reset-view').addEventListener('click', () => {
    if (transferring || arriving) return;
    const home = lowerCorner(viewport(), readBox(scholar));
    defaults();
    campus.reset();
    resetGaze();
    runtime?.setRotation(0);
    runtime?.setViewTilt(0, 0);
    field('light').value = 100;
    runtime?.setLighting(1);
    qualityInput.value = 'auto';
    runtime?.setQuality('auto');
    motionSelect.value = 'idle';
    runtime?.play('idle');
    syncRotation();
    setZoom(defaultZoom);
    const corner = lowerCorner(viewport(), readBox(scholar));
    if (customPosition && Math.hypot(home.x - customPosition.x, home.y - customPosition.y) > 3) {
      toggleWardrobe(false);
      relocateTo(corner, true);
    }
    placeScholar();
    if (currentModel?.id !== modelList?.default) void selectModel(modelList.default);
    else if (defaultOutfit) void changeOutfit(defaultOutfit);
  });
  field('auto-move').addEventListener('change', e => {
    automaticMove = e.target.checked;
    placePanel();
    scheduleAvoid();
  });
  field('play-motion').addEventListener('click', () => {
    if (!runtime?.ready || loading) return;
    if (transferring || arriving) return;
    clearTimeout(moodTimer);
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

    // Time out just the three quick controls. Keep an open settings sheet usable.
    menuTimer = setTimeout(() => {
      if (menu.contains(document.activeElement)) character.focus({ preventScroll: true });
      menu.hidden = true;
      scheduleAvoid();
    }, 7000);
  }
  // dismissal and preferences are page-memory only; no browser storage is required.
  function viewport() {
    const v = window.visualViewport;
    return {
      x: v?.offsetLeft || 0,
      y: v?.offsetTop || 0,
      w: v?.width || document.documentElement.clientWidth,
      h: v?.height || window.innerHeight
    };
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(Math.max(min, max), n));
  }
  // Position UI in the visual viewport, including after pinch zoom.
  function placeCompatibilityNotice() {
    if (compatibilityNotice.hidden) return;
    const v = viewport(),
      r = restore.getBoundingClientRect(),
      width = Math.min(320, Math.max(220, v.w - 24));
    compatibilityNotice.style.width = width + 'px';
    const h = compatibilityNotice.getBoundingClientRect().height;
    let left = clamp(r.right - width, v.x + 12, v.x + v.w - width - 12);
    let top = r.top - h - 10;
    if (top < v.y + 12) top = clamp(r.bottom + 10, v.y + 12, v.y + v.h - h - 12);
    compatibilityNotice.style.left = left + 'px';
    compatibilityNotice.style.top = top + 'px';
  }

  function placeScholar() {
    const v = viewport(),
      gap = 8;
    syncAvatarVisibility();
    if (scholar.hidden) {
      toggleMenu(false);
      placeCompatibilityNotice();
      return;
    }
    if (!transferring) {
      fitStage();
      const r = scholar.getBoundingClientRect();
      const { x, y } =
        customPosition ??
        lowerCorner(v, {
          w: r.width,
          h: r.height
        });
      scholar.style.left = clamp(x, v.x + gap, v.x + v.w - r.width - gap) + 'px';
      scholar.style.top = clamp(y, v.y + gap, v.y + v.h - r.height - gap) + 'px';
    }
    placeBubble();
    placeWardrobe();
    placeCompatibilityNotice();
  }

  function boxOf(r) {
    return {
      x: r.left,
      y: r.top,
      w: r.width,
      h: r.height
    };
  }
  // Inspect actual rendered text line boxes, not entire article containers.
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
  let nextClearance = 0;
  const readBox = el => boxOf(el.getBoundingClientRect());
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
      'main img:not(.campus-art),main video:not(.campus-motion),main canvas:not(.campus-air),main svg,main input,main button,main .btn,main summary,.top'
    )) {
      if (el.closest('.campus-folded,.campus-minimize')) continue;
      const o = readBox(el);
      if (o.w && o.h && o.y < v.y + v.h && o.y + o.h > v.y)
        boxes.push({
          ...o,
          weight: el.matches('.hero-portrait img') ? 0.45 : 1.8
        });
    }
    return boxes;
  }

  function destination({
    manual = false,
    note = null,
    near = false,
    anchor = null,
    side,
    obstacles
  } = {}) {
    const r = readBox(scholar),
      v = viewport(),
      chat = chatBox();
    return findPlace({
      v,
      header: headerEdge(),
      size: {
        w: r.w,
        h: r.h
      },
      rail: r.w - character.getBoundingClientRect().width,
      obstacles: obstacles || readingMap(v),
      anchor: anchor || r,
      chat,
      note,
      near,
      manual,
      side: side || (chat || (manual && r.x + r.w * 0.5 > v.x + v.w * 0.5) ? 'left' : 'right')
    });
  }

  let greetingExpires = 0;

  // Only the effect's transfer frame may change the anchor. Reconsider the
  // conversation after the final fully visible frame, never during a passage.
  function releasePassage() {
    transferring = false;
    delete scholar.dataset.magicPhase;
    delete scholar.dataset.magicStyle;
    scholar.inert = false;
    resetGaze();
    nextClearance = performance.now() + pauseBeforeCast('clearance');
  }

  function relocateTo(target, manual = false, dock = false) {
    if (!target || arriving || transferring || dismissed || !runtime?.ready || drag) return;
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
    scholar.dataset.magicPhase = 'preparing';

    function move() {
      if (id !== transferEpoch || moved) return;
      // A physical viewport change may clip an anchor. Preserve the intended
      // side and never pick a different destination because a panel opened.
      const v = viewport();
      const size = readBox(scholar);
      customPosition = {
        x: clamp(landing.x, v.x + 8, v.x + v.w - size.w - 8),
        y: clamp(landing.y, v.y + 8, v.y + v.h - size.h - 8)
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
      // Never make a missing effect look like a successful teleport.
      if (!moved) return;
      requestAnimationFrame(() => {
        if (id !== transferEpoch || transferring || dismissed) return;
        placePanel();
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
      finish
    });
  }

  function avoidPanel() {
    if (arriving || scholar.hidden || panel.hidden || transferring || drag || !runtime?.ready) return;
    const chat = chatBox();
    if (!figureTouchesPanel(readBox(character), chat, selected === 'doctoral')) return;
    const v = viewport();
    const stage = readBox(scholar);
    const corner = lowerCorner(v, stage, true);
    const target = intersection({ ...stage, ...corner }, chat, 3)
      ? destination({ side: 'left' })
      : corner;
    // This is the sole automatic exception to the interval between spells.
    if (target) relocateTo(target, false, true);
  }

  // Keep an actual air gap between the tip and the hair. When a visitor has
  // dragged the figure against the top, attach a rotated tail from the side.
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
          h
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
            h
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
              h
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
  }

  function showCloud(text, ms = 7200, first = false, requested = false) {
    if (
      scholar.hidden ||
      transferring ||
      arriving ||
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
    if (first && v.h - headerEdge() < 220) bubbleCopy.textContent = lines.shortWelcome;
    bubble.dataset.compact = String(width < 208);
    bubble.style.width = width + 'px';
    bubble.style.setProperty('--note-min', Math.round(width * 0.54) + 'px');
    placeBubble();
    // A visitor's click always gets a reply. Only unsolicited remarks yield to text.
    if (!requested && !first && readingMap(v).some(o => intersection(readBox(bubble), o, 4))) {
      hideBubble();
      return;
    }
    bubbleTimer = setTimeout(hideBubble, ms);
  }

  function say(text, gesture = 'welcome') {
    mood(gesture);
    showCloud(text);
  }
  let catalog = [],
    modelList = null,
    clothesList = null,
    currentModel = null,
    selected = '',
    defaultOutfit = '',
    changeId = 0;
  let loading = false,
    welcomedModel = false,
    modelError = false;
  // keep all lower-right UI hidden until a complete VRM or confirmed fallback is ready.

  canvas.hidden = true;
  scholar.dataset.renderMode = 'loading';
  const staticAvatar = document.createElement('div');
  staticAvatar.className = 'scholar-static-fallback';
  staticAvatar.hidden = true;
  staticAvatar.setAttribute('role', 'img');
  staticAvatar.setAttribute('aria-label', 'Static character illustration; 3D rendering unavailable');
  staticAvatar.innerHTML = `<svg viewBox="0 0 180 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="90" cy="248" rx="65" ry="8" fill="#162b4a" opacity=".15"/><path d="M38 249V174Q38 143 68 136L90 153 112 136Q142 143 142 174V249Z" fill="#253b5a"/><path d="M76 140 90 169 104 140 113 149 95 190 85 190 67 149Z" fill="#f6f6f4"/><path d="m90 166-8 16 8 34 8-34Z" fill="#6c87b1"/><rect x="80" y="118" width="20" height="33" rx="9" fill="#d9aa89"/><ellipse cx="90" cy="88" rx="43" ry="52" fill="#e6b998"/><path d="M47 91Q34 22 87 25q60-3 47 69l-9-24-12-20Q83 74 55 66Z" fill="#28354a"/><circle cx="76" cy="94" r="3" fill="#243044"/><circle cx="104" cy="94" r="3" fill="#243044"/><path d="M80 116q10 7 20 0" fill="none" stroke="#8c5d51" stroke-width="2" stroke-linecap="round"/></svg><span>Static character preview</span>`;
  scholar.querySelector('.scholar-figure').append(staticAvatar);
  const useStaticFallback = windowsChromeCompat;
  const compatibilityCopy = compatibilityNotice.querySelector('p');
  const compatibilityBrowser = compatibilityNotice.querySelector('.scholar-compatibility-browser');

  function syncAvatarVisibility() {
    // Never reveal a poster, launcher, canvas, or loading shell while the default
    // VRM is still downloading/initializing. The 3D stage becomes visible only
    // after createCharacter() has returned a ready runtime.
    const show3D = Boolean(
      preflightComplete && webglAvailable && modelReady && runtime?.ready && !dismissed && !fallbackMode
    );
    const showRestore = Boolean(
      preflightComplete && (compatibilityEntryAvailable || (webglAvailable && modelReady && dismissed))
    );
    document.documentElement.classList.toggle('avatar-room', show3D);
    const showStatic = Boolean(useStaticFallback && fallbackMode && !dismissed);
    scholar.hidden = !(show3D || showStatic);
    staticAvatar.hidden = !showStatic;
    canvas.hidden = !show3D;
    restore.hidden = !showRestore;
    restore.setAttribute('aria-label', webglAvailable ? 'Show avatar' : '3D preview information');
    if (show3D) compatibilityNotice.hidden = true;
  }

  function showCharacterFallback(item, reason) {
    ++transferEpoch;
    if (transferring) releasePassage();
    if (arriving) finishArrival();
    // This entry is reserved for a confirmed capability failure (for example,
    // no WebGL 2). It is not a loading placeholder and is never shown merely
    // because the VRM or its module is still downloading.
    campus.fallback(true, compatibilityNotice);
    fallbackMode = true;
    webglAvailable = false;
    modelReady = false;
    dismissed = !useStaticFallback;
    compatibilityEntryAvailable = true;
    scholar.dataset.renderMode = 'fallback';
    scholar.dataset.model = 'fallback';
    scholar.dataset.outfit = item?.id || selected;
    canvas.hidden = true;
    viewTools.hidden = true;
    menu.hidden = true;
    delete scholar.dataset.error;
    scholar.dataset.fallbackReason = String(reason || 'WebGL 2 unavailable');
    compatibilityCopy.textContent = webglCompatibilityNotice();
    compatibilityBrowser.textContent = 'Browser detected: ' + detectedBrowser();
    compatibilityNotice.hidden = true;
    syncAvatarVisibility();
    markSelection();
  }

  function hideIncompleteCharacter(error) {
    if (arriving) finishArrival();
    modelReady = false;
    compatibilityEntryAvailable = false;
    fallbackMode = false;
    scholar.hidden = true;
    restore.hidden = true;
    canvas.hidden = true;
    viewTools.hidden = true;
    delete scholar.dataset.error;
    scholar.dataset.model = 'unavailable';
    if (error)
      console.warn(
        'The 3D character was not displayed because its initial load did not complete.',
        error
      );
  }

  function clearCharacterFallback() {
    campus.fallback(false);
    fallbackMode = false;
    compatibilityEntryAvailable = false;
    modelReady = Boolean(runtime?.ready);
    delete scholar.dataset.renderMode;
    delete scholar.dataset.fallbackReason;
    canvas.hidden = false;
    staticAvatar.hidden = true;
    viewTools.hidden = false;
    syncAvatarVisibility();
    if (modelReady) placeScholar();
  }
  const wardrobeStatus = wardrobe.querySelector('.wardrobe-status'),
    wardrobeButton = scholar.querySelector('.scholar-action');

  function placeWardrobe() {
    if (wardrobe.hidden) return;
    const r = scholar.getBoundingClientRect(),
      v = viewport(),
      w = Math.min(338, v.w - 24);
    wardrobe.style.width = w + 'px';
    wardrobe.style.maxHeight = Math.max(60, v.h - 24) + 'px';
    const h = wardrobe.getBoundingClientRect().height;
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
    wardrobe.hidden = !value;
    wardrobeButton.setAttribute('aria-expanded', String(value));
    if (value) {
      hideBubble();
      resetGaze();
      syncRotation();
      placeWardrobe();
    } else scheduleAvoid();
  }

  function markSelection() {
    clothing.disabled = loading;
    modelInput.disabled = loading;
    wardrobeStatus.textContent = modelError ? 'Couldn’t apply that selection. Please try again.' : '';
  }

  function fillOptions(select, items, current) {
    select.textContent = '';
    for (const item of items) {
      const o = document.createElement('option');
      o.value = item.id;
      o.textContent = item.label;
      select.append(o);
    }
    select.value = current;
  }
  clothing.addEventListener('change', () => void changeOutfit(clothing.value));
  modelInput.addEventListener('change', () => void selectModel(modelInput.value));

  async function changeOutfit(id) {
    const item = catalog.find(x => x.id === id);
    if (!item || !runtime?.ready || loading) return;
    const current = ++changeId;
    modelError = false;
    markSelection();
    clothing.value = id;
    try {
      const committed = await runtime.wear(item);
      if (current !== changeId || !committed) return;
      selected = id;
      scholar.dataset.outfit = id;
      motionSelect.options[0].textContent = ['doctoral', 'seminar'].includes(id)
        ? 'At rest with notes'
        : 'At rest';
    } catch (error) {
      if (current !== changeId) return;
      clothing.value = selected;
      modelError = true;
      markSelection();
      placeWardrobe();
      console.warn('Outfit kept unchanged', error);
    }
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    ++recoveryGeneration;
    avatarLog('context-lost', { reason: 'Browser reported WebGL context loss' });
    webglAvailable = false;
    modelReady = false;
    // Keep this separate from permanent compatibility fallback.
    syncAvatarVisibility();
    try { runtime?.dispose?.(); } catch (error) {
      avatarLog('dispose-error', { message: String(error) });
    }
    runtime = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    ++recoveryGeneration;
    avatarLog('context-restored');
    // Do not initialize twice; a prior in-flight attempt may still be settling.
    void initializeWardrobe();
  });

  function nextAction() {
    if (arriving || transferring) return;
    toggleMenu(menu.hidden);
    hideBubble();
    if (!runtime?.ready || loading) return;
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
  document.addEventListener('pointerdown', e => {
    if (!scholar.contains(e.target)) toggleMenu(false);
  });
  scholar.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      toggleMenu(false);
      hideBubble();
      character.focus({
        preventScroll: true
      });
    }
  });

  function getCharacterModule() {
    return import('../runtime.js?v=149');
  }

  async function selectModel(id, preferred = '') {
    if (loading || transferring || arriving) return;
    const model = modelList.models.find(m => m.id === id);
    if (!model) return;
    const items = clothesList.outfits.filter(o => model.rig && o.rig === model.rig);
    const first = items.find(o => o.id === (model.defaultOutfit || clothesList.default)) || items[0];
    const chosen = items.find(o => o.id === preferred) || first || null;
    ++changeId;
    loading = true;
    modelError = false;
    markSelection();
    try {
      const mod = await getCharacterModule();
      const url = new URL('Model/' + model.file + '?v=145', characterBase).href;
      if (!runtime)
        runtime = await mod.createCharacter(
          canvas,
          url,
          () => !scholar.hidden,
          () => {},
          model.bytes,
          chosen,
          model.rig
        );
      else await runtime.switchAvatar(url, model.bytes, chosen, model.rig);
      currentModel = model;
      catalog = items;
      defaultOutfit = first?.id || '';
      selected = chosen?.id || '';
      fillOptions(modelInput, modelList.models, id);
      modelInput.parentElement.hidden = modelList.models.length < 2;
      fillOptions(clothing, items, selected);
      clothing.parentElement.hidden = !items.length;
      scholar.dataset.avatar = id;
      scholar.dataset.outfit = selected;
      scholar.dataset.model = 'vrm';
      runtime.setLighting(Number(field('light').value) / 100);
      runtime.setQuality(qualityInput.value);
      syncRotation();
      if (restoreAfterPhone && isPhone()) {
        dismissed = true;
        welcomed = true;
      }
      clearCharacterFallback();
      placePanel();
      placeScholar();
      scheduleAvoid();
      if (!welcomedModel) {
        welcomedModel = true;
        beginArrival();
      }
      idle.reset();
    } catch (error) {
      avatarLog('model-error', { message: String(error) });
      console.warn('Character unavailable', error);
      if (!runtime?.ready) {
        if (/WEBGL2_UNAVAILABLE|WebGL 2 is unavailable/i.test(String(error)))
          showCharacterFallback(null, String(error));
        else hideIncompleteCharacter(error);
      } else {
        modelInput.value = currentModel.id;
        modelError = true;
      }
      throw error;
    } finally {
      loading = false;
      markSelection();
      placeWardrobe();
    }
  }

  async function initializeWardrobe() {
    if (initializationPromise) return initializationPromise;
    if (runtime?.ready || dismissed || contextLost) return;
    const generation = recoveryGeneration;
    initializationPromise = (async () => {
      for (let attempt = 1; attempt <= 4; attempt++) {
        if (contextLost || generation !== recoveryGeneration) return;
        try {
          avatarLog('checking-webgl', { attempt });
          webglStatus = detectWebGL2(canvas);
          webglAvailable = webglStatus.supported;
          preflightComplete = true;
          if (!webglAvailable) throw Error(webglStatus.reason);
          avatarLog('loading-manifest', { attempt });
          [modelList, clothesList] = await Promise.all(
            ['Model/models.json?v=145', 'Clothing/outfits.json?v=145'].map(path =>
              assetJSON(new URL(path, characterBase))
            )
          );
          if (!modelList.models.some(m => m.id === modelList.default))
            throw Error('Missing default model');
          if (contextLost || generation !== recoveryGeneration) return;
          avatarLog('loading-model-and-materials', { attempt });
          await selectModel(currentModel?.id || modelList.default, selected);
          if (contextLost || generation !== recoveryGeneration) return;
          if (!runtime?.ready) throw Error('Runtime did not report ready');
          avatarLog('ready', { attempt });
          return;
        } catch (error) {
          avatarLog('retryable-failure', { attempt, message: String(error) });
          if (contextLost || generation !== recoveryGeneration) return;
          if (runtime?.ready) return;
          if (attempt < 4) {
            // Allow slow resource initialization without a fixed 12-second startup penalty.
            await avatarSleep(Math.min(1000 * 2 ** (attempt - 1), 5000));
            continue;
          }
          avatarLog('failed', { message: String(error) });
          if (!webglAvailable) showCharacterFallback(null, String(error));
          else if (useStaticFallback) showCharacterFallback(null, String(error));
          else hideIncompleteCharacter(error);
        }
      }
    })().finally(() => { initializationPromise = null; });
    return initializationPromise;
  }
  scholar.dataset.model = 'poster';

  async function loadAvatarLast() {
    await basePainted;
    await Promise.all([loadPages(), warmResearchIndex()]);
    // No arbitrary 12-second delay. Readiness follows actual model/material/runtime work.
    await new Promise(resolve => requestAnimationFrame(resolve));
    avatarLog('starting');
    await initializeWardrobe();
  }
  scholar.querySelector('.scholar-close').addEventListener('click', () => {
    if (transferring || arriving) return;
    if (isPhone()) rememberPhone(true);
    dismissed = true;
    idle.cancel();
    compatibilityNotice.hidden = true;
    runtime?.play('idle');
    hideBubble();
    syncAvatarVisibility();
    placePanel();
    placeScholar();
    restore.focus({
      preventScroll: true
    });
  });
  restore.addEventListener('click', () => {
    if (!webglAvailable || fallbackMode) {
      compatibilityCopy.textContent = webglCompatibilityNotice();
      compatibilityBrowser.textContent = 'Browser detected: ' + detectedBrowser();
      compatibilityNotice.hidden = false;
      placeCompatibilityNotice();
      return;
    }
    if (isPhone() && !panel.hidden) open(false);
    if (transferring || arriving) return;
    hideBubble();
    customPosition = null;
    rememberPhone(false);
    dismissed = false;
    compatibilityNotice.hidden = true;
    syncAvatarVisibility();
    placePanel();
    placeScholar();
    scheduleAvoid();
    character.focus({
      preventScroll: true
    });
    if (!runtime && !loading) {
      void initializeWardrobe();
    }
    idle.reset();
    if (panel.hidden) say(lines.return, 'welcome');
  });
  compatibilityNotice.querySelector('.scholar-compatibility-close').addEventListener('click', () => {
    compatibilityNotice.hidden = true;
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
  character.addEventListener('pointerdown', e => {
    if (transferring || arriving || zooming() || drag || (e.button !== 0 && e.button !== 2)) return;
    suppressClick = false;
    clearTimeout(avoidTimer);
    const r = scholar.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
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
            : 'move'
    };
    character.setPointerCapture(e.pointerId);
  });
  character.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (drag.moved) {
      hideBubble();
      if (drag.mode === 'move') {
        customPosition = {
          x: drag.left + dx,
          y: drag.top + dy
        };
        placeScholar();
      } else if (drag.mode === 'tilt') {
        runtime?.tiltViewBy((e.clientY - drag.lastY) * 0.45, (e.clientX - drag.lastX) * 0.45);
        syncRotation();
      } else {
        runtime?.rotateBy((e.clientX - drag.lastX) * 1.1);
        runtime?.tiltBy((e.clientY - drag.lastY) * 0.45);
        syncRotation();
      }
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    }
  });

  function endDrag(e) {
    if (!drag || drag.id !== e.pointerId) return;
    suppressClick = drag.moved || drag.button !== 0 || e.type !== 'pointerup';
    if (drag.moved && drag.mode === 'move') idle.reset();
    drag = null;
    placePanel();
    setTimeout(() => {
      suppressClick = false;
    }, 0);
    scheduleAvoid();
  }
  character.addEventListener('pointerup', endDrag);
  character.addEventListener('pointercancel', endDrag);
  character.addEventListener('lostpointercapture', endDrag);
  character.addEventListener('contextmenu', e => e.preventDefault());
  character.addEventListener('click', e => {
    if (e.button === 0 && !suppressClick && !transferring && !arriving) {
      nextAction();
    }
  });
  character.addEventListener('keydown', e => {
    if (transferring || arriving) return;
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
      ArrowDown: [0, 20]
    }[e.key];
    if (d) {
      e.preventDefault();
      const r = scholar.getBoundingClientRect();
      customPosition = {
        x: r.left + d[0],
        y: r.top + d[1]
      };
      idle.reset();
      hideBubble();
      placeScholar();
      scheduleAvoid();
    }
  });

  function placePanel() {
    if (panel.hidden) {
      restore.style.removeProperty('top');
      restore.style.removeProperty('left');
      restore.style.removeProperty('bottom');
      return;
    }
    const v = viewport(),
      phone = isPhone(),
      size = panelGeometry(v, header.getBoundingClientRect().bottom, phone);
    if (!scholar.hidden) {
      const stage = readBox(scholar);
      const fixed = !magicEnabled() || reduceMotion.matches;
      const anchor = fixed ? stage : lowerCorner(v, stage, true);
      const vertical = Math.floor(anchor.y - size.y - 6);
      const beside = v.x + v.w - anchor.x - stage.w - 20;
      // Keep a real landing area even on a phone. When motion is disabled,
      // move the sheet around the reader's chosen position instead.
      if (anchor.x + stage.w + 4 > size.x && (phone || fixed || size.w + stage.w + 32 > v.w)) {
        if (vertical >= 205) {
          size.limit = Math.min(size.limit, vertical);
          if (phone) size.h = Math.min(size.h, size.limit);
        } else if (beside >= 235) {
          size.w = Math.min(size.w, beside);
          size.x = v.x + v.w - size.w - 10;
        } else if (fixed && stage.x - v.x > 256) {
          size.w = Math.min(size.w, stage.x - v.x - 20);
          size.x = v.x + 10;
        } else if (fixed && v.y + v.h - stage.y - stage.h > 225) {
          size.y = stage.y + stage.h + 6;
          size.limit = v.y + v.h - size.y - 10;
          if (phone) size.h = Math.min(size.h, size.limit);
        }
      }
    }
    Object.assign(panel.style, {
      width: size.w + 'px',
      height: size.h === null ? 'auto' : size.h + 'px',
      maxHeight: size.limit + 'px',
      left: size.x + 'px',
      top: size.y + 'px',
      bottom: 'auto'
    });
    panel.classList.toggle('phone-sheet', phone);
    panel.classList.toggle('guide-short', size.limit < 270);
    if (phone) {
      Object.assign(restore.style, {
        left: v.x + v.w - 120 + 'px',
        top: v.y + v.h - 44 + 'px',
        bottom: 'auto'
      });
    } else {
      restore.style.removeProperty('top');
      restore.style.removeProperty('left');
      restore.style.removeProperty('bottom');
    }
  }

  function open(value, focus = false) {
    if (value) {
      idle.cancel();
      guideEngaged = true;
      hideBubble();
      toggleMenu(false);
      // Commit the visible, interactive sheet now. Overlap is evaluated separately.
      panel.hidden = false;
      document.documentElement.classList.add('library-open');
      chatReadyAt = performance.now() + 265;
      placePanel();
      mood('listening');
      if (focus && !isPhone())
        input.focus({
          preventScroll: true
        });
      revealResults();
      void warmResearchIndex();
      requestAnimationFrame(() => requestAnimationFrame(scheduleAvoid));
    } else {
      // A clearance already in flight may finish. Closing never orders a return trip.
      hideBubble();
      panel.hidden = true;
      document.documentElement.classList.toggle('library-open', false);
      placePanel();
      mood('idle');
      if (focus) {
        const trigger = launcher.getClientRects().length ? launcher : document.getElementById('phone-menu');
        trigger?.focus({ preventScroll: true });
      }
      placeScholar();
      idle.reset();
    }
    launcher.setAttribute('aria-expanded', String(value));
    launcher.setAttribute('aria-label', value ? 'Close questions' : 'Ask Stephen a question');
    scheduleAvoid();
  }
  // Conversation and motion preferences are independent.
  let guideEngaged = false,
    moodTimer = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function animateMood(value) {
    scholar.dataset.mood = value;
    const key = actions.inConversation[value];
    greetingExpires = 0;
    if (!key || !autoAction.checked || reduceMotion.matches || !runtime?.ready || scholar.hidden) return;
    if (transferring || arriving) {
      if (value === 'welcome' && !panel.hidden) greetingExpires = performance.now() + 7000;
      return;
    }
    // A reply supersedes the listening pose or an earlier greeting.
    if (runtime.action === 'idle' || value !== 'thinking' || runtime.action === 'wave')
      runtime.play(key);
  }

  function autoMoveAvailable() {
    return (
      automaticMove &&
      !arriving &&
      (welcomed || guideEngaged || !autoAction.checked) &&
      magicEnabled() &&
      !reduceMotion.matches &&
      !document.hidden &&
      !dismissed &&
      !scholar.hidden &&
      runtime?.ready &&
      panel.hidden
    );
  }

  function readerBusy() {
    const usingControls = !wardrobe.hidden || !menu.hidden || !bubble.hidden;
    const editing = document.activeElement?.matches('input,select,textarea,[contenteditable=true]');
    return (
      transferring ||
      drag ||
      zooming() ||
      loading ||
      runtime.action !== 'idle' ||
      usingControls ||
      editing ||
      !!window.getSelection()?.toString() ||
      performance.now() - quietSince < 3000
    );
  }

  function coversArticle(view, stage) {
    // Ignore intentional edge placements, including on narrow screens where
    // neither corner has a full empty margin. This prevents left/right loops.
    if (!awayFromEdges(view, stage)) return false;
    const figure = readBox(character);
    const hat = selected === 'doctoral';
    const text =
      'main :is(p,li,dt,dd,td,th,pre,blockquote,figcaption,h1,h2,h3,h4,h5,h6,summary,.hero-copy)';
    for (const element of document.querySelectorAll(text)) {
      const box = readBox(element);
      if (!box.w || !box.h || box.y >= view.y + view.h || box.y + box.h <= view.y) continue;
      if (!figureTouchesPanel(figure, box, hat)) continue;
      if (
        !element.closest('[hidden],.campus-folded,[inert]') &&
        getComputedStyle(element).visibility === 'visible'
      )
        return true;
    }
    return false;
  }

  function clearArticle() {
    if (!autoMoveAvailable() || transferring || drag || !wardrobe.hidden) return;
    const view = viewport();
    const stage = readBox(scholar);
    if (!awayFromEdges(view, stage)) return;

    // Recheck the actual position when the waiting period ends. Never queue
    // an old destination across scrolling, a new drag, or an open chat.
    const remaining = nextClearance - performance.now();
    if (remaining > 0 || readerBusy()) {
      avoidTimer = setTimeout(clearArticle, Math.max(1200, remaining));
      return;
    }
    if (coversArticle(view, stage)) relocateTo(oppositeCorner(view, stage));
  }

  function scheduleAvoid() {
    clearTimeout(avoidTimer);
    if (scholar.hidden) return;
    if (panel.hidden) {
      avoidTimer = setTimeout(clearArticle, pauseBeforeCast('settle'));
      return;
    }
    // The conversation must stay usable even with Auto Move turned off.
    avoidTimer = setTimeout(
      () => {
        if (!document.hidden && !dismissed && !loading && wardrobe.hidden) {
          placePanel();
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
    if (transferring || arriving) return;
    runtime?.play('idle');
    resetGaze();
    scheduleAvoid();
  });
  let robotTimer = 0,
    robotEpoch = 0;

  function animateRobot(value) {
    clearTimeout(robotTimer);
    const epoch = ++robotEpoch,
      base =
        {
          welcome: 8,
          happy: 8,
          thinking: 6,
          speaking: 8,
          care: 5,
          curious: 7,
          gratitude: 8,
          farewell: 8
        }[value] ?? 0;
    guide.dataset.frame = chatHost.dataset.frame = String(base);
    if (reduceMotion.matches || document.hidden) return;

    function cycle(seq, done) {
      let i = 0;

      function step() {
        if (epoch !== robotEpoch || document.hidden) return;
        if (i === seq.length) {
          guide.dataset.frame = chatHost.dataset.frame = String(base);
          done?.();
          return;
        }
        const [n, ms] = seq[i++];
        guide.dataset.frame = chatHost.dataset.frame = String(n);
        robotTimer = setTimeout(step, ms);
      }
      step();
    }

    function blink() {
      robotTimer = setTimeout(
        () =>
          cycle(
            [
              [1, 65],
              [2, 95],
              [1, 65]
            ],
            blink
          ),
        4200
      );
    }
    blink();
  }
  reduceMotion.addEventListener?.('change', () => animateRobot(guide.dataset.mood));
  document.addEventListener('visibilitychange', () => animateRobot(guide.dataset.mood));

  function mood(value) {
    clearTimeout(moodTimer);
    guide.dataset.mood = chatHost.dataset.mood = value;
    animateMood(value);
    animateRobot(value);
    panel.querySelector('.assistant-state').textContent = language.states[value] || language.states.idle;
    if (value !== 'idle' && value !== 'listening' && value !== 'thinking')
      moodTimer = setTimeout(() => {
        guide.dataset.mood = chatHost.dataset.mood = 'idle';
        animateRobot('idle');
        panel.querySelector('.assistant-state').textContent = language.states.idle;
      }, 7000);
  }
  let welcomed = false;
  let arriving = false;

  function finishArrival() {
    if (!arriving) return;
    arriving = false;
    scholar.inert = false;
    delete scholar.dataset.arrival;
    // Let the renderer commit its fully opaque resting frame before waving.
    requestAnimationFrame(() => {
      autoWelcome();
      scheduleAvoid();
    });
  }

  function beginArrival() {
    if (dismissed || guideEngaged || reduceMotion.matches || !magicEnabled()) {
      autoWelcome();
      return;
    }
    arriving = true;
    scholar.inert = true;
    scholar.dataset.arrival = 'preparing';
    const starlight = spells.find(spell => spell.id === 'starlight');
    // The renderer reports preparation failures without cutting off an active spell.
    runtime.cast(starlight, {
      arrivalOnly: true,
      direction: 1,
      onPhase: phase => {
        scholar.dataset.arrival = phase;
      },
      finish: finishArrival
    });
  }

  function autoWelcome() {
    if (
      arriving ||
      transferring ||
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
      showCloud(lines.welcome, 12000, true);
      idle.reset();
    };
    requestAnimationFrame(greet);
  }
  placeScholar();
  animateRobot('idle');
  setTimeout(autoWelcome, 1000);
  scheduleAvoid();
  let quietSince = performance.now();
  const pauseReading = () => {
    quietSince = performance.now();
  };
  for (const name of ['scroll', 'pointerdown', 'keydown', 'visibilitychange'])
    window.addEventListener(name, pauseReading, {
      passive: true
    });
  // Idle movement only starts while the conversation is closed.
  const idle = idleClock(autoMoveAvailable, () => {
    if (readerBusy() || performance.now() < nextClearance) return false;
    relocateTo(oppositeCorner(viewport(), readBox(scholar)));
    return transferring;
  });

  function restartIdle() {
    idle.reset();
    scheduleAvoid();
  }

  for (const key of ['auto-move', 'magic-on', 'magic-off', 'reset-view']) {
    field(key).addEventListener(key === 'reset-view' ? 'click' : 'change', restartIdle);
  }
  reduceMotion.addEventListener?.('change', restartIdle);
  document.addEventListener('visibilitychange', restartIdle);
  window.addEventListener('pagehide', idle.cancel);
  window.addEventListener('pageshow', restartIdle);

  function occasional() {
    const typing = document.activeElement?.matches('input,select,textarea,[contenteditable=true]');
    const available = (welcomed || guideEngaged) && autoAction.checked && runtime?.action === 'idle';
    const visible =
      !scholar.hidden && !document.hidden && !document.querySelector('#home[data-scenery-only]');
    const quiet = !typing && !window.getSelection()?.toString() && performance.now() - quietSince > 9000;
    const clear = panel.hidden && wardrobe.hidden && menu.hidden && bubble.hidden;
    if (
      available &&
      visible &&
      quiet &&
      clear &&
      !transferring &&
      !drag &&
      !loading &&
      !reduceMotion.matches
    ) {
      const note = noteDeck.next();
      showCloud(note.text, 7700);
      if (!bubble.hidden) runtime.play(note.gesture);
    }
    setTimeout(occasional, 92000 + Math.random() * 54000);
  }
  setTimeout(occasional, 94000 + Math.random() * 36000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) autoWelcome();
    else resetGaze();
  });
  input.addEventListener('input', () => mood(input.value.trim() ? 'listening' : 'idle'));
  input.addEventListener('blur', () => {
    if (guide.dataset.mood === 'listening') mood('idle');
  });
  // The local guide is usable independently of WebGL.
  const guideBody = panel.querySelector('.guide-body'),
    send = panel.querySelector('.guide-form button');
  let busy = false;

  function revealResults() {
    requestAnimationFrame(() => {
      if (!panel.hidden) {
        if (history.querySelectorAll('.guide-message').length > 1)
          guideBody.scrollTop = guideBody.scrollHeight;
        else guideBody.scrollTop = 0;
        scheduleAvoid();
      }
    });
  }

  function node(tag, text, parent, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }

  function message(text, outgoing = false) {
    const row = node(
      'div',
      '',
      history,
      'guide-message ' + (outgoing ? 'guide-outgoing' : 'guide-incoming')
    );
    const bubble = node('div', text, row, 'guide-chat-bubble');
    return {
      row,
      bubble
    };
  }

  function action(text, parent, fn) {
    const el = node('button', text, parent, 'guide-action');
    el.type = 'button';
    el.addEventListener('click', () => {
      if (!busy) fn();
    });
    return el;
  }

  function setBusy(value) {
    busy = value;
    send.disabled = value;
  }

  function retireOptions() {
    for (const b of history.querySelectorAll('.guide-action:not(:disabled)')) b.disabled = true;
  }

  function showAnswer(item, parent) {
    if (item.publication) {
      node('strong', item.title, parent, 'guide-publication-title');
      if (item.details) node('p', item.details, parent, 'guide-note');
    }
    node('p', item.body, parent, 'guide-answer-text');
    const urls = [
      ...new Set(
        (item.urls || []).filter(u =>
          /^https:\/\/github\.com\/stepheneon\/(?:voltstore|circuit-to-kernel)(?:\/blob\/main\/[^\s]+)?$/i.test(
            u
          )
        )
      )
    ];
    if (item.publication) {
      for (const link of item.urls || []) {
        try {
          const source = new URL(link, document.baseURI);
          if (
            source.protocol !== 'https:' &&
            !(source.protocol === 'http:' && source.origin === location.origin)
          )
            continue;
          const reference = node('a', source.hostname, parent, 'guide-note');
          reference.href = source.href;
          reference.target = '_blank';
          reference.rel = 'noopener noreferrer';
        } catch {
          // A malformed optional reference must not hide the answer.
        }
      }
      return;
    }
    if (urls.length) {
      const details = node('details', '', parent, 'guide-note');
      node('summary', 'GitHub', details);
      const refs = node('div', '', details, 'guide-reference-links');
      for (const url of urls) {
        let label = url.split('/blob/main/')[1] || url.split('/').pop();
        try {
          label = decodeURIComponent(label);
        } catch {}
        const a = node('a', label, refs);
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    }
  }

  function deliver(text, state = 'speaking', item = null) {
    const { bubble } = message(text);
    if (item) showAnswer(item, bubble);
    if (!panel.hidden) mood(state);
    revealResults();
    return bubble;
  }
  window.__PORTFOLIO_ASSISTANT_HOST__ = {
    panel,
    input,
    history,
    suggestions,
    guideBody,
    send,
    guide,
    chatHost,
    reduceMotion,
    language,
    node,
    message,
    action,
    setBusy,
    retireOptions,
    showAnswer,
    deliver,
    revealResults,
    mood,
    isBusy: () => busy
  };
  let assistantEnginePromise = null,
    researchWarmPromise = null;

  function loadResearchAssistantEngine() {
    if (window.__portfolioResearchEngineReady && typeof window.__portfolioResearchWarm === 'function') {
      return Promise.resolve(window.__portfolioResearchWarm()).then(() => true);
    }
    if (!assistantEnginePromise) {
      assistantEnginePromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL('research-assistant.js?v=142', portfolioAssetRoot).href;
        script.async = true;
        script.fetchPriority = 'high';
        script.onload = () => {
          if (typeof window.__portfolioResearchWarm === 'function') {
            Promise.resolve(window.__portfolioResearchWarm()).then(() => resolve(true), reject);
          } else if (window.__portfolioResearchEngineReady) {
            resolve(true);
          } else {
            reject(new Error('The local research assistant did not initialize.'));
          }
        };
        script.onerror = () =>
          reject(new Error('The local research assistant could not be loaded from this website.'));
        document.head.append(script);
      }).catch(error => {
        assistantEnginePromise = null;
        throw error;
      });
    }
    return assistantEnginePromise;
  }
  let researchRetryDelay = 1500;

  function warmResearchIndex() {
    if (researchWarmPromise) return researchWarmPromise;
    researchWarmPromise = loadResearchAssistantEngine()
      .then(() => {
        window.PortfolioResearch?.prepare();
        researchRetryDelay = 1500;
        return true;
      })
      .catch(error => {
        researchWarmPromise = null;
        const delay = researchRetryDelay;
        researchRetryDelay = Math.min(30000, researchRetryDelay * 2);
        console.warn('Local research index will retry automatically.', error);
        window.setTimeout(warmResearchIndex, delay);
        return false;
      });
    return researchWarmPromise;
  }
  // If the visitor asks before the assistant script is ready, queue the question
  // and start the local engine immediately; no consent or external service is involved.
  panel.querySelector('form').addEventListener('submit', event => {
    if (window.__portfolioResearchEngineReady) return;
    event.preventDefault();
    const query = input.value.trim();
    if (!query || busy) return;
    setBusy(true);
    window.__PORTFOLIO_PENDING_QUERY__ = query;
    input.value = '';
    const pending = message(lines.pending);
    pending.bubble.classList.add('guide-typing');
    window.__PORTFOLIO_PENDING_ROW__ = pending.row;
    void loadResearchAssistantEngine().catch(error => {
      if (window.__PORTFOLIO_PENDING_ROW__ !== pending.row) return;
      delete window.__PORTFOLIO_PENDING_ROW__;
      delete window.__PORTFOLIO_PENDING_QUERY__;
      if (!input.value) input.value = query;
      setBusy(false);
      pending.bubble.classList.remove('guide-typing');
      pending.bubble.textContent = lines.temporary;
      console.warn(error);
    });
  });
  panel.querySelector('.guide-examples').addEventListener('toggle', () => {
    placePanel();
    scheduleAvoid();
  });
  panel.querySelector('.guide-close').addEventListener('click', () => open(false, true));
  launcher.addEventListener('click', e => open(panel.hidden, e.detail === 0));
  void loadAvatarLast().catch(hideIncompleteCharacter);
  window.__portfolioReady = true;
  if (window.__portfolioQuestionRequested) {
    delete window.__portfolioQuestionRequested;
    open(true, false);
  }
  document.addEventListener('click', e => {
    if (
      !panel.hidden &&
      !e.composedPath().includes(guide) &&
      !e.composedPath().includes(panel) &&
      !e.composedPath().includes(scholar) &&
      !e.composedPath().includes(restore)
    )
      open(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!panel.hidden) open(false, true);
      else hideBubble();
    }
  });
  // Preserve the guide across same-document navigation, but close its bubble after a result is selected.
  panel.addEventListener('click', e => {
    if (e.target.closest('a[href], a[data-destination]') && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) open(false);
  });
  function reposition() {
    placePanel();
    if (!transferring) placeScholar();
    placeWardrobe();
    placeCompatibilityNotice();
    scheduleAvoid();
  }
  window.addEventListener('resize', reposition, {
    passive: true
  });
  window.visualViewport?.addEventListener('resize', reposition, {
    passive: true
  });
  window.visualViewport?.addEventListener('scroll', reposition, {
    passive: true
  });
  window.addEventListener('scroll', reposition, {
    passive: true
  });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(reposition);
    observer.observe(header);
    const panelObserver = new ResizeObserver(() => {
      if (!panel.hidden) scheduleAvoid();
    });
    panelObserver.observe(panel);
  }
}
initResearchGuide();
