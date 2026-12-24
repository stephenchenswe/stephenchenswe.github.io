import {piecesByTab,headChoices,standalone,available,members,member,native,canWear,tailoredParts} from './faculty.js';
export const extras = {
  earShape:{elf:'Elven',sylvan:'Woodland',fox:'Fox ears'},
  tail:{brush:'Fox tail'},
  legwear:{bare:'Bare legs'},
  mood:{smile:'Smile',delight:'Delight',wonder:'Wonder',calm:'Calm'},
  skin:{"research-assistant":"Research Assistant","laboratory-director": "Laboratory Director", "research-fellow": "Research Fellow", "research-associate": "Research Associate", "visiting-scholar": "Visiting Scholar", "senior-researcher": "Senior Researcher", "laboratory-assistant": "Laboratory Assistant", "graduate-student": "Graduate Student"},
  eyes:{reading:'Research frames'},
  ears: {pearl:'Pearl studs',orbital:'Orbit drops',onyx:'Onyx hoops'},
  neck: {insignia:'Enamel badge',pendant:'Circuit pendant',idcard:'Lab pass',cravat:'Silk cravat'},
  wrist: {steel:'Steel watch',copper:'Copper watch',band:'Lab wristband'},
  scarf: {quad:'Heritage plaid',oxblood:'Burgundy wool',ocean:'Ink cashmere',sand:'Oatmeal knit'},
  gadget: {journal:'Advanced Algorithms',systems:'Operating Systems',kernel:'Computer Architecture',volt:'Distributed Systems',finance:'Machine Learning',ledger:'Database Systems',tablet:'Lab tablet',board:'Logic board',spruce:'Concert guitar',cedar:'Travel guitar',racket:'Tennis racket',iron:'Golf iron'},
};
export const volumes = {
  journal:['Advanced','ALGORITHMS',0x174e45,0xd5b473,.188,.243,.035],
  systems:['Operating','SYSTEMS',0x422632,0xf8c978,.210,.265,.042],
  kernel:['Computer','ARCHITECTURE',0x223759,0x9bdacf,.207,.263,.037],
  volt:['Distributed','SYSTEMS',0x14454d,0x9ad7da,.198,.249,.04],
  finance:['Machine','LEARNING',0x513c65,0xe7c690,.192,.248,.035],
  ledger:['Database','SYSTEMS',0x763e32,0xffdc98,.205,.26,.04],
  tablet:['System trace','LIVE',0x172533,0x8feaca,.18,.24,.013],
  board:['Logic','FPGA',0x176453,0xc5e1c4,.176,.218,.016],
};
export function defaultGadget(id){return ({recital:'spruce',wisteria:'cedar',links:'iron',tennis:'racket'})[id]||''}
export function outfit(item){
  const pieces=Object.fromEntries(item.slots.map(key=>[key,key==='shoes'&&item.id==='seminar'?'classic':item.id]));
  if(['sakura','bamboo','frost','kimono','wisteria','matsuri'].includes(item.id))pieces.shoes='barefoot';
  const gadget=defaultGadget(item.id);
  if(gadget)pieces.gadget=gadget;
  if(item.id==='shoreline')pieces.shoes='barefoot';
  if(item.id==='isotope')pieces.neck='insignia';
  if(item.id==='nocturne')pieces.neck='pendant';
  if(item.id==='tennis')pieces.wrist='band';
  return pieces;
}
export function asPerson(look,id,index){
  return native(id)?asOriginal(id,index):outfit(index.get('design-a'));
}
export function asOutfit(look,id,index){
  const who=look.model||'scholar';
  if(!canWear(who,id))throw Error('Select a compatible avatar.');
  const next=outfit(index.get(native(id)?'design-a':id));
  if(native(id))next.uniform=id;
  if(who!=='scholar')next.model=who;
  for(const k of headChoices)if(look[k]&&!['eyes','hat'].includes(k))next[k]=look[k];
  if(native(id)&&who===id){
    const pair=originalParts(id);
    for(const k of ['earShape','tail','eyes'])if(pair[k])next[k]=pair[k];
  }
  if(look.gadget && volumes[look.gadget])next.gadget=look.gadget;
  return next;
}
// A portrait restores the matching outfit, hair and accessories in one operation.
export function originalParts(id){
  const p=member(id);
  if(!native(id)||p.outfitOnly)throw Error('Unknown source look');
  const parts={model:id,uniform:id};
  if(['senior-researcher','laboratory-director','research-director'].includes(id))parts.eyes='reading';
  if(id==='department-chair'||id==='program-director')parts.earShape='fox';
  if(id==='program-director')parts.tail='brush';
  return parts;
}
export function asOriginal(id,index){
  return {...outfit(index.get('design-a')),...originalParts(id)};
}
export function normalize(look,index){
  if(!canWear(look.model,look.uniform))throw Error('Choose an outfit from this collection');
    if(look.uniform&&(!native(look.uniform)||!canWear(look.model,look.uniform)))throw Error('Incompatible outfit');
  const parts={...look},slots=index.get(parts.top)?.slots||[];
  // A closed jumper or a kimono already supplies its own lining.
  if(slots.includes('shirt'))parts.shirt ||= parts.top;
  else {delete parts.shirt;delete parts.vest}
  if(!slots.includes('shirt') && !slots.includes('tie') && !['design-a'].includes(parts.top))delete parts.tie;
  for(const key of ['wrap','obi']){
    if(slots.includes(key))parts[key] ||= parts.top;
    else delete parts[key];
  }
  return parts;
}

