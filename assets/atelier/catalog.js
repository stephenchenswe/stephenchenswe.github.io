import { customColour, isColourField } from './colour.js?v=777';
import { gowns, ornaments, eveningLook } from './evening.js?v=777';
import { jewels, isSandal, pattern } from './faculty.js?v=777';
import {
  automaticLayers,
  wearingSwim,
  dyes,
  piecesByTab,
  headChoices,
  standalone,
  available,
  members,
  member,
  native,
  canWear,
  tailoredParts,
} from './faculty.js?v=777';
// Books and props occupy the same hand. Keep the saved slot compatible.
export const books = new Set(['journal', 'systems', 'kernel', 'volt', 'finance', 'ledger', 'tablet', 'board']);
export const extras = {
  baseMode: { underwear: 'Underwear', 'no-outfit': 'No Outfit' },
  cape: { 'lace-cape': 'Lace Cape' },
  gown: Object.fromEntries(Object.entries(gowns).map(([id, s]) => [id, s.title])),
  hat: ornaments,
  earShape: { elf: 'Elven', sylvan: 'Woodland', fox: 'Fox Ears' },
  tail: { brush: 'Fox Tail' },
  legwear: {
    bare: 'Bare Legs',
    'chair-white': 'Ivory Over-Knees',
    'noir-knit': 'Black Over-Knees',
    'ivory-knit': 'White Over-Knees',
    'noir-varsity': 'Black Stripe Knit',
    'ivory-varsity': 'White Stripe Knit',
  },
  hairColor: Object.fromEntries(Object.keys(dyes).map((id) => [id, id[0].toUpperCase() + id.slice(1)])),

  skin: {
    'research-assistant': 'Warm Porcelain',
    'laboratory-director': 'Ivory',
    'research-fellow': 'Peach',
    'research-associate': 'Soft Ivory',
    'visiting-scholar': 'Warm Ivory',
    'senior-researcher': 'Apricot',
    'laboratory-assistant': 'Blush',
    'graduate-student': 'Warm Beige',
  },
  eyes: { reading: 'Wire Frames' },
  ears: { ...jewels.ears, pearl: 'Pearl Studs', orbital: 'Hoop Drops', onyx: 'Black Hoops' },
  neck: {
    ...jewels.neck,
    insignia: 'Enamel Tag Pendant',
    pendant: 'Geometric Pendant',
    idcard: 'ID Lanyard',
  },
  wrist: {
    'pearl-slider': 'Pearl Slider Bracelet',
    'bangle-stack': 'Bangle Stack',
    'bezel-stations': 'Bezel Station Bracelet',
  },
  scarf: { quad: 'Plaid Scarf', oxblood: 'Burgundy Scarf', ocean: 'Navy Scarf', sand: 'Oatmeal Scarf' },
  gadget: {
    journal: 'Advanced Algorithms',
    systems: 'Operating Systems',
    kernel: 'Computer Architecture',
    volt: 'Distributed Systems',
    finance: 'Machine Learning',
    ledger: 'Database Systems',
    tablet: 'Tablet',
    board: 'Logic Board',
    spruce: 'Concert Guitar',
    cedar: 'Travel Guitar',
    racket: 'Tennis Racket',
    iron: 'Golf Iron',
  },
};
export const volumes = {
  journal: ['Advanced', 'ALGORITHMS', 0x174e45, 0xd5b473, 0.188, 0.243, 0.035],
  systems: ['Operating', 'SYSTEMS', 0x422632, 0xf8c978, 0.21, 0.265, 0.042],
  kernel: ['Computer', 'ARCHITECTURE', 0x223759, 0x9bdacf, 0.207, 0.263, 0.037],
  volt: ['Distributed', 'SYSTEMS', 0x14454d, 0x9ad7da, 0.198, 0.249, 0.04],
  finance: ['Machine', 'LEARNING', 0x513c65, 0xe7c690, 0.192, 0.248, 0.035],
  ledger: ['Database', 'SYSTEMS', 0x763e32, 0xffdc98, 0.205, 0.26, 0.04],
  tablet: ['System trace', 'LIVE', 0x172533, 0x8feaca, 0.18, 0.24, 0.013],
  board: ['Logic', 'FPGA', 0x176453, 0xc5e1c4, 0.176, 0.218, 0.016],
};
export function defaultGadget(id) {
  return { recital: 'spruce', wisteria: 'cedar', links: 'iron', tennis: 'racket' }[id] || '';
}

