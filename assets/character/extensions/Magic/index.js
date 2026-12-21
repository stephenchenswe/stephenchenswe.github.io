// Additional passages only. Starlight is always supplied by the core.
export const spells = Object.freeze([
  {
    id: 'folio',
    label: 'Gilded Pages',
    load: () => import('./folio.js')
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
    load: async () => (await import('./scholar.js')).academicPassage(id)
  }))
]);
