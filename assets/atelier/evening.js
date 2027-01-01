// The look stores a single gown and independent, removable accessories.
export const gowns = {
  vesper: { title: 'Vesper', shoePiece: 'satin-pump', ears: 'pear-drop' },
  nocturneLace: { title: 'Nocturne Lace', shoePiece: 'lace-boot', hat: 'veil-tiara' },
  alabaster: { title: 'Alabaster', shoePiece: 'pearl-strap', wrist: 'pearl-slider' },
  blueHour: { title: 'Blue Hour', shoePiece: 'indigo-strap', neck: 'violet-pear', hat: 'violet-rose' },
  garnet: { title: 'Garnet', shoePiece: 'velvet-bow', wrist: 'bezel-stations' },
  damask: { title: 'Rose Damask', shoePiece: 'lace-boot', ears: 'golden-rain' },
  chantilly: { title: 'Chantilly', shoePiece: 'satin-pump', neck: 'silk-oval' },
  carmine: { title: 'Jasper', shoePiece: 'lace-boot', ears: 'pear-drop' },
  mantilla: { title: 'Mantilla', shoePiece: 'indigo-strap', hat: 'violet-rose' },
  rubellite: { title: 'Rubellite', shoePiece: 'velvet-bow', wrist: 'bezel-stations' },
  selene: { title: 'Selene', shoePiece: 'satin-pump', ears: 'prism-kite' },
};
export const eveningShoes = {
  'satin-pump': 'Satin Pumps',
  'lace-boot': 'Lace-Up Ankle Boots',
  'pearl-strap': 'Pearl Mary Janes',
  'indigo-strap': 'T-Strap Pumps',
  'velvet-bow': 'Bow Slingbacks',
};
export const ornaments = { 'veil-tiara': 'Veiled Tiara', 'violet-rose': 'Rose Hairpin' };
export function eveningLook(look, id) {
  const { title, ...accessories } = gowns[id];
  const next = {
    ...look,
    uniform: 'department-chair',
    gown: id,
    upperPiece: 'none',
    lowerPiece: 'none',
    tiePiece: 'none',
  };
  for (const key of ['cape', 'baseMode', 'original', 'neck', 'wrist', 'scarf', 'ears', 'hat']) delete next[key];
  return { ...next, ...accessories };
}
