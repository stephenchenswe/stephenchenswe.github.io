// limited runtime compensation for dark accessories in the doctor outfit.
// No mesh, UV, texture image, authored matcap, normal map or source VRM changes.
const SHOE = 'N00_008_01_Shoes_01_CLOTH (Instance)';
const TIE = 'N00_007_01_Accessory_Tie_01_CLOTH (Instance)';

export function enhanceDoctorDetails(materials, modelUrl) {
  if (modelUrl !== 'doctor') return 0;
  let count = 0;
  for (const m of materials) {
    if (!m?.isMToonMaterial || m.isOutline || !m.shadeColorFactor) continue;
    const name = m.name || '';
    const amount =
      name === SHOE || name === SHOE.replace(' (Instance)', '')
        ? 0.35
        : name === TIE || name === TIE.replace(' (Instance)', '')
          ? 0.14
          : 0;
    if (!amount) continue;
    // Lift shaded accessory texels without replacing the actual stripe/buckle pixels.
    const c = m.shadeColorFactor;
    c.setRGB(c.r + (1 - c.r) * amount, c.g + (1 - c.g) * amount, c.b + (1 - c.b) * amount);
    count++;
  }
  return count;
}
