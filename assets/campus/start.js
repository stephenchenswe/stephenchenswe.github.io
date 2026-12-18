// Begin the scene independently of the guide, then reuse its controls in Settings.
import { campusSettings } from './campus.js?v=143';
import { makeSettings } from '../character/Algorithms/settings.js?v=142';

export const viewTools = makeSettings(document.createDocumentFragment());
export const campus = campusSettings(viewTools);

function decoded(image) {
  if (image.decode) return image.decode().catch(() => {});
  if (image.complete) return Promise.resolve();
  return new Promise(resolve => {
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
  const images = [...document.images].filter(img => !img.classList.contains('campus-art'));
  await Promise.all([campus.ready, document.fonts?.ready, decoded(icon), ...images.map(decoded)]);
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}
export const basePainted = paintBase();

// The six complete routes share a single bundle. Native links also work without it.
export function loadPages() {
  return new Promise(resolve => {
    function requestPages(attempt) {
      const pages = document.createElement('script');
      pages.src = new URL('../../pages-data.js?v=143', import.meta.url).href;
      pages.fetchPriority = 'high';

      function retry() {
        pages.remove();
        if (attempt < 2) {
          window.setTimeout(() => requestPages(attempt + 1), 750 * (attempt + 1));
          return;
        }
        console.warn('Page data unavailable. Native page links remain available.');
        resolve();
      }

      pages.onload = () => {
        if (!window.PORTFOLIO_PAGES?.['index.html']) {
          retry();
          return;
        }
        window.dispatchEvent(new Event('portfolio-pages-ready'));
        resolve();
      };
      pages.onerror = retry;
      document.head.append(pages);
    }

    requestPages(0);
  });
}
