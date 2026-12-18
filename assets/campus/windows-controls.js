// Windows-only: do not initialize the 3D character. Keep scene settings accessible.
import { viewTools, campus } from './start.js?v=144';

const button = document.createElement('button');
button.type = 'button';
button.className = 'scholar-restore';
button.textContent = 'Ambience';
button.title = 'Ambience settings and Windows avatar compatibility information';
button.setAttribute('aria-expanded', 'false');
button.setAttribute('aria-controls', 'windows-scene-controls');

const panel = document.createElement('aside');
panel.id = 'windows-scene-controls';
panel.className = 'scholar-wardrobe windows-scene-controls';
panel.hidden = true;
panel.setAttribute('role', 'dialog');
panel.setAttribute('aria-label', 'Windows compatibility and scene settings');
const header = document.createElement('header');
const heading = document.createElement('strong');
heading.textContent = '3D avatar compatibility';
const close = document.createElement('button');
close.type = 'button';
close.className = 'wardrobe-close';
close.textContent = '×';
close.setAttribute('aria-label', 'Close compatibility information');
header.append(heading, close);
const message = document.createElement('p');
message.textContent = 'The 3D avatar is disabled on Windows in this website version. This is a Windows-specific compatibility setting, not a detected browser error. Weather, season, and day/night controls remain available below.';
const browser = document.createElement('small');
browser.className = 'scholar-compatibility-browser';
browser.textContent = 'Browser: ' + (navigator.userAgent || 'Unknown');
panel.append(header, message, browser);
const weatherSection = viewTools.querySelector('.campus-controls');
if (weatherSection) panel.append(weatherSection);
function toggle(open) {
  panel.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
}
button.addEventListener('click', () => toggle(panel.hidden));
close.addEventListener('click', () => toggle(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !panel.hidden) toggle(false);
});
document.body.append(button, panel);
void campus;
