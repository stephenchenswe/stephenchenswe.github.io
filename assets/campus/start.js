import { campusSettings } from './campus.js?v=193';
import { makeSettings } from '../settings.js?v=193';

export const viewTools = makeSettings(document.createDocumentFragment());
export const campus = campusSettings(viewTools);

function decoded(image) {
  if (image.decode) return image.decode().catch(() => {});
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
  const images = [...document.images].filter((img) => !img.classList.contains('campus-art'));
  await Promise.all([campus.ready, document.fonts?.ready, decoded(icon), ...images.map(decoded)]);
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}
export const basePainted = paintBase();

window.addEventListener('portfolio-route', campus.mount);
export function sceneBusy() {
  return campus.busy;
}

import('./holidays.js?v=193')
  .then(({ decorate }) => {
    const top = document.querySelector('header.top');
    if (top) decorate(top, viewTools.querySelector('.scholar-holiday'));
  })
  .catch(() => {});