export function outfit(item) {
  const pieces = Object.fromEntries(
    item.slots.map((key) => [key, key === 'shoes' && item.id === 'seminar' ? 'classic' : item.id])
  );
  if (['sakura', 'bamboo', 'frost', 'kimono', 'wisteria', 'matsuri'].includes(item.id))
    pieces.shoes = 'barefoot';
  const gadget = defaultGadget(item.id);
  if (gadget) pieces.gadget = gadget;
  if (item.id === 'shoreline') pieces.shoes = 'barefoot';
  if (item.id === 'isotope') pieces.neck = 'insignia';
  if (item.id === 'nocturne') pieces.neck = 'pendant';

  return pieces;
}

export function asPerson(look, id, index) {
  if (member(id).outfitOnly) throw Error('Unknown avatar');
  // Keep clothing on the same body. Replace the head and any previous dye together.
  if (member(look.model).sex === member(id).sex) {
    const next = { ...look };
    if (id === 'scholar') delete next.model;
    else next.model = id;
    delete next.original;
    delete next.hair;
    delete next.hairColor;
    return next;
  }
  const next = native(id) ? asOriginal(id, index) : outfit(index.get('design-a'));
  if (member(id).sex === 'f') next.uniform = 'department-chair';
  return next;
}

export function asOutfit(look, id, index) {
  if (Object.hasOwn(extras.baseMode, id) && member(look.model).sex === 'f') {
    const next = {
      ...look,
      uniform: 'department-chair',
      baseMode: id,
      upperPiece: 'none',
      lowerPiece: 'none',
      shoePiece: 'none',
      tiePiece: 'none',
      legwear: 'bare',
    };
    for (const key of ['original', 'gown', 'neck', 'scarf', 'ears', 'hat', 'wrist', 'cape', 'gadget'])
      delete next[key];
    return next;
  }
  if (Object.hasOwn(gowns, id) && member(look.model).sex === 'f') return eveningLook(look, id);
  const who = look.model || 'scholar';
  if (!canWear(who, id)) throw Error('Select a compatible avatar.');
  const next = outfit(index.get(native(id) ? 'design-a' : id));
  if (native(id)) next.uniform = id;
  if (who !== 'scholar') next.model = who;
  for (const k of headChoices) if (look[k] && !['eyes', 'hat'].includes(k)) next[k] = look[k];
  if (native(id) && who === id) {
    const pair = originalParts(id);
    for (const k of ['earShape', 'tail', 'eyes']) if (pair[k]) next[k] = pair[k];
  }
  if (look.gadget && volumes[look.gadget]) next.gadget = look.gadget;
  return next;
}
// Use a source preset only for initial collection entry.
export function originalParts(id) {
  const p = member(id);
  if (!native(id) || p.outfitOnly) throw Error('Unknown source look');
  const parts = { model: id, uniform: id };
  if (['senior-researcher', 'laboratory-director', 'research-director'].includes(id))
    parts.eyes = 'reading';
  if (id === 'department-chair' || id === 'program-director') parts.earShape = 'fox';
  if (id === 'program-director') parts.tail = 'brush';
  return parts;
}

export function asOriginal(id, index) {
  return { ...outfit(index.get('design-a')), ...originalParts(id) };
}

