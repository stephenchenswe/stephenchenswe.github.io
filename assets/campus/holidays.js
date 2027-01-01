import { defaults as windows } from '../preferences.js?v=777';
const greetings = new Map([
  ['christmas', 'Merry Christmas'],
  ['eve', 'Happy New Year'],
  ['year', 'Happy New Year'],
  ['halloween', 'Happy Halloween'],
  ['thanks', 'Happy Thanksgiving'],
  ]);
function greeting(key) {
  return greetings.has(key) ? { key, text: greetings.get(key) } : null;
}

export function occasion(date = new Date(), selection = 'auto', config = windows) {
  if (selection !== 'auto') return greeting(selection);
  const month = date.getMonth() + 1, day = date.getDate(), today = month * 100 + day;
  const standard = {
    eve: today === 1231,
    year: today === 101,
    halloween: today === 1031,
    thanks: month === 11 && date.getDay() === 4 && day >= 22 && day <= 28,
    christmas: today === 1225
  };
  // A specific holiday keeps its day when a broad seasonal range overlaps it.
  let best = null, span = 1e6;
  for (const [id, active] of Object.entries(standard)) {
    const a = config[id + 'From'], b = config[id + 'To'];
    if (!/^\d\d-\d\d$/.test(a) || !/^\d\d-\d\d$/.test(b)) {
      if (active) return greeting(id);
      continue;
    }
    const start = +a.replace('-', ''), end = +b.replace('-', '');
    if (!(start <= end ? today >= start && today <= end : today >= start || today <= end)) continue;
    const ordinal = x => Date.UTC(2000, Math.floor(x / 100) - 1, x % 100) / 86400000;
    const days = (ordinal(end) - ordinal(start) + 366) % 366;
    if (days < span) {
      span = days;
      best = greeting(id)
    }
  }
  return best;
}
const star = '<path d="M0 -6 Q.7 -.9 5.6 0 Q.7 .9 0 6 Q-.7 .9 -5.6 0 Q-.7 -.9 0 -6Z"/>';
const sparkle = (x, y, k = 1) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') scale(' +
  k +
  ')" fill="#fff3bb"><g class="fete-spark">' +
  star +
  '</g></g>';
const ornament = {
  halloween: `<circle cx="23" cy="23" r="19.5" fill="#392844" stroke="#ffca85"/>
    <path d="M17 15Q22 6 29 8Q22 9 26 18M7 11Q12 8 15 12L16 9L17 12Q21 9 24 12Q18 11 16 16Q13 12 7 11" fill="#efc278"/>
    <path d="M23 17C2 8 1 43 20 40C25 42 40 42 41 28Q42 10 23 17" fill="#ff983c" stroke="#ffce71"/>
    <path d="M22 17Q10 28 21 40M26 17Q37 26 27 40" stroke="#d96523" fill="none" stroke-width="1.7"/>
    <path d="M12 21L21 25L14 27ZM34 21L26 25L33 27ZM13 30Q18 33 20 32L21 35L24 35L24 32Q30 33 34 29Q25 44 13 30" fill="#452338"/>
    ${sparkle(34, 9, 0.72)}${sparkle(7, 35, 0.53)}`,
  thanks: `<circle cx="24" cy="24" r="19" fill="#683934" stroke="#ffc282"/>
    <path d="M25 37L21 31L9 31L14 27L5 20L13 21L11 15L20 19L19 8L23 12L29 3L30 15L36 12L33 22L42 19L38 27L43 28L31 32Z" fill="#e97d3c"/>
    <path d="M29 3L23 12L19 8L20 19L11 15L13 21L5 20L14 27L9 31L21 31L25 37Z" fill="#ffc558"/>
    <path d="M23 44L27 13M25 26L15 21M25 31L35 24" fill="none" stroke="#ffedbc" stroke-width="1.6" stroke-linecap="round"/>
    ${sparkle(9, 33, 0.63)}${sparkle(39, 12, 0.73)}`,
};
function fireworks(eve) {
  const rays = Array.from(
    { length: 12 },
    (_, i) =>
    `<g transform="rotate(${i * 30} 24 23)" fill="${['#ffc885', '#f7f8ff', eve ? '#ed9da6' : '#94eaff'][i % 3]}"><path d="M23 19Q25 5 29 ${i % 2 ? 8 : 4}Q25 10 23 19Z"/><circle cx="29" cy="${i % 2 ? 7 : 3}" r="1.25"/></g>`
  ).join('');
  return `<circle cx="24" cy="24" r="19" fill="#243454" stroke="#ffe7ab"/><g class="fete-fire">${rays}</g>${sparkle(24, 23, 1.3)}${sparkle(42, 38, 0.6)}${sparkle(4, 14, 0.75)}`;
}

