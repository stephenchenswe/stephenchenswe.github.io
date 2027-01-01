export function wheelFactor(event, height) {
  const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? Math.max(120, height) : 1;
  const dy = event.deltaY * unit;
  if (!Number.isFinite(dy)) return 1;
  if (event.ctrlKey) return Math.exp(-Math.max(-50, Math.min(50, dy)) * 0.01);
  const direction = event.webkitDirectionInvertedFromDevice === true ? 1 : -1;
  return Math.exp(direction * Math.max(-160, Math.min(160, dy)) * 0.0016);
}

export function attachZoom(target, read, write, cancelDrag = () => {}, signal) {
  const fingers = new Map(),
    options = {
      passive: false,
    };
  let start = 0,
    startSpan = 0,
    gesture = false,
    blocked = false,
    lastNative = -Infinity;
  const distance = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  target.addEventListener(
    'wheel',
    (e) => {
      if (!e.deltaY || !read()) return;
      e.preventDefault();
      if (gesture || blocked || (e.ctrlKey && performance.now() - lastNative < 100)) return;
      write(read() * wheelFactor(e, target.clientHeight), e);
    },
    options
  );
  target.addEventListener(
    'gesturestart',
    (e) => {
      if (!read()) return;
      e.preventDefault();
      if (blocked) return;
      cancelDrag();
      start = read();
      gesture = true;
    },
    options
  );
  target.addEventListener(
    'gesturechange',
    (e) => {
      if (!gesture) return;
      e.preventDefault();
      if (Number.isFinite(e.scale) && e.scale > 0) write(start * e.scale, e);
    },
    options
  );
  target.addEventListener(
    'gestureend',
    (e) => {
      if (!gesture) return;
      e.preventDefault();
      gesture = false;
      lastNative = performance.now();
    },
    options
  );
  target.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'touch' || !read()) return;
      fingers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
      });
      if (fingers.size >= 2) {
        e.preventDefault();
        cancelDrag();
        blocked = true;
        gesture = false;
        target.setPointerCapture?.(e.pointerId);
        start = read();
        startSpan = Math.max(1, distance());
      }
    },
    options
  );
  target.addEventListener(
    'pointermove',
    (e) => {
      if (!fingers.has(e.pointerId)) return;
      fingers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
      });
      if (blocked && fingers.size === 2) {
        e.preventDefault();
        const [a, b] = fingers.values();
        write((start * distance()) / startSpan, {
          clientX: (a.x + b.x) / 2,
          clientY: (a.y + b.y) / 2,
        });
      }
    },
    options
  );

  function end(e) {
    if (!fingers.delete(e.pointerId)) return;
    if (!fingers.size) blocked = false;
    else if (fingers.size === 2) {
      start = read();
      startSpan = Math.max(1, distance());
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    target.addEventListener(type, end);
  window.addEventListener('blur', () => {
    fingers.clear();
    gesture = blocked = false;
  }, { signal });
  return () => blocked || gesture;
}
