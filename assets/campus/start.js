// Begin the scene independently of the guide, then reuse its controls in Settings.
import { campusSettings } from './campus.js?v=175';
import { makeSettings } from '../settings.js?v=175';

export const viewTools = makeSettings(document.createDocumentFragment());
export const campus = campusSettings(viewTools);

function decoded(image) {
  if (image.decode) return image.decode().catch(() => {});
  if (image.complete) return Promise.resolve();
  return new Promise((resolve) => {
    image.addEventListener('load', resolve, {
      once: true
    });
    image.addEventListener('error', resolve, {
      once: true
    });
  });
}

// A failed image should never take the rest of the site offline.
async function paintBase() {
  const icon = new Image();
  icon.fetchPriority = 'high';
  icon.src = new URL('../loba-expression-sprite.webp', import.meta.url).href;
  const images = [...document.images].filter((img) => !img.classList.contains('campus-art'));
  await Promise.all([campus.ready, document.fonts?.ready, decoded(icon), ...images.map(decoded)]);
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}
export const basePainted = paintBase();

window.addEventListener('portfolio-route', campus.mount);
export function sceneBusy() {
  return campus.busy;
}

// The calendar is independent of campus animation and survives in-page navigation.
import('./holidays.js?v=175').then(({ decorate }) => {
  const holiday = viewTools.querySelector('.scholar-holiday');
  let active, cleanup;
  function updateGreeting() {
    const home = document.querySelector('body.overview #home.hero');
    if (active === home) return;
    cleanup?.();
    active = home;
    cleanup = home ? decorate(home,holiday) : null;
  }
  window.addEventListener('portfolio-route', updateGreeting);
  updateGreeting();
}).catch(() => {});
