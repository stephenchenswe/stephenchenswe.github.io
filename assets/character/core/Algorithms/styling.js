import { fade } from '../Animation/pose.js?v=777';
export function styleHair(meshes) {
  const buffers = new Map();
  for (const obj of meshes.values()) {
    const p = obj.geometry.attributes.position;
    if (!buffers.has(p)) buffers.set(p, p.array.slice());
  }
  const headHeight = 1.5424006,
    depthCenter = 0.02713825 - 0.003;
  let last = '';
  return ({ hat }) => {
    if(hat==='graduate')hat='doctoral';
    const key = hat === 'doctoral' ? 'cap' : 'base';
    if (key === last) return;
    last = key;
    for (const [position, base] of buffers) {
      const original = position.array;
      original.set(base);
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
