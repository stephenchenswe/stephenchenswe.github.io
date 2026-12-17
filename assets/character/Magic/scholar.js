// Optional academic passages. The hand and the drawing share the same phase.
// All effects disappear fully before the controller changes the figure's location.
import { fade } from '../Animation/pose.js';

const { cos, sin, PI, max, min } = Math,
  turn = 2 * PI;
const patterns = {
  quill: {
    duration: 4.8,
    transfer: 2.42,
    paper: '#ffda86',
    ink: '#835929'
  },
  tree: {
    duration: 4.32,
    transfer: 2.13,
    paper: '#a0ffe5',
    ink: '#187169'
  },
  orrery: {
    duration: 4.9,
    transfer: 2.42,
    paper: '#ffe3aa',
    ink: '#596995'
  },
  prism: {
    duration: 4.25,
    transfer: 2.09,
    paper: '#c4efff',
    ink: '#46609a'
  },
  bloom: {
    duration: 4.65,
    transfer: 2.28,
    paper: '#ffeec4',
    ink: '#346758'
  }
};

function point(c, x, y, r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, turn);
  c.fillStyle = color;
  c.fill();
}

function stroke(c, points, color, width) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function trace(c, points, palette) {
  stroke(c, points, palette.ink, 0.006);
  stroke(c, points, palette.paper, 0.0032);
}

function quill(c, u, x, y, p) {
  // Gilt feather, central shaft and tapering barbs, held at the moving wrist.
  c.save();
  c.translate(x, y);
  c.rotate(-0.41 + 0.3 * sin(7 * u));
  trace(
    c,
    [
      [0, 0.054],
      [0, -0.09],
      [0.046, -0.222]
    ],
    p
  );
  for (let k = 0; k < 21; k++) {
    const t = k / 21,
      w = 0.034 * sin(PI * t) ** 0.72;
    for (const side of [-1, 1]) {
      stroke(
        c,
        [
          [t * 0.046, -0.09 - 0.132 * t],
          [t * 0.046 + w * side, -0.09 - 0.132 * t - w]
        ],
        k % 4 ? p.paper : '#fffbea',
        0.0056
      );
    }
  }
  c.restore();
  for (let j = 0; j < 5; j++) {
    const n = Math.floor(105 * fade(u, 0.12 + j * 0.088, 0.54 + j * 0.072));
    if (n < 2) continue;
    const path = [];
    for (let i = 0; i < n; i++) {
      const t = i / 105,
        theta = t * turn * (4 + (j % 3)),
        d = sin(theta) * 0.028;
      path.push([
        -0.337 + 0.675 * t + 0.016 * cos(theta),
        -0.82 + j * 0.157 + d * (1 + 0.5 * cos(theta * 2)) + 0.027 * sin(t * turn + 7 * u)
      ]);
    }
    trace(c, path, p);
    point(c, ...path.at(-1), 0.009, '#fff8cf');
  }
}

function tree(c, u, x, y, p) {
  const levels = [];
  for (let depth = 0; depth < 4; depth++) {
    const n = 2 ** depth,
      row = [];
    levels.push(row);
    for (let i = 0; i < n; i++) {
      const t = fade(u, 0.15 + 0.127 * depth, 0.37 + 0.127 * depth),
        parent = depth ? levels[depth - 1][i >> 1] : [x, y];
      const a = ((i + 0.5) / n - 0.5) * 0.79,
        b = -0.948 + depth * 0.231;
      const node = [parent[0] + (a - parent[0]) * t, parent[1] + (b - parent[1]) * t];
      row.push(node);
      if (t < 0.01) continue;
      trace(c, [parent, node], p);
      point(c, ...node, 0.023 * t, p.ink);
      point(c, ...node, 0.016 * t, p.paper);
      point(c, ...node, 0.007 * t, '#fff');
    }
  }
  const f = fade(u, 0.56, 0.88) * 7;
  const i = min(6, Math.floor(f)),
    a = levels[3][i],
    b = levels[3][i + 1];
  if (u > 0.56) point(c, a[0] + (b[0] - a[0]) * (f - i), a[1] + 0.045, 0.012, '#ffd885');
}

