import { campusSettings } from './campus.js?v=777';
import { makeSettings } from '../settings.js?v=777';

export const viewTools = makeSettings(document.createDocumentFragment());
export const campus = campusSettings(viewTools);

function decoded(image) {
  if (image.decode) return image.decode().catch (() => {});
  if (image.complete) return Promise.resolve();
  return new Promise((resolve) => {
    image.addEventListener('load', resolve, {
      once: true,
      });
    image.addEventListener('error', resolve, {
      once: true,
      });
    });
}

async function paintBase() {
  const icon = new Image();
  icon.fetchPriority = 'high';
  icon.src = new URL('../loba-expression-sprite.webp', import.meta.url).href;
  const images = [...document.images].filter((img) => !img.classList.contains('campus-art') && img.loading !== 'lazy' &&
    img.getBoundingClientRect().top < innerHeight);
  const optional = Promise.allSettled([document.fonts?.ready, decoded(icon), ...images.map(decoded)]);
  // A failed portrait or font cannot substitute for the scene readiness signal.
  await Promise.allSettled([campus.ready, Promise.race([optional, new Promise(done => setTimeout(done, 8000))])]);
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

export const basePainted = paintBase();

window.addEventListener('portfolio-route', campus.mount);
export function sceneBusy() {
  return campus.busy;
}

import('./holidays.js?v=777')
  .then(({ decorate }) => {
  const top = document.querySelector('header.top');
  if (top) decorate(top, viewTools.querySelector('.scholar-holiday'));
  })
  .catch (() => {});
