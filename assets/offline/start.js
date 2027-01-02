(() => {
  'use strict';

  const base = new URL('../', document.currentScript.src);
  const campus = 'campus/start.js';
  const guide = 'guide/guide.js';
  if (location.protocol !== 'file:') {
    for (const path of (globalThis.campusDirect?["world/start.js"]:[campus,guide])) {
      void import(new URL(path + '?v=804', base).href);
    }
    return;
  }

  const message=document.createElement('p');
  message.style.cssText='position:fixed;z-index:99999;bottom:12px;left:4%;right:4%;background:#12202c;color:#fff;padding:15px;text-align:center;font:16px Georgia';
  message.textContent='Open Campus Archipelago over HTTP or HTTPS. For local preview, start a web server in the folder containing index.html.';
  document.body.append(message);
})();
