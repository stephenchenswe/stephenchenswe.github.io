export const spells = Object.freeze([
  {
    id: 'folio',
    label: 'Gilded Pages',
    load: () => import('./folio.js?v=777'),
  },
  ...[
    ['quill', 'Illuminated Quill'],
    ['tree', 'Binary Grove'],
    ['orrery', 'Kepler’s Orrery'],
    ['prism', 'Crystal Prism'],
    ['bloom', 'Fibonacci Bloom'],
  ].map(([id, label]) => ({
    id,
    label,
    load: async () => (await import('./scholar.js?v=777')).academicPassage(id),
  })),
]);
