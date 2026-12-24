import {piecesByTab,available,profiles,people,native,member,canWear,tailoredParts} from '../atelier/faculty.js';
import {choices} from '../character/core/Animation/actions.js?v=193';
import {spells} from '../character/extensions/Magic/index.js';
import {originalParts,extras,names,shoes,styles,resolveLook,resolvePreset} from '../atelier/catalog.js';
export const holidays=[
 ['halloween','Halloween','October 31','10-31'],['thanks','Thanksgiving','Fourth Thursday in November','11-26'],
 ['christmas','Christmas','December 25','12-25'],['eve','New Year’s Eve','December 31','12-31'],['year','New Year’s Day','January 1','01-01']
];
export function schema(garments,models){
const named=id=>id.split('-').map(t=>t[0].toUpperCase()+t.slice(1)).join(' ');
const pieces=k=>[...garments.filter(g=>!k||g.slots.includes(k)&&!(g.id==='doctoral'&&k==='shoes'))
 .map(g=>[g.id,(k==='shoes'&&shoes[g.id])||names[g.id]||g.label]),...people.filter(p=>k&&available(p.id,k)).map(p=>[p.id,p.label])];
const auto=[['auto','Use outfit selection']],none=[...auto,['none','None']];
const add=k=>[...none,...Object.entries(extras[k])];
const yes=[['on','On'],['off','Off']];
const opts=s=>s.split(' ').map(t=>[t,named(t)]);
const range=(a,b,s,u)=>Array.from({length:Math.floor((b-a)/s)+1},(_,i)=>[''+(a+s*i),''+(a+s*i)+u]);
const fields=[
['model','Avatar (VRM)','graduate-student',profiles.map(m=>[m.id,m.label])],
['outfit','Outfits','quartz',[...pieces(),...people.map(m=>[m.id,m.label])]],
['top','Jacket / top','auto',[...auto,...pieces('top')]],
['shirt','Shirt','auto',[...auto,...pieces('shirt')]],
['vest','Waistcoat','auto',[...none,...pieces('vest')]],
['tie','Tie / bow','auto',[...none,...pieces('tie')]],
['legwear','Legwear','auto',[['auto','Use outfit selection'],...Object.entries(extras.legwear)]],
['bottom','Bottoms','auto',[...auto,...pieces('bottom')]],
['shoes','Footwear','auto',[...auto,['barefoot','Bare feet'],['classic','Buckle shoes'],...pieces('shoes')]],
['wrap','Kimono lining','auto',[...auto,...pieces('wrap')]],
['obi','Obi sash','auto',[...auto,...pieces('obi')]],
['hair','Hairstyle','auto',[['auto','Original'],...Object.entries(styles),...people.filter(p=>!p.outfitOnly).map(p=>[p.id,p.label])]],
['hat','Headwear','auto',[...none,...pieces('hat')]],
['eyes','Eyewear','auto',[...add('eyes'),...pieces('eyes')]],
['earShape','Ear Shape','auto',add('earShape')],
['tail','Tail','auto',add('tail')],
['skin','Skin Tone','auto',add('skin')],
['mood','Expression','auto',add('mood')],
['ears','Earrings','auto',add('ears')],
['neck','Neckwear','auto',add('neck')],
['scarf','Scarf','auto',add('scarf')],
['wrist','Wristwear','auto',add('wrist')],
['gadget','Gadget','auto',add('gadget')],
['weather','Weather effects','on',yes],
['season','Season','auto',opts('auto spring summer fall winter')],
['daylight','Time of day','auto',opts('auto day night')],
['climate','Weather','season',[['season','Seasonal'],...opts('sun breeze blossom rain snow')]],
['holiday','Holiday','auto',[...opts('auto christmas'),['eve','New Year’s Eve'],['year','New Year’s Day'],['halloween','Halloween'],['thanks','Thanksgiving']]],
['music','Music','off',yes],
['musicMode','Playback order','0',['Sequential','Repeat all','Repeat one','Shuffle'].map((v,i)=>[String(i),v])],
['expressions','Expressions','on',yes],
['autoAction','Auto Action','on',yes],
['autoMove','Auto Move','off',yes],
['walkSteps','Steps per direction','auto',[['auto','Random (3 to 5)'],['3','3 steps'],['4','4 steps'],['5','5 steps']]],
['interval','Idle interval','34',[10,15,20,25,30,34,45,60,90,120].map(n=>[String(n),n+' seconds'])],
['mouseFollow','Eye Follow','off',yes],
['action','Manual action','idle',choices],
['magic','Teleportation','on',yes],
['effect','Magic type','random',[...opts('random starlight'),...spells.map(s=>[s.id,s.label])]],
['turnLimit','Right-drag speed limit','0',[['0','Unlimited'],...range(60,1800,60,'°/s')]],
['rotation','Rotation','0',range(0,360,1,'°')],
['tilt','Tilt','0',range(-30,30,1,'°')],
['roll','Roll','0',range(-30,30,1,'°')],
['size','Size','90',range(60,200,1,'%')],
['light','Lighting','100',range(75,115,1,'%')],
['quality','3D quality','auto',[['auto','Auto'],['native','Native / Retina'],['2k','2K'],['4k','4K']]],
...['mac','win'].flatMap(os=>['Brightness','Saturation','Warmth'].map(k=>[os+k,k,'100',range(80,120,1,'%')])),
...holidays.flatMap(([k])=>['From','To'].map(end=>[k+end,end,'auto',null])),
];

const index=new Map(garments.map(g=>[g.id,g])),base=index.get('design-a');
const factory=Object.fromEntries(fields.map(([k,,v])=>[k,v]));
const specs=new Map(fields.map(([k,...v])=>[k,v]));
const clothing=fields.slice(0,fields.findIndex(([k])=>k==='weather')).map(([k])=>k);
const item=data=>resolveLook(resolvePreset(data,index,base),index);
function pick(data,key,id){
 const next={...data,[key]:id};
 if(key==='model'){
   const clean={...data,...Object.fromEntries(clothing.map(k=>[k,factory[k]])),model:id};
   if(!native(id))return {...clean,outfit:'design-a'};
   const {uniform,...parts}=originalParts(id);
   return {...clean,...parts,outfit:uniform};
 }
 if(key==='hair'&&id!=='auto'&&!canWear(next.model,id)){
   return {...pick(data,'model',native(id)?id:'scholar'),hair:id};
 }
 if(key==='legwear'&&id==='bare'&&member(data.model).sex!=='f')return {...pick(data,'model','department-chair'),legwear:id};
 if(piecesByTab[key]&&native(id)){
    if(!available(id,key))throw Error('Choose a matching piece');
    if(!canWear(data.model,id)||(native(data.outfit)&&['top','bottom'].includes(key)&&!available(data.outfit,key)))return pick(data,'outfit',id);
    return next;
 }
 if(tailoredParts.includes(key)&&id!=='auto'&&native(data.outfit)){
   if(member(data.model).sex==='f')return id==='none'?{...data,[key]:'auto'}:pick({...data,model:'graduate-student',hair:'auto'},'outfit','design-a');
   next.outfit='design-a';
   for(const [field] of Object.entries(piecesByTab))if(field!==key&&available(data.outfit,field)&&next[field]==='auto')next[field]=data.outfit;
 }
 if(key==='outfit'){
   if(!canWear(data.model,id))next.model=member(id).family;
   for(const x of clothing)if(x!=='outfit'&&x!=='model'&&x!=='hair')next[x]=factory[x];
   if(next.model!==data.model)next.hair='auto';
   for(const k of ['skin','mood','tail','earShape','ears'])next[k]=data[k];
   if(native(id)&&next.model===id){
     const pair=originalParts(id);
     for(const k of ['earShape','tail','eyes'])if(pair[k])next[k]=pair[k];
   }
   if(['journal','systems','kernel','volt','finance','ledger','tablet','board'].includes(data.gadget))next.gadget=data.gadget;
 }
 const inner=['shirt','vest','tie','wrap','obi'];
 if(key==='top'){
   const outer=index.get(id==='auto'?(native(data.outfit)?'design-a':data.outfit):id);
   for(const k of inner)if(!outer.slots.includes(k)&&!(outer.slots.includes('shirt')&&['tie','vest'].includes(k)))next[k]='auto';
 }
 if(inner.includes(key)&&index.has(id)){
   const old=index.get(item(data).look.top);
   if(!old.slots.includes(key)&&!(['vest','tie'].includes(key)&&old.slots.includes('shirt'))){
     next.top=id;
     for(const k of inner)if(k!==key)next[k]='auto';
   }
 }
 return next;
}
function validate(data){
 for(const [k,label,,values] of fields){
  if(values&&!values.some(([id])=>id===data[k]))throw Error('Check the selection for '+label+'.');
 }
 for(const [key,name] of holidays){
   const start=data[key+'From'],end=data[key+'To'];
   if(start==='auto'&&end==='auto')continue;
   for(const v of [start,end]){
    const date=new Date('2000-'+v+'T00:00:00Z');
    if(!Number.isFinite(date.getTime())||date.toISOString().slice(5,10)!==v)throw Error('Check both dates for '+name+'.');
   }
 }
 if(!canWear(data.model,data.outfit))throw Error('Select a compatible outfit.');
 for(const k of Object.keys(piecesByTab))if(native(data[k])&&!canWear(data.model,data[k]))throw Error('Choose a matching piece.');
 item(data);
}
return {factory,specs,clothing,item,pick,base,validate};
}
export function createDraft(config){
 let disk={...config},pending={...config},room=null;
 return {
  get data(){return room||pending},get editing(){return room!==null},
  get dirty(){return Object.keys(pending).some(k=>pending[k]!==disk[k])},
  change(next){if(room)room=next;else pending=next},
  open(){room={...pending}},
  close(keep){if(keep&&room)pending=room;room=null},
  saved(data){disk={...data};pending={...data}}
 };
}