function orrery(c, u, x, y, p) {
  const t = fade(u, 0.12, 0.62),
    cx = x * (1 - t),
    cy = y * (1 - t) - 0.47 * t;
  point(c, cx, cy, 0.048, p.ink);
  point(c, cx, cy, 0.039, '#ffdf84');
  point(c, cx, cy, 0.027, '#fff9dc');
  for (let j = 0; j < 3; j++) {
    const a = (j - 1) * 0.7 + u * 0.24,
      r = (0.19 + 0.1 * j) * t;
    const at = q => [
      cx + r * (cos(q) * cos(a) - 0.39 * sin(q) * sin(a)),
      cy + r * (cos(q) * sin(a) + 0.39 * sin(q) * cos(a))
    ];
    const track = Array.from(
      {
        length: 81
      },
      (_, i) => at((i * turn) / 80)
    );
    trace(c, track, p);
    const pos = at(turn * (0.33 * j + (1.44 * u) / (j + 1)));
    point(c, ...pos, 0.027, p.ink);
    point(c, ...pos, 0.02, ['#ffce86', '#aeebe9', '#d1d9ff'][j]);
    point(c, pos[0] - 0.005, pos[1] - 0.005, 0.007, '#fff');
  }
}

function prism(c, u, x, y, p) {
  const t = fade(u, 0.08, 0.5),
    cy = -0.56,
    tip = [0, cy - 0.177 * t],
    a = [-0.179 * t, cy + 0.14 * t],
    b = [0.179 * t, cy + 0.14 * t];
  c.beginPath();
  c.moveTo(...tip);
  c.lineTo(...a);
  c.lineTo(...b);
  c.closePath();
  c.fillStyle = '#ccf5ff66';
  c.fill();
  trace(c, [tip, a, b, tip], p);
  const bend = [-0.1 * t, cy],
    apex = [0.091 * t, cy - 0.02 * t];
  trace(c, [[x, y], bend, apex], p);
  for (let i = 0; i < 7; i++) {
    const z = fade(u, 0.22, 0.57),
      end = [apex[0] + 0.31 * z, apex[1] + ((i - 3) * 0.069 + 0.048 * sin(turn * u)) * z];
    const rgb = ['#ff886b', '#ffbe65', '#f8e884', '#93edba', '#73d6f8', '#a5b3ff', '#e5b8ff'][i];
    stroke(c, [apex, end], rgb, 0.013);
    point(c, ...end, 0.012, '#fff8ee');
  }
}

function bloom(c, u, x, y, p) {
  const r = fade(u, 0.16, 0.78),
    center = [x * (1 - r), y * (1 - r) - 0.52 * r];
  for (let i = 0; i < Math.floor(137 * r) + 1; i++) {
    const a = i * PI * (3 - Math.sqrt(5)) + 1.3 * u,
      d = 0.029 * Math.sqrt(i);
    const at = [center[0] + cos(a) * d, center[1] + sin(a) * d];
    c.save();
    c.translate(...at);
    c.rotate(a);
    c.beginPath();
    c.ellipse(0, 0, 0.013 + 0.013 * d, 0.009, 0, 0, turn);
    c.fillStyle = i % 3 === 0 ? '#c0edd6' : i % 2 ? p.paper : '#ffcc76';
    c.fill();
    c.lineWidth = 0.002;
    c.strokeStyle = p.ink;
    c.stroke();
    c.restore();
  }
}

