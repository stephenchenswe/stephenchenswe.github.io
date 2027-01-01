import { warmTrack, musicIndex } from './character/extensions/music-cache.js?v=777';

const sleep = ms => new Promise(done => setTimeout(done, ms));
const idle = () => new Promise(done => globalThis.requestIdleCallback ? requestIdleCallback(done, { timeout: 1400 }) : setTimeout(done,
  46));
const delays = new Map();
export function thumbnail(path) {
  const url = new URL('atelier/' + path, import.meta.url).href;
  if (delays.has(url)) return delays.get(url);
  const image = new Image();
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.src = url;
  const promise = image.decode().catch (() => {}).then(() => image);
  delays.set(url, promise);
  if (delays.size > 8) delays.delete(delays.keys().next().value);
  return promise;
}

// The page and foreground fitting requests always have priority. This queue
// transfers one packed resource at a time. No second scene or VRM is created.
export async function background(scene, room, runtime, interacting) {
  const net = navigator.connection;
  const lean = () => net?.saveData || /2g/.test(net?.effectiveType || '');
  const slow = () => lean() || net?.effectiveType === '3g' || net?.downlink < 2;
  let pause = false, quiet = 0;
  const busy = () => document.hidden || room.active || interacting() || scene.sceneBusy() ||
    navigator.onLine === false || performance.now() < quiet || navigator.scheduling?.isInputPending?.();
  const check = () => {
    const state = !!busy();
    if (state !== pause) {
      pause = state;
      void runtime.pauseQueue(state)
    }
  };
  const touch = () => {
    quiet = performance.now() + 750;
    check()
  };
  const events = ['wheel', 'pointerdown', 'keydown', 'portfolio-route'];
  for (const e of events) window.addEventListener(e, touch, { passive: true, capture: true });
  document.addEventListener('visibilitychange', check);
  async function turn(extra = false) {
    do {
      check();
      if (pause || extra && lean()) {
        await sleep(900);
        continue
      }
      await idle();
      check();
      if (!pause) return;
    } while (true);
  }
  async function packed(list, extra = false) {
    let i = 0;
    while (i < list.length) {
      await turn(extra);
      if (await runtime.preload(list[i]).catch (() => true)) i++;
      await sleep(slow() ? 550 : 45);
    }
  }
  try {
    if (globalThis.localStudio) return;
    await turn();
    const response = await fetch(new URL('packs.json?v=777', import.meta.url), { priority: 'low' });
    if (!response.ok) return;
    const packs = await response.json();
    await packed(packs.chair);
    performance.mark('portfolio-chair-transfer-finished');
    await turn();
    await room.preload();
    const music = (await musicIndex()).slice(0, 3);
    for (const file of packs.curtain.slice(0, 3)) {
      await turn();
      await thumbnail(file)
    }
    let warmed = 0;
    for (const track of music) {
      await turn();
      if (await warmTrack(track)) warmed++;
    }
    if (warmed && warmed === music.length) performance.mark('portfolio-music-ready');
    for (const file of [...packs.curtain.slice(3), ...packs.common]) {
      await turn();
      await thumbnail(file);
    }
    await packed(packs.remaining, true);
    for (const file of packs.items) {
      await turn(true);
      await thumbnail(file)
    }
    performance.mark('portfolio-queue-finished');
  } finally {
    for (const e of events) window.removeEventListener(e, touch, true);
    document.removeEventListener('visibilitychange', check);
    if (pause) void runtime.pauseQueue(false);
  }
}
