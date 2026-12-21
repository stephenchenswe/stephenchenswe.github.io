// No element is committed while a core download, decode or trial frame is pending.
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
  if (!/^https?:$/.test(location.protocol)) return;
  let lastFailure;
  for (let attempt = 0; attempt <= 10; attempt++) {
    if (attempt) await sleep(Math.min(3000, 250 * 2 ** (attempt - 1)));
    if (document.hidden) await yieldToPage(scene);
    else await sleep(30);
    try {
      const suffix = '?v=179&attempt=' + attempt;
      const ui = await import('./character/core/controller.js' + suffix);
      const prepared = await ui.prepare(host, scene, attempt);
      return prepared.mount();
    } catch (error) {
      lastFailure = error;
      // A fresh tab can briefly contend with a closing WebGL context.
      if (error.message === 'WEBGL2_UNAVAILABLE' && attempt >= 2) break;
    }
  }
  console.info('Avatar stayed offline.', lastFailure?.message);
}
