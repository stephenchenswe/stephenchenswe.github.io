// Manual previews share the exact artwork used by the visitor-local calendar.
const greetings = new Map([
  ['christmas','Merry Christmas'],['eve','Happy New Year'],['year','Happy New Year'],
  ['halloween','Happy Halloween'],['thanks','Happy Thanksgiving']
]);
function greeting(key) {
  return greetings.has(key) ? {key,text:greetings.get(key)} : null;
}
export function occasion(date = new Date(), selection = 'auto') {
  if (selection !== 'auto') return greeting(selection);
  const month = date.getMonth()+1, day = date.getDate();
  if (month===12 && day===31) return greeting('eve');
  if (month===1 && day===1) return greeting('year');
  if (month===10 && day===31) return greeting('halloween');
  if (month===11 && date.getDay()===4 && day>=22 && day<=28) return greeting('thanks');
  if (month===12 && day===25) return greeting('christmas');
  return null;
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
  christmas: `<circle cx="24" cy="25" r="19" fill="#143d40" stroke="#f5ce76" stroke-width="1.2"/>
   <path d="M12 38L19 31L13 32L21 22L17 23L24 12L31 23L27 22L35 32L29 31L36 38Z" fill="#599686"/>
   <path d="M24 13L19 21L23 20L17 29L26 26L21 34L33 32L36 38L12 38L19 31L13 32L21 22L17 23Z" fill="#96c8a1"/>
   <path d="M18 23Q26 25 30 21M15 31Q25 34 32 27" fill="none" stroke="#ffe393" stroke-width="1.7"/>
   <g fill="#ff7963"><circle cx="21" cy="27" r="1.8"/><circle cx="29" cy="34.5" r="2"/><circle cx="26" cy="19" r="1.4"/></g>
   ${sparkle(24, 10, 1.12)}${sparkle(10, 23, 0.51)}${sparkle(37, 18, 0.56)}`,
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

// Hand-lettered strokes avoid device-dependent script fonts. Advances are in viewBox units.
const glyph = {
  ' ': [9, ''],
  H: [29, 'M-2 13C1 0 16 2 12 10L4 31M30 3Q26 5 24 13L19 27Q17 34 28 23M3 21Q11 15 28 15'],
  M: [37, 'M-2 15C-1 8 10 0 15 5Q10 26 1 31M14 5Q9 38 16 25L30 5Q19 41 37 23'],
  N: [30, 'M-2 14Q3 3 12 4L3 30M12 4Q12 23 19 30Q24 5 32 3'],
  Y: [26, 'M-2 11C13 -2 -1 33 14 21Q19 17 24 5C18 24 13 43 2 39C-5 37 17 27 26 23'],
  C: [26, 'M20 13C38 -9 4 5 3 23Q2 39 26 23'],
  T: [25, 'M-3 13Q-1 2 13 5Q28 8 31 2M17 6L8 27Q5 36 19 23'],
  a: [16, 'M0 23C7 10 15 15 9 23C0 36 -3 26 4 19M13 15Q4 38 16 23'],
  e: [12, 'M0 23C13 22 9 10 3 18Q-5 37 12 23'],
  g: [16, 'M0 23C6 11 15 15 9 23C0 35 -3 26 4 19M13 15C10 24 7 42 -1 40Q-7 38 16 23'],
  h: [16, 'M0 23Q22 -5 10 4Q7 6 0 29Q16 6 10 23Q6 35 16 23'],
  i: [8, 'M0 23L4 16Q-3 38 8 23M6 10l.5 -1'],
  k: [15, 'M0 23Q21 -4 10 4Q7 6 0 29M2 23Q13 10 13 17Q13 21 6 23Q8 35 15 23'],
  l: [9, 'M0 23Q17 -3 9 4Q3 10 1 22Q-1 36 9 23'],
  m: [24, 'M0 23L5 16L1 29Q16 6 9 24L7 29Q22 5 17 23Q13 35 24 23'],
  n: [16, 'M0 23L5 16L1 29Q17 5 10 24Q6 35 16 23'],
  o: [14, 'M0 23C6 7 16 18 7 27C1 33 -3 25 5 17M6 17Q6 23 14 23'],
  p: [15, 'M0 23L5 15L-3 40M3 22Q14 9 12 21C9 35 0 27 5 26Q9 30 15 23'],
  r: [13, 'M0 23L6 14Q5 19 11 17Q2 34 13 23'],
  s: [12, 'M0 23L8 14Q5 18 8 24C9 33 -3 29 2 26Q6 31 12 23'],
  t: [10, 'M0 23L9 7L2 24Q0 34 10 23M0 15L13 15'],
  v: [14, 'M0 23L5 15C-2 35 8 31 11 18Q9 23 14 23'],
  w: [21, 'M0 23L5 15Q-2 41 11 18Q6 40 18 16Q15 25 21 23'],
  y: [16, 'M0 23L5 15C-2 34 6 31 13 16C9 27 7 41 -1 40Q-7 38 16 23'],
};

function letter(text, key) {
  let advance = 0;
  const strokes = [...text]
    .map((ch) => {
      const [width, d] = glyph[ch],
        x = advance;
      advance += width;
      return d ? `<path transform="translate(${x} 0)" pathLength="1" d="${d}"/>` : '';
    })
    .join('');
  const emblem = ornament[key] || fireworks(key === 'eve');
  const width = advance + 70;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 54" aria-hidden="true">
 <defs><linearGradient id="fete-ink" x2="0" y2="1"><stop stop-color="#fffef1"/><stop offset=".53" stop-color="#ffedb4"/><stop offset="1" stop-color="#ffcb6b"/></linearGradient></defs>
 <g transform="translate(2 2)">${emblem}</g>
 <g transform="translate(56 5) rotate(-1.6)" stroke-linecap="round" stroke-linejoin="round" fill="none">
 <g class="fete-letters" stroke="url(#fete-ink)" stroke-width="2.35">${strokes}</g>
 <path class="fete-line" d="M12 37 Q${advance * 0.37} 31 ${advance * 0.8} 36 T${advance} 32" stroke="#ffe59b" stroke-width="1.25" pathLength="1"/>
 ${sparkle(advance + 3, 13, 0.69)}${sparkle(advance * 0.61, 35, 0.45)}
 </g></svg>`;
}

export function decorate(hero, selector) {
  let el = null,
    dayKey = '',
    timer = 0;
  const photo = hero.querySelector('.hero-portrait'),
    copy = hero.querySelector('.hero-copy');
  function fit() {
    if (!el || !photo || !copy) return;
    const a = hero.getBoundingClientRect(),
      p = photo.getBoundingClientRect(),
      b = copy.getBoundingClientRect();
    const left = Math.min(24, Math.max(8, a.width * 0.02));
    const room = Math.min(p.top, b.top) - a.top;
    const ratio = el.firstElementChild.viewBox.baseVal.width / 54;
    // Prefer the open sky above the portrait. Keep the original grid, margins
    // and tap targets untouched, including when the portrait has been folded.
    const desktop = b.left > p.right;
    const freeHeight = desktop ? p.top - a.top : room;
    const freeWidth = (desktop ? b.left - a.left : a.width) - left - 12;
    const w = Math.min(320, freeWidth, Math.max(0, freeHeight - 8) * ratio);
    el.hidden = w < 90;
    el.style.width = w + 'px';
    el.style.left = left + 'px';
    el.style.top = Math.max(4, Math.min(18, (freeHeight - w / ratio) * 0.5)) + 'px';
  }
  function refresh() {
    clearTimeout(timer);
    const now = new Date(),
      event = occasion(now, selector?.value);
    if ((event?.key || '') !== dayKey) {
      dayKey = event?.key || '';
      el?.remove();
      el = null;
      if (event) {
        el = document.createElement('div');
        el.className = 'campus-greeting';
        el.dataset.holiday = event.key;
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', event.text);
        el.innerHTML = letter(event.text, dayKey);
        hero.append(el);
        fit();
      }
    }
    if (selector && selector.value !== 'auto') return;
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    timer = setTimeout(refresh, Math.min(60000, Math.max(25, midnight - now + 15)));
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
  for (const node of [hero, photo, copy]) if (node) observer?.observe(node);
  selector?.addEventListener('change', refresh);
  window.addEventListener('resize', fit);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  refresh();
  return () => {
    clearTimeout(timer);
    observer?.disconnect();
    el?.remove();
    selector?.removeEventListener('change', refresh);
    window.removeEventListener('resize', fit);
    window.removeEventListener('pageshow', refresh);
    document.removeEventListener('visibilitychange', refresh);
  };
}
