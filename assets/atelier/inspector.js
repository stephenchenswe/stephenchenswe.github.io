import { attachZoom } from '../character/core/Algorithms/zoom.js?v=777';
import { clampTilt } from '../character/core/Algorithms/view.js?v=777';

const clamp = (x, n) => Math.max(-n, Math.min(n, x));
export function constrain(value, extent) {
  return extent >= 360 ? clampTilt(value) : clamp(value, extent / 2);
}

export function magnify(view, factor, x, y) {
  const zoom = Math.min(32, Math.max(1, factor));
  const diff = 1 / view.zoom - 1 / zoom;
  const bound = 1 - 1 / zoom;
  return {
    zoom,
    x: clamp(view.x + clamp(x, 1) * diff, bound),
    y: clamp(view.y + clamp(y, 1) * diff, bound),
  };
}

export function inspection(stage, canvas, runtime, limits, busy) {
  const events = new AbortController();
  const { signal } = events;
  const dialog = stage.closest('dialog');
  const cameraButton = dialog.querySelector('.atelier-camera');
  let drag = null;
  let view = { zoom: 1, x: 0, y: 0 };
  let camera = false, cycle = 0, frame = 0, last = 0;
  const held = new Set();

  function show() {
    runtime.inspect(view.zoom, view.x, view.y);
    stage.classList.toggle('magnified', view.zoom > 1);
  }
  function fit() {
    const h = Math.max(1, stage.clientHeight);
    const occupancy = Math.min(1, stage.clientWidth / (0.75 * h));
    canvas.dataset.portraitFit = camera ? 0.98 : Math.max(0.25, 0.836 * occupancy);
    runtime.resized();
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    held.clear();
    runtime.setPreviewWalk(null);
  }
  function release(event) {
    if (!drag || (event?.pointerId != null && drag.id !== event.pointerId)) return;
    const { id } = drag;
    drag = null;
    if (stage.hasPointerCapture?.(id)) stage.releasePointerCapture(id);
  }
  function zoom(value, event) {
    if (busy() && value !== 1) return;
    const rect = canvas.getBoundingClientRect();
    const x = !Number.isFinite(event?.clientX) ? 0 : 2 * (event.clientX - rect.left) / rect.width - 1;
    const y = !Number.isFinite(event?.clientY) ? 0 : 1 - 2 * (event.clientY - rect.top) / rect.height;
    const before = view;
    view = magnify(view, value, x, y);
    if (camera) {
      const delta = 1 / before.zoom - 1 / view.zoom;
      view.x = clamp(before.x + x * delta, 1 - 0.23 / view.zoom);
      view.y = clamp(before.y + y * delta, 1 - 0.20 / view.zoom);
    }
    show();
  }
  const pinch = attachZoom(stage, () => view.zoom, zoom, release, signal);
  function reset() {
    stop();
    release();
    view = { zoom: 1, x: 0, y: 0 };
    show();
    runtime.setRotation(0);
    runtime.setInspectionTilt(0, 0);
    runtime.play('idle');
    fit();
  }
  function toggleCamera() {
    stop();
    release();
    camera = !camera;
    dialog.classList.toggle('camera-mode', camera);
    cameraButton.setAttribute('aria-pressed', String(camera));
    cameraButton.setAttribute('aria-label', camera ? 'Back' : 'Camera mode');
    stage.removeAttribute('title');
    if (!camera) reset();
    else { fit(); stage.focus({ preventScroll: true }); }
  }
  function pan(dx, dy) {
    view.x = clamp(view.x - 2 * dx / canvas.clientWidth / view.zoom, 1 - 0.23 / view.zoom);
    view.y = clamp(view.y + 2 * dy / canvas.clientHeight / view.zoom, 1 - 0.20 / view.zoom);
    runtime.movedBy(dx, dy);
    show();
  }
  function walk(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const dx = Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'));
    const dy = Number(held.has('ArrowDown')) - Number(held.has('ArrowUp'));
    if (!camera || busy() || !held.size) return stop();
    cycle += dt * 7.6;
    const speed = dt * Math.min(stage.clientWidth, stage.clientHeight) * 0.32 / Math.max(1, Math.hypot(dx, dy));
    pan(dx * speed, dy * speed);
    runtime.setPreviewWalk({ heading: dx, cycle, stride: 0.85, length: 0.22 });
    frame = requestAnimationFrame(walk);
  }
  stage.tabIndex = 0;

  const directions = { KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyS: 'ArrowDown', KeyD: 'ArrowRight' };
  const direction = event => directions[event.code] || event.key;
  dialog.addEventListener('keydown', e => {
    if (!camera || e.ctrlKey || e.metaKey || e.altKey || !direction(e).startsWith('Arrow')) return;
    e.preventDefault();
    held.add(direction(e));
    if (!frame) frame = requestAnimationFrame(walk);
  }, { signal });
  window.addEventListener('keyup', e => held.delete(direction(e)), { signal });
  stage.addEventListener('contextmenu', e => e.preventDefault(), { signal });
  stage.addEventListener('pointerdown', e => {
    if (busy() || pinch() || drag || ![0, 2].includes(e.button)) return;
    e.preventDefault();
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, move: view.zoom>1 && e.button === 0 && !e.altKey };
    if (e.isTrusted) stage.setPointerCapture(e.pointerId);
  }, { signal });
  stage.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || busy()) return;
    if (e.pointerType === 'mouse' && !(e.buttons & 3)) return release(e);
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (drag.move) return pan(dx, dy);
    const roll = e.altKey || e.shiftKey;
    if (!roll) runtime.rotateBy(dx);
    let p = constrain(runtime.tilt + dy * 0.6, limits.vertical);
    let r = constrain(runtime.roll + (roll ? dx : 0), limits.roll);
    if (limits.vertical < 360 && limits.roll < 360) {
      const norm = Math.max(1, Math.hypot(p * 2 / (limits.vertical || 1), r * 2 / (limits.roll || 1)));
      p /= norm;
      r /= norm;
    }
    runtime.setInspectionTilt(p, r);
  }, { signal });
  for (const key of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(key, release, { signal });
  window.addEventListener('blur', () => { stop(); release(); }, { signal });
  stage.addEventListener('dblclick', reset, { signal });
  fit();
  return {
    reset, release, fit, camera: toggleCamera, isCamera: () => camera,
    dispose() {
      stop();
      release();
      runtime.inspect(1, 0, 0);
      delete canvas.dataset.portraitFit;
      events.abort();
    },
  };
}
