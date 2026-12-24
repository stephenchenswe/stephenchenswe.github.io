import {defaults} from '../../preferences.js';
import { audioFile } from '../../music-formats.js';
const base = new URL('../../music/', import.meta.url);
const modes = ['Sequential', 'Repeat all', 'Repeat one', 'Shuffle'];
const paths = {
  play: 'M7 4 20 12 7 20Z',
  pause: 'M6 4h4v16H6z M14 4h4v16h-4z',
  prev: 'M4 4h2v16H4z M20 4 7 12 20 20Z',
  next: 'M18 4h2v16h-2z M4 4 17 12 4 20Z',
  list: 'M4 6h1M9 6h11M4 12h1M9 12h11M4 18h1M9 18h11',
  order: 'M3 6h13M3 12h10M3 18h17m-4-4 4 4-4 4',
  loop: 'm16 2 4 4-4 4M4 12V9a3 3 0 0 1 3-3h13M8 22l-4-4 4-4m12-2v3a3 3 0 0 1-3 3H4',
  one: 'm16 2 4 4-4 4M4 11V9a3 3 0 0 1 3-3h13M8 22l-4-4 4-4m12-2v3a3 3 0 0 1-3 3H4M11 11l2-1v5',
  shuffle: 'M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-4-4 4 4-4 4',
};
function icon(id) {
  const solid = ['play', 'pause', 'prev', 'next'].includes(id);
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${solid ? 'currentColor' : 'none'}" stroke="${solid ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
}
async function read(url) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 5500);
  try {
    const response = await fetch(url, {
      signal: abort.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-cache',
      priority: 'low',
    });
    if (!response.ok) return [];
    const result = await response.json();
    return Array.isArray(result) ? result : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}
function clean(names) {
  return [...new Set(names.filter((name) => audioFile(name)))].sort((a, b) =>
    a.localeCompare(b, 'en', { numeric: true })
  );
}