const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

function christmasPortrait(src) {
  const points =
    '0,-5 1.32,-1.65 4.76,-1.55 2.05,.66 2.94,4.05 0,2.1 -2.94,4.05 -2.05,.66 -4.76,-1.55 -1.32,-1.65';
  const stars = many(
    4,
    (k) =>
    `<g class="yuletide-lights" style="animation-delay:-${k * 0.69}s">${many(9, (i) => {
        const j = 4 * i + k,
          a = (j * Math.PI) / 18,
          r = 23.4 + Math.sin(j * 9) * 0.86;
        return `<polygon transform="translate(${24 + r * Math.cos(a)} ${24 + r * Math.sin(a)}) rotate(${j * 21}) scale(${j % 5 === 0 ? 0.48 : 0.19})" points="${points}" fill="url(#st-nick-gold)" stroke="#ae7424" stroke-width=".38"/>`;
      })}</g>`
  );
  return `<defs>
    <clipPath id="st-nick-clip"><circle cx="24" cy="24" r="21.2"/></clipPath>
    <linearGradient id="st-nick-gold" x1="0" y1="0" x2=".88" y2=".72">
      <stop stop-color="#90601b"/><stop offset=".24" stop-color="#fff5b9"/><stop offset=".51" stop-color="#deac40"/><stop offset=".76" stop-color="#fff7bf"/><stop offset="1" stop-color="#ae7323"/>
    </linearGradient></defs>
    <circle cx="24" cy="24" r="22.6" fill="#253933" stroke="url(#st-nick-gold)" stroke-width="1.5"/>
    <g clip-path="url(#st-nick-clip)"><image href="${src}" x="-22.5" y="1.5" width="94.4" height="188.4" preserveAspectRatio="none"/></g>
    <circle cx="24" cy="24" r="21.3" fill="none" stroke="url(#st-nick-gold)" stroke-width="1.2"/>
    ${stars}
    <g transform="translate(6 8) rotate(-29)" fill="url(#st-nick-gold)" stroke="#9f6929" stroke-width=".25">
      <path d="M0 0Q-8-9-11-3Q-14 2 0 1Q11 3 11-2Q11-8 0 0Z M-1 0Q-9-6-10-3Q-11-1-1 0M1 0Q10-2 10-3Q9-5 1 0" fill-rule="evenodd"/>
      <path d="M-1 0Q-6 3-9 11L-6 9L-5 11Q-5 4 0 1Q4 4 7 8L8 6L10 7Q5 1 1 0Z"/>
      <ellipse rx="2.2" ry="1.8"/></g>
    ${sparkle(42, 10, 0.63)}${sparkle(6, 36, 0.66)}${sparkle(33, 45, 0.6)}${sparkle(8, 6, 0.42)}`;
}

