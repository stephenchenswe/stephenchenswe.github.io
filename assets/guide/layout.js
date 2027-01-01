export function isPhone() {
  return (
    innerWidth <= 600 || matchMedia('(pointer:coarse) and (max-width:960px) and (max-height:540px)').matches
  );
}

export function viewport() {
  const v = window.visualViewport;
  return {
    x: v?.offsetLeft || 0,
    y: v?.offsetTop || 0,
    w: v?.width || document.documentElement.clientWidth,
    h: v?.height || innerHeight,
  };
}

export function chatBounds(v, header, phone, originalHeight = v.h) {
  const gap = phone ? 10 : Math.min(24, Math.round(v.w * 0.025));
  const w = phone ? Math.min(v.w - gap * 2, 570) : Math.min(440, Math.max(340, v.w * 0.32), v.w - 2 * gap);
  const x = v.x + (phone ? (v.w - w) / 2 : v.w - gap - w);
  const keyboard = phone && originalHeight - v.h > 100;
  // Preserve the gap below the navigation in visual viewport coordinates.
  const y = phone ? v.y + header + gap : Math.max(v.y + gap, header + 10);
  const reserved = phone && !keyboard && v.h >= 300 ? 52 : gap;
  const limit = Math.max(1, Math.floor(v.y + v.h - y - reserved));
  const target = Math.min(440, Math.max(282, Math.round(originalHeight * 0.48)));
  return { x, y, w, limit, h: Math.min(target, limit) };
}