export const categories = {
  set: 'Outfits',
  hair: 'Hair',
  earShape:'Ear Shape',
  tail:'Tails',
  skin:'Skin Tone',
  mood:'Expressions',
  hat: 'Headwear',
  eyes: 'Eyewear',
  ears:'Earrings',
  neck:'Neckwear',
  top: 'Tops',
  shirt:'Shirts',
  wrap:'Kimono',
  obi:'Obi',
  vest:'Waistcoats',
  tie: 'Ties',
  scarf: 'Scarves',
  bottom: 'Bottoms',
  legwear:'Legwear',
  shoes: 'Shoes',
  wrist:'Wristwear',
  gadget:'Gadgets',
};
export const styles = {
  crop: 'French crop',
  part: 'Side part',
  quiff: 'Quiff',
  curtains: 'Middle part',
  sweep: 'Brush back',
};
export const names = {
  'design-a':'Lab Coat',
  doctor:'Doctor',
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
  classic: 'Black buckle',
  seminar: 'Oxford',
  boathouse: 'Penny loafer',
  cricket: 'Suede',
  archives: 'Brogue',
  quad: 'Chelsea',
};
const required=['top','bottom','shoes'];
export function resolveLook(look,index) {
    if (!look || required.some((k) => !look[k])) throw Error('Missing selection');
    const parts = {};
    if(look.model&&(!native(look.model)||member(look.model).family!==look.model))throw Error('Unknown avatar');
    if(!canWear(look.model,look.uniform))throw Error('Choose an outfit from this collection');
    if(look.uniform&&(!native(look.uniform)||!canWear(look.model,look.uniform)))throw Error('Invalid collection');
    if(look.hair&&(!canWear(look.model,look.hair)||member(look.hair).outfitOnly))throw Error('Incompatible hair');
    for (const [key, id] of Object.entries(look)) {
      if(Object.values(piecesByTab).includes(key)){
        const tab=Object.keys(piecesByTab).find(k=>piecesByTab[k]===key);
        if(!canWear(look.model,id)||!available(id,tab))throw Error('Incompatible garment');
        parts[key]=id;continue;
      }
      if(key==='original'){
        if(!native(id)||member(id).outfitOnly||member(id).family!==look.model)throw Error('Incompatible source look');
        parts[key]=id;continue;
      }
      if(key==='model'||key==='uniform'||(key==='hair'&&native(id))){parts[key]=id;continue}
      if (key === 'shoes' && ['classic','barefoot'].includes(id)) {
        parts[key] = id;
        continue;
      }
      if (Object.hasOwn(extras[key]||{},id) || (key === 'hair' && Object.hasOwn(styles,id))) {
        parts[key] = id;
        continue;
      }
      if (!index.get(id)?.slots.includes(key)) throw Error('Unknown piece');
      parts[key] = id;
    }
    const ids = new Set([
      parts.top,
      ...Object.entries(parts)
        .filter(([k,v]) => !(k==='shoes' && v==='barefoot') && !['hair','model','uniform','original'].includes(k) && !Object.values(piecesByTab).includes(k)&&!Object.hasOwn(extras[k]||{},v))
        .map(([, v]) => (v === 'classic' ? 'seminar' : v)),
    ]);
    return { ...index.get(parts.top), look: parts, sources: Array.from(ids, (id) => index.get(id)) };
  }
export function resolvePreset(studio,index,chosen){
    const set=index.get(studio.outfit)||chosen;
    const look=outfit(set);
    if(native(studio.model))look.model=studio.model;
    if(native(studio.outfit)){
      if(!canWear(look.model,studio.outfit))throw Error('Incompatible outfit');
      look.uniform=studio.outfit;
    }
    if(native(studio.original)&&member(studio.original).family===look.model&&!member(studio.original).outfitOnly)look.original=studio.original;
    if(native(studio.hair)&&canWear(look.model,studio.hair)&&!member(studio.hair).outfitOnly)look.hair=studio.hair;
    for(const k of Object.keys(categories)){
      const id=studio[k];
      if(!id||id==='auto'||k==='set'||k==='model')continue;
      if(piecesByTab[k]&&native(id)&&available(id,k)&&canWear(look.model,id)){look[piecesByTab[k]]=id;continue}
      if(look.uniform&&tailoredParts.includes(k))continue;
      if(k==='hair'&&(!canWear(look.model,id)||native(id)))continue;
      if(id==='none'){if(!required.includes(k))delete look[k];continue}
      if((k==='hair'&&Object.hasOwn(styles,id))||(k==='shoes'&&['classic','barefoot'].includes(id))||
         Object.hasOwn(extras[k]||{},id)||index.get(id)?.slots.includes(k))look[k]=id;
    }
    // A jacket can be chosen independently of the rest of the set.
    if(look.top!==set.id&&studio.shirt==='auto'&&index.get(look.top)?.slots.includes('shirt'))look.shirt=look.top;
    // When only a lining is specified, pick its matching outer layer.
    if(studio.top==='auto'){
      for(const key of ['wrap','obi','shirt','vest','tie']){
        if(!studio[key]||native(studio[key])||['auto','none'].includes(studio[key])||!index.has(look[key]))continue;
        const outer=index.get(look.top);
        if(!outer.slots.includes(key)&&!(['vest','tie'].includes(key)&&outer.slots.includes('shirt')))look.top=look[key];
      }
    }
    if(look.top!==set.id){
      const outer=outfit(index.get(look.top));
      for(const key of ['wrap','obi','shirt','vest','tie'])if(studio[key]==='auto'){
        if(outer[key])look[key]=outer[key];else delete look[key];
      }
    }
    return normalize(look,index);
  }