function chandeliers(key) {
  const winter = key === 'christmas',
  autumn = key === 'halloween' || key === 'thanks';
  const twig = many(28, (i) => {
    const n = i * 2.1,
    w = Math.sin((Math.PI * (i + 0.5)) / 28) * 10 + 6;
    return (
      '<path d="M0 ' +
      n +
      'l' +
      w +
      ' -14M0 ' +
      n +
      'l-' +
      w +
      ' -14" stroke="' +
      ['#134636', '#1e604b', '#4d7750', '#698853'][i % 4] +
      '" stroke-width="1.5"/>'
    );
    });
  const blossom = (
    x,
    y,
    r,
    hue,
    delay
  ) => `<g transform="translate(${x} ${y}) scale(${r})"><g class="fete-fire" style="animation-delay:-${delay}s">
    ${many(23, (i) => `<g transform="rotate(${(i * 360) / 23})"><path d="M0 7 Q-3 28 0 ${i % 2 ? 39 : 32}" stroke="${i % 3 ? hue : '#bf944d'}" stroke-linecap="round" stroke-width="1.25" fill="none"/><circle cy="${i % 2 ? 44 : 37}" r="1.5" fill="${hue}"/></g>`)}
    ${sparkle(0, 0, 1.6)}</g></g>`;
  const orbs = [
    [34, 98, 19],
    [93, 126, 26],
    [148, 79, 15],
  ]
    .map(
    ([x, y, r], i) => `
    <g transform="translate(${x} 5)"><g class="fete-sway" style="animation-delay:${-i * 1.8}s">
    <path d="M0 0V${y - r}" stroke="#b8893c"/>
    <rect x="-5" y="${y - r - 5}" width="10" height="8" rx="2" fill="#bc8f48"/>
    <circle cy="${y}" r="${r}" fill="url(#fete-${i === 1 ? 'crimson' : 'honey'})"/>
    <path d="M-${r} ${y}q${r} 11 ${2 * r} 0m-${2 * r} -5q${r} 11 ${2 * r} 0" stroke="#fce3a5" fill="none" stroke-width="1.25"/>
    ${sparkle(-r * 0.43, y - r * 0.45, 1.1)}
    </g></g>`
  )
    .join('');
  const boughs = many(
    12,
    (i) =>
    `<use href="#pine-needle" transform="translate(${i * 15} ${5 + Math.sin(i * 0.26) * 15}) rotate(${i % 2 ? 40 : -40}) scale(${0.51 + 0.15 * Math.cos(i * 2.9)})"/>`
  );
  const leaves = many(
    14,
    (i) =>
    `<g transform="translate(${15 + ((i * 53) % 153)} ${i * 11 + 5}) rotate(${i * 138}) scale(${0.31 + (i % 6) / 10})"><path d="M0 19l-5-8-12-3 5-3-12-12 12 2-3-12 9 6 6-15 6 15 9-6-3 12 12-2-12 12 5 3-12 3z" fill="${['#a44c2e', '#d08736', '#c0a052', '#934830'][i % 4]}"/><path d="M0 24V-18 M0 7L-14 -2 M0 7L14 -2" stroke="#ffdd89" fill="none"/></g>`
  );
  return `<svg viewBox="0 0 180 183" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
   <defs>
   <radialGradient id="fete-honey" cx=".3" cy=".25" r=".78"><stop stop-color="#fffbe9"/><stop offset=".27" stop-color="#ffe3a1"/><stop offset=".75" stop-color="#b76f23"/><stop offset="1" stop-color="#70401b"/></radialGradient>
   <radialGradient id="fete-crimson" cx=".32" cy=".28" r=".74"><stop stop-color="#ffcfb0"/><stop offset=".29" stop-color="#e75441"/><stop offset=".75" stop-color="#922030"/><stop offset="1" stop-color="#490d1e"/></radialGradient>
   <g id="pine-needle">${twig}</g></defs>
   ${
     winter
       ? orbs +
         boughs +
         `<path d="M0 10Q86 60 180 10" stroke="#c99454" fill="none"/>` +
         many(
           16,
           (i) =>
             `<circle class="fete-bulb" style="animation-delay:-${i * 0.21}s" cx="${i * 11 + 7}" cy="${9 + ((103 * (i + 0.5)) / 16) * (1 - (i + 0.5) / 16)}" r="2.6" fill="#ffe9a7"/>`
         ) +
         '<path d="M90 27C25-26 22 54 90 27C151-24 158 53 90 27L120 64 105 62 90 29 74 71 59 66Z" fill="#ae2633" stroke="#d59951" stroke-width="2"/><ellipse cx="90" cy="27" rx="9" ry="8" fill="url(#fete-crimson)"/>'
       : autumn
         ? leaves
         : blossom(96, 60, 1.24, '#bd593e', 1.3) +
           blossom(46, 125, 0.85, '#367d8b', 0.04) +
           blossom(142, 134, 0.61, '#b27c46', 2.35)
   }
  </svg>`;
}

