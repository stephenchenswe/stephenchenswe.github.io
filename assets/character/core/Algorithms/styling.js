import { fade } from '../Animation/pose.js?v=193';
export function styleHair(meshes) {
  const buffers = new Map();
  for (const obj of meshes.values()) {
    const p = obj.geometry.attributes.position;
    if (!buffers.has(p)) buffers.set(p, p.array.slice());
  }
  const headHeight = 1.5424006,
    depthCenter = 0.02713825 - 0.003;
  let last = '';
  return ({ hair, hat }) => {
    if(hat==='graduate')hat='doctoral';
    const key = (hair || 'base') + (hat === 'doctoral' ? 'cap' : '');
    if (key === last) return;
    last = key;
    for (const [position, base] of buffers) {
      const original = position.array;
      original.set(base);
      if (hair)
        for (let i = 0; i < base.length; i += 3) {
          const x = base[i],
            y = base[i + 1],
            z = base[i + 2],
            ax = Math.abs(x);
          const fringe = fade(-z, 0.029, 0.085) * (1 - fade(y, 1.65, 1.752));
          const temple = fade(ax, 0.076, 0.127) * (1 - fade(y, 1.64, 1.746));
          const crown = fade(y, 1.652, 1.775),
            back = fade(z, 0.041, 0.125);
          const low = 1 - fade(y, 1.52, 1.665);
          if (hair === 'crop') {
            original[i] = x * (1 - 0.088 * temple - 0.033 * crown);
            original[i + 1] = y + low * (0.051 + 0.025 * back) + 0.018 * fringe - 0.016 * crown;
            original[i + 2] = z - 0.015 * back * low + 0.005 * fringe;
          } else if (hair === 'part') {
            const sweep = Math.tanh((x - 0.05) * 48);
            original[i] = x * (1 - 0.075 * temple) + fringe * (0.022 * sweep - 0.011) - 0.013 * crown;
            original[i + 1] =
              y + 0.019 * low + fringe * (0.013 + 0.036 * (1 - sweep * sweep)) + 0.008 * crown;
            original[i + 2] = z - 0.006 * fringe - 0.009 * low * back;
          } else if (hair === 'curtains') {
            const split = Math.tanh(x * 47);
            original[i] = x + 0.034 * fringe * split;
            original[i + 1] =
              y + fringe * (0.052 * (1 - split * split) - 0.008) + 0.01 * crown - 0.016 * low * back;
            original[i + 2] = z + 0.008 * fringe * (1 - split * split) + 0.009 * back * low;
          } else if (hair === 'sweep') {
            const f = fade(-z, 0.012, 0.085);
            original[i] = x * (1 - 0.076 * temple + 0.036 * crown);
            original[i + 1] = y + 0.043 * low + 0.064 * fringe + 0.017 * crown;
            original[i + 2] = z + f * (0.032 * low + 0.017 * crown) + 0.018 * crown - 0.007 * back * low;
          } else if (hair === 'quiff') {
            const front = fade(-z, 0.008, 0.089);
            original[i] = x * (1 - 0.093 * temple) + 0.016 * front * fade(y, 1.609, 1.715);
            original[i + 1] =
              y + 0.043 * low + 0.051 * fringe + front * 0.029 * fade(y, 1.6, 1.736) + 0.009 * crown;
            original[i + 2] = z + 0.032 * fringe * low - 0.015 * front * crown - 0.014 * back * low;
          }
        }
      const tucked = original;
      if (hat === 'doctoral')
        for (let i = 0; i < original.length; i += 3) {
          const y = original[i + 1] - headHeight;
          if (y < 0.085) continue;
          const weight = fade(y, 0.085, 0.139);
          const depth = original[i + 2] - depthCenter;
          const radius = Math.hypot(original[i] / 0.114, depth / 0.126);
          const scale = 1 - weight * (1 - Math.min(0.968, 1 / Math.max(radius, 0.001)));
          tucked[i] = original[i] * scale;
          tucked[i + 2] = depthCenter + depth * scale;
          if (y > 0.162) tucked[i + 1] = headHeight + 0.162 + 0.05 * Math.tanh((y - 0.162) / 0.05);
        }
      position.needsUpdate = true;
    }
  };
}
