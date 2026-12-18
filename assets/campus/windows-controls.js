// Windows-only alternative: keep campus controls, never initialize the 3D character.
import { viewTools, campus } from './start.js?v=144';

const button = document.createElement('button');
button.type = 'button';
button.className = 'scholar-restore';
button.textContent = 'Show avatar';
button.setAttribute('aria-label', 'Show weather and scene controls');
button.setAttribute('aria-expanded', 'false');
button.setAttribute('aria-controls', 'windows-scene-controls');

const panel = document.createElement('aside');
panel.id = 'windows-scene-controls';
panel.className = 'scholar-wardrobe windows-scene-controls';
panel.hidden = true;
panel.setAttribute('aria-label', 'Weather and scene settings');
panel.innerHTML = '<header><strong>Scene settings</strong><button type="button" class="wardrobe-close" aria-label="Close scene settings">×</button></header>';
const weatherSection = viewTools.querySelector('.campus-controls');
if (weatherSection) panel.append(weatherSection);

function toggle(open) {
  panel.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
}
button.addEventListener('click', () => toggle(panel.hidden));
panel.querySelector('.wardrobe-close').addEventListener('click', () => toggle(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !panel.hidden) toggle(false);
});
document.body.append(button, panel);

// The campus renderer is independent of the 3D character and already listens
// to these original form controls. No avatar assets or WebGL model are requested.
void campus;
