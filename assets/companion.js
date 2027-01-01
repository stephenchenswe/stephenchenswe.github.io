const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function yieldToPage(scene) {
  const start = performance.now();
  do {
    if (document.hidden) {
      await new Promise((resolve) => document.addEventListener('visibilitychange', resolve, { once: true }));
    }
    if ('requestIdleCallback' in window) {
      await new Promise((resolve) => requestIdleCallback(resolve, { timeout: 800 }));
    } else await sleep(42);
    if (!document.hidden && !scene.sceneBusy() && !navigator.scheduling?.isInputPending?.()) return;
    await sleep(180);
  } while (document.hidden || performance.now() - start < 2600);
}

export async function boot(host, scene) {
  if (!/^https?:$/.test(location.protocol)&&!globalThis.localStudio) return;
  let lastFailure;
  for (let attempt = 0; attempt <= 10; attempt++) {
    if (attempt) await sleep(Math.min(3000, 250 * 2 ** (attempt - 1)));
    await yieldToPage(scene);
    try {
      const ui = globalThis.localStudio
        ? await import(globalThis.__localModules['character/core/controller.js'])
        : await import('./character/core/controller.js?v=777' + (attempt?'&attempt='+attempt:''));
      const prepared = await ui.prepare(host, scene, attempt);
      return prepared.mount();
    } catch (error) {
      lastFailure = error;
      console.warn('Avatar initialization',attempt,error.message,error.detail||error.stack);

      if (error.message === 'WEBGL2_UNAVAILABLE' && attempt >= 2) break;
    }
  }
  console.warn('Avatar unavailable',lastFailure?.message);
}
