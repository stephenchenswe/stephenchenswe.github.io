// A lower-contrast alternative. Small leaves of paper turn around the hand,
// fold together and unfold in reverse at the destination.
import { fade } from '../Animation/pose.js';

export const duration = 3.9,
  transfer = 1.86;
const { sin, cos, PI } = Math;

export function pose(t, dir) {
  const u = t < transfer ? t / transfer : (duration - t) / (duration - transfer);
  const s = t < transfer ? dir : -dir,
    w = fade(u, 0, 0.56);
  return {
    phase: u < 0.3 ? 'open' : u < 0.62 ? 'turn' : u < 0.9 ? 'fold' : 'transfer',
    arm: s,
    weight: w,
    view: w,
    book: 1 - fade(u, 0, 0.22),
    yaw: s * 0.42 * w,
    head: -s * 0.21 * w,
    nod: 0.102 * sin(PI * u),
    tilt: -0.07 * s * w,
    eyes: fade(u, 0.69, 0.86),
    fingers: [0.91 * s, 0.29, 0.3],
    palm: [-0.12 * s, 1, 0.16],
    curl: 0.14,
    wrist: [s * (0.28 + 0.17 * sin(PI * u)), 1.06 + 0.46 * u, 0.24],
    opacity: 1 - fade(u, 0.52, 0.84)
  };
}

export async function prepare(canvas) {
  const layer = document.createElement('canvas');
  layer.className = 'starlight-field';
  layer.ariaHidden = 'true';
  const g = layer.getContext('2d', { willReadFrequently: canvas.dataset.renderer === 'software' });
  if (!g) throw Error('Canvas unavailable');
  canvas.closest('#portfolio-overlays').append(layer);
  return {
    draw(t, s, { x, y, H, grip, direction }) {
      const u = t < transfer ? t / transfer : (duration - t) / (duration - transfer);
      const size = H * 1.6,
        dpr = Math.min(2, devicePixelRatio || 1),
        edge = Math.ceil(size * dpr);
      if (layer.width !== edge) {
        layer.width = layer.height = edge;
      }
      Object.assign(layer.style, {
        width: size + 'px',
        height: size + 'px',
        left: x - size / 2 + 'px',
        top: y - H * 1.3 + 'px'
      });
      g.resetTransform();
      g.clearRect(0, 0, edge, edge);
      g.setTransform(H * dpr, 0, 0, H * dpr, 0.8 * H * dpr, 1.3 * H * dpr);
      const strength = fade(u, 0.02, 0.25) * (1 - fade(u, 0.84, 1));
      const a = 1 - fade(u, 0.83, 1),
        tipX = (grip[0] - x) / H,
        tipY = (grip[1] - y) / H;
      for (let i = 0; i < 33; i++) {
        const f = i / 33,
          k = direction * (t * 5 + f * 12.56),
          progress = fade(u, 0.11 * f, 0.38 + 0.21 * f);
        const dx = tipX * (1 - progress) + progress * cos(k) * (0.32 + 0.05 * sin(i * 7)) * a;
        const dy = tipY * (1 - progress) + progress * (-0.04 - 0.92 * f + 0.048 * sin(k));
        g.save();
        g.translate(dx, dy);
        g.rotate(0.42 * sin(k) + k * 0.27);
        g.scale(0.36 + 0.64 * Math.abs(cos(k * 1.62)), 1);
        g.globalAlpha = strength * (0.68 + 0.31 * cos(k));
        g.fillStyle = i % 4 ? '#fff6dc' : '#b8dcd4';
        g.strokeStyle = '#ad8041';
        g.lineWidth = 0.0026;
        g.beginPath();
        g.moveTo(-0.035, -0.048);
        g.quadraticCurveTo(-0.007, -0.063, 0.036, -0.042);
        g.lineTo(0.035, 0.046);
        g.quadraticCurveTo(0.006, 0.035, -0.036, 0.051);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = '#967449';
        for (let j = -2; j < 2; j++) g.fillRect(-0.022, 0.012 * j, 0.041, 0.003);
        g.restore();
      }
    },
    dispose() {
      layer.remove();
      layer.width = layer.height = 1;
    }
  };
}
