import { paintOverlay } from './campus.js?v=193';
let surface, ctx;
self.onmessage = ({ data }) => {
  try {
    if (data.surface) {
      surface = data.surface;
      ctx = surface.getContext('2d');
      if (!ctx) self.postMessage('fallback');
      return;
    }
    const dpi = 3840 / Math.max(data.w, 2.4 * data.h);
    const width = Math.round(data.w * dpi),
      height = Math.round(data.h * dpi);
    if (surface.width !== width || surface.height !== height) {
      surface.width = width;
      surface.height = height;
    }
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    paintOverlay(ctx, data);
    self.postMessage('painted');
  } catch {
    self.postMessage('fallback');
  }
};
