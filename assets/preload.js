import { warmTrack, musicIndex } from './character/extensions/music-cache.js?v=777';
import { pauseTransfers, prefetchStored, storagePlan } from './character/core/Algorithms/transfers.js?v=777';

const sleep = ms => new Promise(done => setTimeout(done, ms));
const idle = () => new Promise(done => globalThis.requestIdleCallback ? requestIdleCallback(done, { timeout: 1400 }) : setTimeout(done, 46));
const delays = new Map();
export function thumbnail(path) {
  const url = new URL('atelier/' + path, import.meta.url).href;
  if (delays.has(url)) return delays.get(url);
  const image = new Image();
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.src = url;
  const promise = image.decode().catch(() => {}).then(() => image);
  delays.set(url, promise);
  if (delays.size > 8) delays.delete(delays.keys().next().value);
  return promise;
}

// The game queue is deliberately separate from character decoding and GPU work.
// It stores the world's packed source files only; the game uploads terrain as needed.
export async function preloadGameAssets({ priority = 'low', items = null, shouldPause = () => false, onProgress = () => {} } = {}) {
  if (globalThis.localStudio) return { complete: false, skipped: true, reason: 'local-storage' };
  let list = items;
  if (!list) {
    const response = await fetch(new URL('packs.json?v=777', import.meta.url), { priority: 'low' });
    if (!response.ok) return { complete: false, reason: 'manifest-unavailable', done: 0, total: 0 };
    list = (await response.json()).game || [];
  }
  if (!Array.isArray(list) || !list.length) return { complete: true, done: 0, total: 0 };

  const plan = await storagePlan(list);
  if (!plan.cacheAvailable) return { complete: false, reason: 'cache-unavailable', done: 0, total: list.length, plan };
  let queue = list;
  if (!plan.enough) {
    queue = list.filter(item => item.core);
    const corePlan = await storagePlan(queue);
    if (!queue.length || !corePlan.cacheAvailable || !corePlan.enough) {
      return { complete: false, reason: 'quota', done: 0, total: list.length, planned: queue.length, plan };
    }
  }

  const net = navigator.connection;
  const lean = () => net?.saveData || /2g/.test(net?.effectiveType || '');
  const slow = () => lean() || net?.effectiveType === '3g' || net?.downlink < 2;
  let done = 0;
  performance.mark(priority === 'high' ? 'portfolio-game-cache-priority' : 'portfolio-game-cache-start');
  for (const item of queue) {
    if (priority === 'low') {
      while (shouldPause() || lean()) await sleep(900);
      do {
        await idle();
        if (shouldPause() || lean()) await sleep(900);
      } while (shouldPause() || lean());
    }
    let stored = await prefetchStored(item.path, { priority });
    while (stored === 'paused' && priority === 'low') {
      while (shouldPause() || lean()) await sleep(900);
      await idle();
      stored = await prefetchStored(item.path, { priority });
    }
    if (!stored) {
      performance.mark('portfolio-game-cache-incomplete');
      return { complete: false, reason: 'store-failed', done, total: list.length, planned: queue.length, plan };
    }
    done++;
    onProgress(done, queue.length, list.length);
    if (priority === 'low') await sleep(slow() ? 550 : 45);
  }
  const complete = queue.length === list.length;
  performance.mark(complete ? 'portfolio-game-cache-finished' : 'portfolio-game-cache-partial');
  return { complete, partial: !complete, reason: complete ? null : 'quota', done, total: list.length, planned: queue.length, plan };
}

// V675's original order is retained: chair, room catalogue, first curtain frames,
// first music tracks, remaining curtain/common images, remaining clothing, then item images.
// Only after every V675 stage is complete does the whole game-world cache begin.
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
      void runtime.pauseQueue(state);
      pauseTransfers(state);
    }
  };
  const touch = () => {
    quiet = performance.now() + 750;
    check();
  };
  const events = ['wheel', 'pointerdown', 'keydown', 'portfolio-route'];
  for (const e of events) window.addEventListener(e, touch, { passive: true, capture: true });
  document.addEventListener('visibilitychange', check);
  async function turn(extra = false) {
    do {
      check();
      if (pause || (extra && lean())) {
        await sleep(900);
        continue;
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
      if (await runtime.preload(list[i]).catch(() => true)) i++;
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
      await thumbnail(file);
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
      await thumbnail(file);
    }
    const game = await preloadGameAssets({
      priority: 'low',
      items: packs.game || [],
      shouldPause: () => { check(); return pause; },
    });
    performance.mark(game.complete ? 'portfolio-game-cache-ready' : 'portfolio-game-cache-partial');
    performance.mark('portfolio-queue-finished');
  } finally {
    for (const e of events) window.removeEventListener(e, touch, true);
    document.removeEventListener('visibilitychange', check);
    if (pause) void runtime.pauseQueue(false);
    pauseTransfers(false);
  }
}