export function normalize(look, index) {
  if (!canWear(look.model, look.uniform)) throw Error('Choose an outfit from this collection');
  if (look.uniform && (!native(look.uniform) || !canWear(look.model, look.uniform)))
    throw Error('Incompatible outfit');
  const parts = { ...look },
    slots = index.get(parts.top)?.slots || [];
  delete parts.mood;
  delete parts.books;
  if (!parts.gown || parts.cape !== 'lace-cape') delete parts.cape;
  if (member(parts.model).sex !== 'f' || parts.gown || !Object.hasOwn(extras.baseMode, parts.baseMode)
    || parts.upperPiece !== 'none' || parts.lowerPiece !== 'none') delete parts.baseMode;
  if (member(parts.model).sex !== 'f' || !Object.hasOwn(gowns, parts.gown)) delete parts.gown;
  if (member(parts.model).sex !== 'f' && Object.hasOwn(ornaments, parts.hat)) delete parts.hat;
  if (!Object.hasOwn(extras.wrist, parts.wrist)) delete parts.wrist;
  for (const k of Object.keys(parts)) {
    if (
      !Object.hasOwn(categories, k) &&
      !Object.values(piecesByTab).includes(k) &&
      !['baseMode', 'cape', 'gown', 'model', 'uniform', 'original'].includes(k)
    )
      delete parts[k];
  }
  delete parts.briefs;
  if (parts.hat === 'werewolf') delete parts.hat;
  const woman = member(parts.model).sex === 'f';
  for (const key of ['neck', 'ears']) {
    if (parts[key] && woman !== Object.hasOwn(jewels[key], parts[key])) delete parts[key];
  }
  if (woman) {
    for (const key of ['top', 'bottom', 'shoes']) {
      const slot = piecesByTab[key];
      if (parts[slot]) parts[slot] = pattern(parts[slot], key);
    }
  }
  if (['crop', 'part', 'quiff', 'curtains', 'sweep'].includes(parts.hair)) delete parts.hair;
  // A closed jumper or a kimono already supplies its own lining.
  if (slots.includes('shirt')) parts.shirt ||= parts.top;
  else {
    delete parts.shirt;
    delete parts.vest;
  }
  if (!slots.includes('shirt') && !slots.includes('tie') && !['design-a'].includes(parts.top))
    delete parts.tie;
  for (const key of ['wrap', 'obi']) {
    if (slots.includes(key)) parts[key] ||= parts.top;
    else delete parts[key];
  }
  return parts;
}

export const categories = {
  set: 'Outfits',
  hair: 'Hairstyle',
  hairColor: 'Hair Color',
  earShape: 'Ear Shape',
  tail: 'Tails',
  skin: 'Skin Tone',

  hat: 'Headwear',
  eyes: 'Eyewear',
  ears: 'Earrings',
  neck: 'Necklaces',
  top: 'Tops',
  shirt: 'Shirts',
  wrap: 'Kimono',
  obi: 'Obi',
  vest: 'Waistcoats',
  tie: 'Ties',
  scarf: 'Scarves',
  bottom: 'Bottoms',
  legwear: 'Legwear',
  shoes: 'Shoes',
  wrist: 'Bracelets',
  books: 'Books',
  gadget: 'Props',
};
export const styles = { scholar: 'Scholar' };
export const names = {
  'design-a': 'Lab Coat',
  doctor: 'Doctor',
  seminar: 'Seminar',
  boathouse: 'Rowing club',
  cricket: 'Cricket',
  archives: 'Tweed',
  quad: 'Winter',
  doctoral: 'Doctoral',
  werewolf: 'Wolf',
  space: 'Space',
  formal: 'Formal',
  'school-a': 'Kingsley',
  'school-b': 'Ashford',
  combat: 'Tactical',
  butler: 'Butler',
  kimono: 'Kimono',
  black: 'Midnight',
  gray: 'Slate',
  free: 'Snow',
};
export const shoes = {
  classic: 'Buckle Shoes',
  seminar: 'Oxford',
  boathouse: 'Penny loafer',
  cricket: 'Suede',
  archives: 'Brogue',
  quad: 'Chelsea',
};
const required = ['top', 'bottom', 'shoes'];
export function resolveLook(look, index) {
  if (!look || required.some((k) => !look[k])) throw Error('Missing selection');
  const parts = {};
  if (look.model && (!native(look.model) || member(look.model).family !== look.model))
    throw Error('Unknown avatar');
  if (!canWear(look.model, look.uniform)) throw Error('Choose an outfit from this collection');
  if (look.uniform && (!native(look.uniform) || !canWear(look.model, look.uniform)))
    throw Error('Invalid collection');
  if (look.hair && (!canWear(look.model, look.hair) || member(look.hair).outfitOnly))
    throw Error('Incompatible hair');
  for (const [key, id] of Object.entries(look)) {
    if (Object.values(piecesByTab).includes(key)) {
      const tab = Object.keys(piecesByTab).find((k) => piecesByTab[k] === key);
      if ((id === 'none' || (tab === 'shoes' && isSandal(id))) && member(look.model).sex === 'f') {
        parts[key] = id;
        continue;
      }
      if (!canWear(look.model, id) || !available(id, tab)) throw Error('Incompatible garment');
      parts[key] = id;
      continue;
    }
    if (key === 'original') {
      if (!native(id) || member(id).outfitOnly || member(id).family !== look.model)
        throw Error('Incompatible source look');
      parts[key] = id;
      continue;
    }
    if (key === 'model' || key === 'uniform' || (key === 'hair' && native(id))) {
      parts[key] = id;
      continue;
    }
    if (key === 'shoes' && ['classic', 'barefoot'].includes(id)) {
      parts[key] = id;
      continue;
    }
    if ((isColourField(key) && customColour(id)) || Object.hasOwn(extras[key] || {}, id) || (key === 'hair' && Object.hasOwn(styles, id))) {
      parts[key] = id;
      continue;
    }
    if (!index.get(id)?.slots.includes(key)) throw Error('Unknown piece');
    parts[key] = id;
  }
  const ids = new Set([
    parts.top,
    ...Object.entries(parts)
      .filter(
        ([k, v]) =>
          !(k === 'shoes' && v === 'barefoot') &&
          !['hair', 'model', 'uniform', 'original'].includes(k) &&
          !Object.values(piecesByTab).includes(k) &&
          !(isColourField(k) && customColour(v)) &&
          !Object.hasOwn(extras[k] || {}, v)
      )
      .map(([, v]) => (v === 'classic' ? 'seminar' : v)),
  ]);
  return { ...index.get(parts.top), look: parts, sources: Array.from(ids, (id) => index.get(id)) };
}

