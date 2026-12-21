// All geometry here is in CSS pixels in the visual viewport's coordinate space.
const clamp = (x, a, b) => Math.min(Math.max(x, a), Math.max(a, b));
export function figureTouchesPanel(body, chat, hat = false) {
  if (!chat) return false;
  // Test occupied bands of the figure rather than transparent stage padding.
  const bands = [
    [hat ? 0.03 : 0.061, 0.22, hat ? 0.175 : 0.276],
    [0.22, 0.59, 0.095],
    [0.59, 0.971, hat ? 0.26 : 0.33]
  ];
  return bands.some(
    ([a, b, margin]) =>
      intersection(
        {
          x: body.x + body.w * margin,
          y: body.y + body.h * a,
          w: body.w * (1 - 2 * margin),
          h: body.h * (b - a)
        },
        chat
      ) > 0
  );
}

export function intersection(a, b, g = 0) {
  return (
    Math.max(0, Math.min(a.x + a.w, b.x + b.w + g) - Math.max(a.x, b.x - g)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h + g) - Math.max(a.y, b.y - g))
  );
}

export function stageScale(v, panel, h, rail, zoom, header) {
  const height = Math.max(52, v.h - Math.max(0, header - v.y) - 18);
  const side = panel ? Math.max(40, panel.x - v.x - 22) : v.w - 16;
  const lane = panel && v.w >= 960 ? Math.min(side, clamp(v.w * 0.108, 106, 160)) : side;
  return Math.min(zoom, height / h, Math.max(0.19, (lane - rail) / (0.6 * h)));
}
// Candidate rectangles are scored as a pair. A chat obstruction is forbidden.
// Among the rest, a clear reading area wins before distance or a preferred edge.
export function findPlace({
  v,
  header,
  size,
  rail,
  chat = null,
  note = null,
  obstacles = [],
  anchor,
  side = 'right',
  manual = false,
  near = false
}) {
  const lo = v.x + 8,
    hi = v.x + v.w - size.w - 8;
  const top = Math.min(v.y + v.h - size.h - 8, Math.max(v.y + 8, header + 5));
  const bottom = v.y + v.h - size.h - 12,
    focus = (size.w - rail) * 0.5;
  const pad = note ? note.h + 40 : 0,
    minTop = Math.min(bottom, top + pad);
  const homeX = side === 'left' ? lo : hi;
  // The edge lattice is supplemented by exact boundaries of visible lines.
  const xs = new Set([homeX, hi, lo, clamp(anchor.x, lo, hi)]);
  const ys = new Set([bottom, minTop, clamp(anchor.y, minTop, bottom)]);
  if (chat) {
    xs.add(chat.x - size.w - 14);
    ys.add(chat.y + chat.h + 14);
    ys.add(chat.y - size.h - 14);
  }
  for (let y = bottom; y > minTop; y -= Math.max(18, size.h / 8)) ys.add(y);
  for (const o of obstacles) {
    if (o.x < lo + size.w * 2 || o.x + o.w > hi - size.w) ys.add(Math.round(o.y - size.h - 6));
    if (o.x + o.w < lo + size.w * 1.6) xs.add(Math.round(o.x + o.w + 7));
    if (o.x > hi - size.w * 1.6) xs.add(Math.round(o.x - size.w - 7));
  }
  if (!near) for (let x = lo; x < hi; x += Math.max(48, size.w * 0.62)) xs.add(x);
  let best = null,
    cost = Infinity;
  for (const x of xs)
    for (const y of ys) {
      if (x < lo - 0.1 || x > hi + 0.1 || y < minTop - 0.1 || y > bottom + 0.1) continue;
      const box = {
        x,
        y,
        ...size
      };
      if (chat && intersection(box, chat, 9)) continue;
      if (manual && Math.abs(x - anchor.x) < Math.min(70, v.w * 0.2)) continue;
      const tip = x + focus;
      let speech = null;
      if (note) {
        speech = {
          ...note,
          x: clamp(tip - note.w / 2, v.x + 10, v.x + v.w - note.w - 10),
          y: y - note.h - 39
        };
        if (speech.y < top - 1 || (chat && intersection(speech, chat, 8))) continue;
      }
      let loss =
        Math.hypot(x - homeX, y - bottom) * 0.63 +
        Math.hypot(x - anchor.x, y - anchor.y) * (near ? 8 : 0.12);
      if (loss >= cost) continue;
      for (const o of obstacles) {
        loss += intersection(box, o, 5) * (o.weight ?? 1) * 7;
        if (speech) loss += intersection(speech, o, 6) * (o.weight ?? 1) * 17;
        if (loss >= cost) break;
      }
      if (loss < cost) {
        cost = loss;
        best = {
          x,
          y,
          speech,
          cost
        };
      }
    }
  return best;
}