export function decorate(top, selector) {
  const brand = top.querySelector('.brand'),
  motion = matchMedia('(prefers-reduced-motion:reduce)');
  if (!brand) return;
  let key = '',
  badge,
  decor,
  film,
  frame,
  midnight,
  home,
  canPlay = false,
  visible = false;
  const url = (file) => new URL('./celebrations/' + file, import.meta.url).href;
  const refreshMedia = () => {
    const run = visible && !document.hidden && !motion.matches;
    if (!film || run === canPlay) return;
    canPlay = run;
    if (!run) {
      film.pause();
      return;
    }
    if (!film.hasAttribute('src')) film.src = url(key + '.mp4');
    film.play().catch (() => {
      canPlay = false;
      });
  };
  function fitMargins() {
    frame = 0;
    if (!decor) return;
    const start = Math.max(0, top.getBoundingClientRect().bottom, home?.getBoundingClientRect().bottom || 0);
    const gap = innerHeight - start;
    visible = gap > 160 && !decor.hidden;
    decor.style.top = Math.ceil(start) + 'px';
    decor.style.setProperty('--free', Math.max(0, gap) + 'px');
    decor.classList.toggle('in-view', visible);
    refreshMedia();
  }
  function scroll() {
    if (decor && !frame) frame = requestAnimationFrame(fitMargins);
  }
  function fit() {
    if (!badge) return;
    const rect = brand.getBoundingClientRect();
    const free = rect.left - top.getBoundingClientRect().left;
    const row = free < 174;
    const width = row ? Math.min(238, document.documentElement.clientWidth - 24) : Math.min(326, free - 32);
    badge.classList.toggle('inline-row', row);
    badge.style.width = width + 'px';
    badge.style.setProperty('--piece', Math.min(43, width * 0.148) + 'px');
    home = document.querySelector('body.overview #home.hero');
    const main =
      document.querySelector('main.casepage') ||
      document.querySelector('main section:not(#home) .wrap') ||
      document.querySelector('main .wrap');
    const limits = main?.getBoundingClientRect();
    const gutter = Math.min(
      free - 30,
      limits?.left || 0,
      document.documentElement.clientWidth - (limits?.right || innerWidth)
      );
    const w = Math.floor(Math.min(265, gutter - 36, innerHeight * 0.33));
    decor.hidden = w < 92;
    decor.style.setProperty('--side-width', Math.max(0, w) + 'px');
    decor.style.setProperty('--inset', Math.max(0, (gutter - w) / 2) + 'px');
    fitMargins();
  }
  function clear() {
    canPlay = false;
    if (film) {
      film.pause();
      film.removeAttribute('src');
      film.load();
    }
    badge?.remove();
    decor?.remove();
    badge = decor = film = null;
  }
  function refresh() {
    const now = new Date(),
    o = occasion(now, selector?.value || 'auto');
    if ((o?.key || '') !== key) {
      clear();
      key = o?.key || '';
      if (o) {
        badge = document.createElement('div');
        badge.className = 'campus-greeting';
        badge.dataset.holiday = key;
        badge.setAttribute('role', 'img');
        badge.setAttribute('aria-label', o.text);
        badge.innerHTML = `<svg aria-hidden="true" viewBox="0 0 48 48">${key === 'christmas' ? christmasPortrait(url('santa.webp')) : ornament[key] || fireworks(key === 'eve')}</svg>
          <span class="fete-script">${o.text}</span><i></i><i></i><i></i>`;
        if (key === 'christmas') {
          badge.insertAdjacentHTML(
            'beforeend',
            `<svg class="winter-flourish" viewBox="0 0 240 44" preserveAspectRatio="none" aria-hidden="true">
            <path d="M5 38 C44 25 172 52 222 35 Q241 29 230 28 Q224 26 221 33" stroke="#ca893a" stroke-opacity=".68" stroke-width=".94" fill="none"/>
            <path class="winter-trail" pathLength="1" d="M5 38 C44 25 172 52 222 35 Q241 29 230 28 Q224 26 221 33" stroke="#ffe188" stroke-width="1.8" stroke-linecap="round" fill="none"/>
            <g fill="url(#st-nick-gold)">${many(
              4,
              (j) =>
                `<g class="yuletide-lights" style="animation-delay:-${0.67 * j}s">${many(22, (i) => {
                  const t = (4 * i + j) / 88,
                    x = 9 + t * 211,
                    y = 37 + 2.55 * Math.sin(t * 6 - 2.7) + Math.cos(31 * t + j) * 2.3;
                  return `<g transform="translate(${x} ${y}) scale(${i % 8 === 2 ? 0.37 : 0.09})">${star}</g>`;
                })}</g>`
            )}</g>
            <g class="winter-comet"  fill="#f7bd51">${star}</g></svg>`
          );
        }
        top.prepend(badge);
        decor = document.createElement('div');
        decor.className = 'festive-margins';
        decor.dataset.holiday = key;
        decor.setAttribute('aria-hidden', 'true');
        decor.inert = true;
        decor.innerHTML = `<div class="fete-scene"><div class="fete-window"></div><div class="fete-finish">✦</div></div>
          <div class="fete-hanging">${chandeliers(key)}</div>`;
        const pane = decor.querySelector('.fete-window');
        {
          pane.style.backgroundImage = 'url("' + url(key + '.webp') + '")';
          if (['christmas', 'eve', 'year'].includes(key)) {
            film = document.createElement('video');
            film.loop = film.muted = film.defaultMuted = film.playsInline = true;
            film.preload = 'none';
            film.setAttribute('muted', '');
            film.setAttribute('playsinline', '');
            film.disablePictureInPicture = true;
            film.disableRemotePlayback = true;
            film.addEventListener('playing', () => film?.classList.add('rolling'));
            film.addEventListener('error', () => film?.classList.remove('rolling'));
            pane.append(film);
          }
        }
        for (let i = 0; i < 14; i++) {
          let mote = document.createElement('b');
          mote.style.cssText =
            'left:' +
            (((i * 71 + 9) % 92) + 4) +
            '%;top:' +
            (((i * 37 + 24) % 83) + 6) +
            '%;animation-delay:-' +
            i * 0.46 +
            's';
          pane.append(mote);
        }
        document.body.append(decor);
        fit();
      }
    }
    clearTimeout(midnight);
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    midnight = setTimeout(refresh, Math.min(60000, Math.max(20, next - now + 16)));
    refreshMedia();
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
  ro?.observe(top);
  ro?.observe(brand);
  const events = [
    [window, 'resize', fit],
    [window, 'scroll', scroll],
    [window, 'portfolio-route', fit],
    [window, 'pageshow', refresh],
    [document, 'visibilitychange', refresh],
    [selector, 'change', refresh],
    [motion, 'change', refreshMedia],
  ];
  events.forEach(([node, event, fn]) => node?.addEventListener?.(event, fn, { passive: true }));
  refresh();
  return () => {
    events.forEach(([node, event, fn]) => node?.removeEventListener?.(event, fn));
    ro?.disconnect();
    clearTimeout(midnight);
    cancelAnimationFrame(frame);
    clear();
  };
}