export function academicPassage(id) {
  const p = patterns[id],
    { duration, transfer } = p,
    paint = {
      quill,
      tree,
      orrery,
      prism,
      bloom
    }[id];

  function pose(t, direction) {
    const start = t < transfer,
      u = start ? t / transfer : (duration - t) / (duration - transfer),
      s = start ? direction : -direction;
    const w = fade(u, 0.025, 0.38),
      sweep = fade(u, 0.13, 0.78),
      lift = sin(PI * sweep);
    const wrist =
      id === 'tree'
        ? [s * (0.33 - 0.155 * sweep), 1.49 - 0.4 * sweep, 0.27]
        : id === 'prism'
          ? [s * (0.31 + 0.123 * sweep), 1.2 + 0.23 * lift, 0.244]
          : id === 'orrery'
            ? [s * (0.29 + 0.12 * cos(turn * sweep)), 1.29 + 0.14 * sin(turn * sweep), 0.28]
            : id === 'bloom'
              ? [s * (0.185 + 0.21 * sweep), 1.08 + 0.35 * sweep, 0.27]
              : [s * (0.196 + 0.245 * sweep), 1.19 + 0.203 * lift + 0.04 * sin(u * 20), 0.283];
    return {
      phase: u < 0.16 ? 'prepare' : u < 0.62 ? 'draw' : u < 0.92 ? 'dissolve' : 'transfer',
      view: w,
      book: 1 - fade(u, 0, 0.21),
      arm: s,
      weight: w,
      wrist,
      yaw: s * w * (0.18 + 0.34 * lift),
      head: -s * w * 0.2,
      nod: w * (0.14 - 0.19 * lift),
      tilt: -s * 0.058 * w,
      eyes: fade(u, 0.7, 0.86),
      fingers: [s * 0.48, id === 'tree' ? 0.8 : 0.27, 0.65],
      palm: [-s * 0.55, 0.08, 0.69],
      curl: id === 'quill' ? 0.7 : 0.18,
      opacity: 1 - fade(u, 0.51, 0.85),
      start,
      u
    };
  }

  async function prepare(canvas) {
    const layer = document.createElement('canvas'),
      c = layer.getContext('2d', { willReadFrequently: canvas.dataset.renderer === 'software' });
    if (!c) throw Error('Canvas unavailable');
    layer.className = 'starlight-field';
    layer.setAttribute('aria-hidden', 'true');
    canvas.closest('#portfolio-overlays').append(layer);
    return {
      draw(t, state, { x, y, H, grip, direction }) {
        const scale = Math.min(2.2, devicePixelRatio || 1.5, 1700 / H),
          size = 1.56 * H,
          pixels = Math.round(size * scale);
        if (layer.width !== pixels) {
          layer.width = layer.height = pixels;
          layer.style.width = layer.style.height = size + 'px';
        }
        layer.style.left = x - 0.78 * H + 'px';
        layer.style.top = y - 1.27 * H + 'px';
        c.resetTransform();
        c.clearRect(0, 0, pixels, pixels);
        const dir = state.start ? direction : -direction,
          u = state.u;
        c.setTransform(dir * scale * H, 0, 0, scale * H, 0.78 * H * scale, 1.27 * H * scale);
        c.globalAlpha = fade(u, 0.05, 0.24) * (1 - fade(u, 0.77, 0.995));
        paint(c, u, ((grip[0] - x) * dir) / H, (grip[1] - y) / H, p);
        for (let i = 0; i < 85; i++) {
          const f = (i * 0.618034) % 1,
            a = turn * (i * 0.38197 + u),
            r = (0.112 + 0.28 * f) * sin(u * PI);
          const x = r * cos(a),
            y = -0.035 - 0.942 * f + 0.055 * sin(a);
          const l = 0.003 + 0.006 * ((i * 1.37) % 1);
          point(c, x, y, l * 1.27, p.ink);
          point(c, x, y, l, p.paper);
        }
      },
      dispose() {
        layer.remove();
        layer.width = layer.height = 1;
      }
    };
  }
  return {
    duration,
    transfer,
    pose,
    prepare
  };
}
