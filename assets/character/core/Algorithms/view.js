// centered two-axis tilt and reversible clothing outline policy.
export const TILT_LIMIT = 30;

export function clampTilt(deg) {
  return Math.max(-TILT_LIMIT, Math.min(TILT_LIMIT, Number.isFinite(deg) ? deg : 0));
}

export function orbitPosition(centerY, distance, degrees) {
  const a = (clampTilt(degrees) * Math.PI) / 180;
  return [0, centerY + distance * Math.sin(a), distance * Math.cos(a)];
}
// Keep the total tilt within a symmetric 30-degree cone around upright.
export function clampViewTilt(pitch, roll) {
  pitch = clampTilt(pitch);
  roll = clampTilt(roll);
  const length = Math.hypot(pitch, roll),
    scale = length > TILT_LIMIT ? TILT_LIMIT / length : 1;
  return [pitch * scale, roll * scale];
}

export function orbitUp(pitch, roll) {
  const p = (pitch * Math.PI) / 180,
    r = (roll * Math.PI) / 180;
  return [-Math.sin(r), Math.cos(r) * Math.cos(p), -Math.cos(r) * Math.sin(p)];
}

export function setClothingEdges(materials, mode = 'smooth') {
  let count = 0;
  for (const mat of materials) {
    if (mat?.isMToonMaterial && mat.isOutline === true && /cloth/i.test(mat.name || '')) {
      // The loader duplicates the surface material and adds a second draw group.
      // Suppress ONLY the garment outline group, not its textured surface.
      mat.visible = mode === 'original';
      count++;
    }
  }
  return count;
}
