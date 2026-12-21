// The outline, rim and curved tail share one path. SVG keeps the edge sharp at
// fractional zoom levels and high pixel densities without a large bitmap.
export function addGlass(bubble) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'glass-shell');
  svg.innerHTML = `
    <defs>
      <linearGradient id="pearl" x1="0" y1="0" x2=".28" y2="1">
        <stop stop-color="#fffcf2"/><stop offset=".19" stop-color="#ffffff"/>
        <stop offset=".65" stop-color="#fffefa"/><stop offset=".91" stop-color="#f8f7f1"/>
        <stop offset="1" stop-color="#e7e2d7"/>
      </linearGradient>
      <linearGradient id="glaze" x1=".2" y1="0" x2=".77" y2="1">
        <stop stop-color="white"/><stop offset=".4" stop-color="#f5eddc"/>
        <stop offset=".78" stop-color="#b5c5ce"/><stop offset="1" stop-color="#fffcf6"/>
      </linearGradient>
      <linearGradient id="shine" x1="0" x2=".95" y1="0" y2=".2">
        <stop stop-color="#fff" stop-opacity="0"/><stop offset=".36" stop-color="#fff"/>
        <stop offset=".81" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path class="shell-edge" fill="url(#pearl)" stroke="url(#glaze)" stroke-width="1.35"/>
    <path class="shell-light" stroke="url(#shine)" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <path class="shell-reflection" stroke="#fff" stroke-width="1.3" opacity=".89" fill="none"/>`;
  bubble.prepend(svg);
  return (w, h, tip, tail, side = 'above') => {
    const across = side === 'left' || side === 'right';
    if (side === 'left') tip = h - tip;
    if (across) [w, h] = [h, w];
    tip = Math.max(18, Math.min(w - 18, tip));
    const angle = {
      left: 'rotate(-90deg)',
      right: 'rotate(90deg)',
      below: 'scaleY(-1)',
      above: ''
    }[side];
    Object.assign(svg.style, {
      width: w + 'px',
      height: h + 'px',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%,-50%) ' + angle,
      transformOrigin: '50% 50%'
    });
    const round = Math.min(h * 0.405, w * 0.24),
      base = Math.max(round + 13, Math.min(w - round - 13, tip + (tip > w * 0.56 ? -12 : 12)));
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    const path = [
      'M',
      round,
      1,
      'C',
      w * 0.39,
      -1,
      w * 0.64,
      -1,
      w - round,
      1,
      'C',
      w - round * 0.32,
      3,
      w - 1,
      round * 0.41,
      w - 1,
      round,
      'L',
      w - 1,
      h - round,
      'C',
      w - 1,
      h - round * 0.37,
      w - round * 0.37,
      h - 1,
      w - round,
      h - 1,
      'L',
      base + 12,
      h - 1,
      'C',
      base + 4,
      h,
      tip + 5,
      h + tail * 0.75,
      tip,
      h + tail,
      'C',
      tip - 1,
      h + tail * 0.29,
      base - 4,
      h,
      base - 12,
      h - 1,
      'L',
      round,
      h - 1,
      'C',
      round * 0.32,
      h - 1,
      1,
      h - round * 0.38,
      1,
      h - round,
      'L',
      1,
      round,
      'C',
      1,
      round * 0.41,
      round * 0.32,
      3,
      round,
      1,
      'Z'
    ];
    svg.querySelector('.shell-edge').setAttribute('d', path.join(' '));
    svg
      .querySelector('.shell-light')
      .setAttribute(
        'd',
        ['M', 6, round, 'Q', 9, 5, round + 4, 5, 'L', w - round, 5, 'Q', w - 7, 6, w - 6, round].join(' ')
      );
    svg
      .querySelector('.shell-reflection')
      .setAttribute('d', ['M', w - 6, h - round, 'Q', w - 9, h - 7, w - round, h - 6].join(' '));
  };
}