export async function installMusic(tools) {
  const section = document.createElement('section');
  section.className = 'preferences audio-library';
  section.setAttribute('aria-label', 'Music');
  const control = (id, label, content) =>
    `<button type="button" class="track-${id}" title="${label}" aria-label="${label}">${content}</button>`;
  section.innerHTML = `<div class="automatic audio-heading">
      <label><span>Music</span><span class="track-title" aria-live="polite"></span>
        <input type="checkbox" role="switch" class="track-power" aria-label="Music" autocomplete="off">
      </label>
    </div>
    <div class="audio-row">
      <span class="music-motion" aria-hidden="true">
        <svg viewBox="0 0 38 28" fill="currentColor">
          <g class="music-note">
            <path d="M8 6.6 22 3.5V19h-2V8.1L10 10.4V21H8Z"/>
            <ellipse cx="6.5" cy="21" rx="3.9" ry="2.9" transform="rotate(-19 6.5 21)"/>
            <ellipse cx="18.5" cy="18.7" rx="3.9" ry="2.9" transform="rotate(-19 18.5 18.7)"/>
          </g>
          <g class="music-levels"><rect x="25" y="15" width="2.25" height="7" rx="1.1"/>
            <rect x="29" y="10" width="2.25" height="12" rx="1.1"/>
            <rect x="33" y="13" width="2.25" height="9" rx="1.1"/></g>
        </svg>
      </span>
      ${control('prev', 'Previous track', icon('prev'))}
      ${control('play', 'Play', icon('play'))}
      ${control('next', 'Next track', icon('next'))}
      ${control('mode', 'Sequential', icon('order'))}
      ${control('list', 'Playlist', icon('list'))}
    </div><ol class="track-choices" hidden></ol><div class="audio-feedback" role="status" hidden></div>`;
  const el = (id) => section.querySelector('.track-' + id);
  const audio = new Audio();
  audio.preload = 'none';
  let powered = defaults.music==='on',
    playing = false,
    mode = Math.min(3,Math.max(0,Number(defaults.musicMode)||0)),
    index = 0,
    revision = 0,
    tracks = [];
  let scanned = false,
    labelTimer;
  let previous = [];
  const power = el('power'),
    play = el('play'),
    toggle = el('list'),
    choices = el('choices');
  toggle.setAttribute('aria-expanded', 'false');
  const name = (path) => (path ? path.slice(0, path.lastIndexOf('.')) : '');
  const feedback = section.querySelector('.audio-feedback');
  const notice = (text) => {
    feedback.hidden = !text;
    feedback.textContent = text;
  };
  function playbackError() {
    pause();
    notice('Cannot play this track here. Choose another track or check the file.');
  }
  function sync() {
    power.checked = powered;
    play.innerHTML = icon(playing ? 'pause' : 'play');
    play.title = playing ? 'Pause' : 'Play';
    play.setAttribute('aria-label', play.title);
    el('title').textContent = name(tracks[index]);
    el('title').title = name(tracks[index]);
    el('prev').disabled = el('next').disabled = !powered || tracks.length < 2;
    play.disabled = !powered || !tracks.length;
    for (const [i, row] of Array.from(choices.querySelectorAll('button')).entries())
      row.setAttribute('aria-current', String(i === index));
  }

  const indicate = (active) =>
    section.classList.toggle('is-playing', active && powered && playing && !audio.paused && !audio.ended);
  audio.addEventListener('playing', () => indicate(true));
  for (const type of ['pause', 'ended', 'waiting', 'seeking', 'emptied', 'abort', 'error']) {
    audio.addEventListener(type, () => indicate(false));
  }
  audio.addEventListener('pause', () => {
    if (audio.paused && !audio.ended && playing && !audio.error) {
      playing = false;
      sync();
    }
  });
  function pause() {
    indicate(false);
    revision++;
    audio.pause();
    playing = false;
    sync();
  }

  async function start(position = index, remember = true) {
    if (!powered || !tracks[position]) return;
    notice('');
    const token = ++revision;
    if (position !== index && remember) previous.push(index);
    if (previous.length > 150) previous.shift();
    index = position;
    const url = new URL(encodeURIComponent(tracks[index]), base).href;
    if (audio.src !== url) {
      indicate(false);
      audio.src = url;
    } else if (audio.ended || audio.error) audio.load();
    playing = true;
    sync();
    try {
      await audio.play();
    } catch {
      if (token === revision) playbackError();
    }
  }

  function advance(natural) {
    const count = tracks.length;
    if (!count || !powered) return;
    if (natural && mode === 0 && index === count - 1) {
      pause();
      return;
    }
    if (natural && mode === 2) {
      void start(index);
      return;
    }
    const offset = mode === 3 && count > 1 ? 1 + Math.floor(Math.random() * (count - 1)) : 1;
    void start((index + offset) % count);
  }
  function updateTracks(items) {
    const old = tracks[index];
    const next = clean(items);
    if (choices.childElementCount && JSON.stringify(next) === JSON.stringify(tracks)) return;
    previous = [];
    tracks = next;
    index = Math.max(0, tracks.indexOf(old));
    choices.replaceChildren();
    for (const [i, path] of tracks.entries()) {
      const row = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name(path);
      b.title = path;
      const format = document.createElement('small');
      format.textContent = path.split('.').pop().toUpperCase();
      b.append(format);
      b.addEventListener('click', () => {
        choices.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        if (powered) void start(i);
        else {
          index = i;
          sync();
        }
      });
      row.append(b);
      choices.append(row);
    }
    if (!tracks.length) {
      const row = document.createElement('li');
      row.textContent = 'No tracks';
      choices.append(row);
    }
    sync();
  }

  async function discover() {
    if (scanned) return;
    const local = await read(new URL('../../music-index.json', import.meta.url));
    if (local.length) {
      const empty = !tracks.length;
      updateTracks(local);
      if (powered && empty) void start();
    }
    const match = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    if (!match) return;
    const root = new URL('../../../', import.meta.url);
    const project = root.pathname.split('/').filter(Boolean);
    if (project.length > 1) return;
    const repo = project[0] || location.hostname;
    if (!/^[a-z0-9_.-]+$/i.test(repo)) return;
    scanned = true;
    const directory = 'https://api.github.com/repos/' + match[1] + '/' + repo + '/contents/assets';
    const files = await read(directory);
    if (!files.some((entry) => entry.type === 'dir' && entry.name === 'music')) return;
    const entries = await read(directory + '/music');
    const found = clean(entries.filter((entry) => entry.type === 'file').map((entry) => entry.name));
    if (found.length) {
      const empty = !tracks.length;
      updateTracks(found);
      if (powered && empty) void start();
    }
  }
  power.addEventListener('change', () => {
    powered = power.checked;
    if (!powered) {
      notice('');
      pause();
      return;
    }
    sync();
    void start();
    void discover();
  });
  play.addEventListener('click', () => {
    if (playing) pause();
    else void start();
  });
  el('prev').addEventListener('click', () => {
    void start(previous.pop() ?? (index + tracks.length - 1) % tracks.length, false);
  });
  el('next').addEventListener('click', () => advance(false));
  el('mode').addEventListener('click', () => {
    mode = (mode + 1) % modes.length;
    const b = el('mode');
    b.innerHTML = icon(['order', 'loop', 'one', 'shuffle'][mode]);
    b.title = modes[mode];
    b.setAttribute('aria-label', b.title);
    clearTimeout(labelTimer);
    el('title').textContent = b.title;
    labelTimer = setTimeout(sync, 2100);
  });
  toggle.addEventListener('click', () => {
    choices.hidden = !choices.hidden;
    toggle.setAttribute('aria-expanded', String(!choices.hidden));
    if (!choices.hidden) void discover();
  });
  audio.addEventListener('ended', () => {
    if (playing) advance(true);
  });
  audio.addEventListener('error', () => {
    if (powered && audio.error) playbackError();
  });
  window.addEventListener('pagehide', pause);
  tools.querySelector('.preferences').after(section);
  el('mode').innerHTML=icon(['order','loop','one','shuffle'][mode]);
  el('mode').title=modes[mode];el('mode').setAttribute('aria-label',modes[mode]);
  updateTracks([]);
  const items = await read(new URL('../../music-index.json', import.meta.url));
  if (!tracks.length && items.length) {
    updateTracks(items);
    if (powered) void start();
  }
}