export function resolvePreset(studio, index, chosen) {
  const set = index.get(studio.outfit) || chosen;
  const look = outfit(set);
  if (native(studio.model)) look.model = studio.model;
  if (native(studio.outfit)) {
    if (!canWear(look.model, studio.outfit)) throw Error('Incompatible outfit');
    look.uniform = studio.outfit;
  }
  if (
    native(studio.original) &&
    member(studio.original).family === look.model &&
    !member(studio.original).outfitOnly
  )
    look.original = studio.original;
  if (native(studio.hair) && canWear(look.model, studio.hair) && !member(studio.hair).outfitOnly)
    look.hair = studio.hair;
  for (const k of Object.keys(categories)) {
    if (k === 'books') continue;
    const id = studio[k];
    if (!id || id === 'auto' || k === 'set' || k === 'model') continue;
    if (k === 'shoes' && isSandal(id) && member(look.model).sex === 'f') {
      look.shoePiece = id;
      continue;
    }
    if (piecesByTab[k] && id === 'none' && member(look.model).sex === 'f') {
      look[piecesByTab[k]] = 'none';
      continue;
    }
    if (piecesByTab[k] && native(id) && available(id, k) && canWear(look.model, id)) {
      look[piecesByTab[k]] = id;
      continue;
    }
    if (look.uniform && tailoredParts.includes(k)) continue;
    if (k === 'hair' && (!canWear(look.model, id) || native(id))) continue;
    if (id === 'none') {
      if (!required.includes(k)) delete look[k];
      continue;
    }
    if (
      (k === 'hair' && Object.hasOwn(styles, id)) ||
      (k === 'shoes' && ['classic', 'barefoot'].includes(id)) ||
      (isColourField(k) && customColour(id)) ||
      Object.hasOwn(extras[k] || {}, id) ||
      index.get(id)?.slots.includes(k)
    )
      look[k] = id;
  }
  // A jacket can be chosen independently of the rest of the set.
  if (look.top !== set.id && studio.shirt === 'auto' && index.get(look.top)?.slots.includes('shirt'))
    look.shirt = look.top;
  // When only a lining is specified, pick its matching outer layer.
  if (studio.top === 'auto') {
    for (const key of ['wrap', 'obi', 'shirt', 'vest', 'tie']) {
      if (
        !studio[key] ||
        native(studio[key]) ||
        ['auto', 'none'].includes(studio[key]) ||
        !index.has(look[key])
      )
        continue;
      const outer = index.get(look.top);
      if (!outer.slots.includes(key) && !(['vest', 'tie'].includes(key) && outer.slots.includes('shirt')))
        look.top = look[key];
    }
  }
  if (look.top !== set.id) {
    const outer = outfit(index.get(look.top));
    for (const key of ['wrap', 'obi', 'shirt', 'vest', 'tie'])
      if (studio[key] === 'auto') {
        if (outer[key]) look[key] = outer[key];
        else delete look[key];
      }
  }
  if (Object.hasOwn(extras.baseMode, studio.outfit) && member(look.model).sex === 'f')
    return normalize(asOutfit(look, studio.outfit, index), index);
  if (Object.hasOwn(gowns, studio.outfit) && member(look.model).sex === 'f')
    return normalize(eveningLook(look, studio.outfit), index);
  return normalize(look, index);
}
