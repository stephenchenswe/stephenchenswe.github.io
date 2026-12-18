// Random is a menu choice. Only real passages belong in this collection.
export const spells = Object.freeze([
  {
    id: 'starlight',
    label: 'Starlight Passage',
    load: () => import('./starlight.js?v=142')
  },
  {
    id: 'folio',
    label: 'Gilded Pages',
    load: () => import('./folio.js?v=142')
  },
  ...[
    ['quill', 'Illuminated Quill'],
    ['tree', 'Binary Grove'],
    ['orrery', 'Kepler’s Orrery'],
    ['prism', 'Crystal Prism'],
    ['bloom', 'Fibonacci Bloom']
  ].map(([id, label]) => ({
    id,
    label,
    load: async () => (await import('./scholar.js?v=142')).academicPassage(id)
  }))
]);
let last = '';

export function chooseSpell(id) {
  if (id !== 'random') return spells.find(x => x.id === id) || spells[0];
  const pool = spells.filter(x => x.id !== last);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  last = pick.id;
  return pick;
}
