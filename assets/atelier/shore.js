import {seabed} from '../voyage/shelf.js';
import {campus,ports,portEdge,pierAt,pierY,plank,plankY} from '../gardens/plan.js';
import {islandGround,remote,allowed,extra} from '../gardens/chart.js';
// Coordinates are in metres. North is -Z. The renderer and the two
// control schemes use exactly the same plan and height functions.
export const TAU=Math.PI*2,sea=-14.25;
const {sin,cos,abs,hypot,min,max}=Math;
export function smooth(t){t=max(0,min(1,t));return t*t*(3-2*t)}
export function rng(seed=17){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const rand=rng(650);
export const halls=[
 {x:-20,z:6,w:6,d:31,h:11.5,id:'chapel',name:'Stained Glass Chapel'},
 {x:30,z:5,w:7,d:29,h:10.7,id:'library',name:'East Wing Library'},
 {x:-27,z:36,w:9,d:18,h:13,id:'minster',name:'Bay Cathedral'}
];
export const roomAt=(x,z)=>Math.abs(x)<5.75&&z>38&&z<48.9;
export const inside=(x,z)=>roomAt(x,z)||halls.some(h=>abs(x-h.x)<h.w&&z<h.z&&z>h.z-h.d);
export const blocks=[
 [-35,-14,18,12,10],[-39,-34,12,26,9],[-28,-47,18,10,9],
 [44,-14,14,16,10],[39,-36,12,28,11],[27,-48,12,10,9],
 [-16,-59,26,10,11],[16,-59,26,10,11],[0,-76,38,10,9],
 [40,22,22,10,10],[-52,19,14,25,9],[58,-2,12,39,11],
 [-54,-17,12,34,10],[49,34,25,8,7]
];
export const towers=[[18,-.5,6.6,22,1],[-40,31,6.2,21,1],[-15,32,4.6,16,0],[0,-59,6,12,0]];
export const archways=[[-11.95,6,8,4,-1],[12.83,4,7,4,-1],[-43,40,9,4,0],[7,40,5,4,0]];
export const bridgeX=-42;
export function bank(x,z){
 const north=70+2.8*sin(x*.085)+1.1*sin(x*.27),south=134+2.4*sin(x*.11);
 return min(z-north,south-z,x+56+sin(z*.13)*3);
}
export function land(x,z){return seabed(beforeShelf(x,z))}
function beforeShelf(x,z){
 const t=smooth((z-38)/30),d=bank(x,z);
 const slope=-12.9*t;
 const rough=sin(x*.33+.08*z)*cos(z*.44)+.53*cos(x*.87+.33*z);
 const beach=-12.9-min(5.8,max(0,1.33+d*.44));
 const extra=smooth((z-142)/18)*(2.2+rough*.55)+smooth((-x-63)/12)*2;
 return campus(x,z,min(slope,beach+12.9*(1-t))+.24*rough*smooth((z-39)/12)*(1-smooth((z-53)/15))+extra);
}
export function deck(z){return -12.93+1.89*sin(Math.PI*(z-62)/80)}
export const onBridge=(x,z)=>z>=62&&z<=142&&abs(x-bridgeX)<2.55;
export function floor(x,z){
 if(plank(x,z))return plankY(z,x);
 const pier=pierAt(x,z);
 if(pier)return pierY(pier,x);
 if(remote(x,z))return islandGround(x,z);
 if(roomAt(x,z))return .028;
 if(onBridge(x,z))return max(deck(z),land(x,z));
 return land(x,z)
}
export const waypoints=[
 [0,30,0,'Central Quad'],[13,144,.084,'Rowboat Bay'],[-19.9,12,0,'Stained Glass Chapel'],
 [18,8,0,'Bell Tower Archway'],[30,11,0,'East Wing Library'],[-42,100,.04,'Stone Bridge'],
 [-27,42,0,'Bay Cathedral'],[0,-44,0,'North Courtyard'],[8,35,Math.PI,'Ocean Overlook'],[0,43.15,0,'Wisteria Cloister'],...extra
];
export const lamps=[],trees=[],benches=[],shrubs=[];
export const bend=z=>6.25+2.58*sin((z-3)*.168);
for(const z of [21,12,3,-6,-16,-26,-37,-48])lamps.push([bend(z)+1.96,z]);
for(const z of [12,0,-12,-24,-36])lamps.push([-8.35,z]);
for(let i=0;i<6;i++)for(const a of [-1,1])lamps.push([bridgeX+a*2.1,67+i*14]);
for(const x of [-46,-34,-21,-9,8,15,27,39])lamps.push([x,37.8]);
for(let i=0;i<6;i++)lamps.push([-31+i*12,144]);
for(const x of [-1,1])for(const z of [8,-12,-32])benches.push([x<0?-7:10.3,z,x]);
benches.push([-4,32,0],[8,32,0],[-25,146,0],[0,145,0],[16,146,0]);
for(const [x,z,h,f] of [[-7.2,23,11,0],[10,24,9,1],[-12,10,7,1],[13,10,10,0],[-5,0,8,1],[10,-4,7,1],[-7,-13,12,0],[2,-15,9,0],[12,-20,11,0],[-8,-25,7,1],[6,-30,8,1],[-13,-35,14,0],[15,-37,13,0],[-5,-43,10,1],[9,-46,8,0],[-11,31,8,0],[16,32,9,0]])trees.push([x,z,h,f]);
for(let i=0;i<12;i++){
 const z=-44+i*6;
 for(const s of [-1,1]){
  trees.push([s*(62+rand()*6),z,9+rand()*6,0]);
  if(i<6)trees.push([s*(23+rand()*6),-30-rand()*11,6+rand()*5,rand()<.3?1:0]);
 }
}
for(let i=0;i<98;i++){
 let x=rand()*124-62,z=41+rand()*23;
 if((z<50&&abs(x)<7)||abs(x+42)<5||abs(x-9)<3.4||abs(x+27)<4)continue;
 trees.push([x,z,4+rand()*9,rand()<.58?2:0])
}
for(let i=0;i<32;i++)trees.push([-64+rand()*7,55+rand()*95,6+rand()*6,0],[rand()*138-69,150+rand()*12,7+rand()*7,0]);
for(let i=0;i<34;i++)trees.push([rand()*100-50,-64-rand()*6,5+rand()*8,0]);
for(const [x,z] of [[-6.9,23],[10,24],[-12,10],[13,10],[-5,0],[10,-4],[-8,-25],[6,-30],[14,4],[22,6],[-14,6],[-25,6],[-11,31],[16,32],[-6,-43]]){
 for(let i=0;i<12;i++){const a=rand()*TAU,r=rand()*2.2;shrubs.push([x+cos(a)*r,z+sin(a)*r,.55+rand()*.83])}
}
for(const h of halls)for(let j=2.5;j<h.w;j+=.7)for(const s of [-1,1])shrubs.push([h.x+s*j,h.z+.91,.8+rand()*.7]);
for(let i=trees.length-1;i>=0;i--)if(trees[i][1]>=39||trees[i][3]===2)trees.splice(i,1);
export const fountain=[-22,-36], skiff=[17.5,137.1];
const walls=[],posts=[];
const box=(x,z,w,d)=>walls.push([x-w/2,x+w/2,z-d/2,z+d/2]);
for(const s of [-1,1]){
 box(5.68*s,43.5,.31,11);
 box(3.57*s,38,4.32,.41);
 box(5.03*s,44,1.06,8.1);
 box(3.64*s,39,1.13,1.16);
}
box(3.7,44.93,1.03,1.46);box(0,48.81,11.4,.39);box(-3.35,44.42,1.77,1.8);
for(const h of halls){
 const {x,z,w,d}=h;
 for(const s of [-1,1]){
  box(x+s*w,z-d*.5,.64,d);
  box(x+s*(w+1.34)*.5,z,w-1.34,.63);
  for(let j=0;j<5;j++){
   const v=z-5-j*(d-9)/5;
   if(h.id==='library')box(x+s*(w-1),v,1.1,3.3);
   else box(x+s*w*.48,v,w*.54,.62);
  }
  for(let j=0;j<=d;j+=4)box(x+s*(w+.28),z-j,1,.86);
 }
 box(x,z-d,w*2,.72);box(x,z-d+2.15,3.4,1.16);
}
for(const [x,z,w,d] of blocks)box(x,z,w,d);
for(const [x,z,w] of towers)for(const s of [-1,1])box(x+s*(w*.25+.69),z,w*.5-1.38,w);
for(const [x,z,n,d,s] of archways)for(let j=0;j<=n;j++)posts.push([x+(s?0:j*d),z+s*j*d,.39]);
for(const [x,z,s] of benches)box(x,z,s?.68:2.28,s?2.28:.68);
for(const [x,z,h,f] of trees)posts.push([x,z,h*(f===2?.032:.033)]);
for(const [x,z] of lamps)posts.push([x,z,.17]);
posts.push([...fountain,2.55]);
export function clear(x,z,season=1,r=.25){
 if(pierAt(x,z,r)||plank(x,z,r))return true;
 if(remote(x,z))return allowed(x,z,r);
 if(abs(x)>66-r||z< -73+r||z>155-r)return false;
 if(z>62&&z<142){
   const q=abs(x-bridgeX);
   if(q<2.68+r&&q>2.13-r)return false;
   if(q>2.2&&land(x,z)<sea-.1)return false;
 }
 for(const [a,b,c,d] of walls)if(x>a-r&&x<b+r&&z>c-r&&z<d+r)return false;
 for(const [u,v,w] of posts)if((x-u)**2+(z-v)**2<(w+r)**2)return false;
 return true
}
export function puzzle(x,z){
 if(hypot(x,z-38)<5.35&&abs(x)<2.7)return 'door';
 if(roomAt(x,z)&&hypot(x+3.35,z-44.42)<2.6)return 'fit';
 for(const h of halls)if(hypot(x-h.x,z-(h.z-h.d+3.7))<3.4)return h.id==='library'?'pairs':'glass';
 if(hypot(x-skiff[0],z-skiff[1])<4.8)return 'sail';
 if(hypot(x+36.5,z-66)<2.3)return 'sail';
 if(hypot(x-18,z+.5)<3.25)return 'bell';
 if(hypot(x+22,z+36)<5.3)return 'jet';
 return ''
}
export function district(x,z){
 if(roomAt(x,z))return 'Wisteria Cloister';
 const h=halls.find(h=>abs(x-h.x)<h.w&&z<h.z&&z>h.z-h.d);
 return h?.name??(z>130?'Rowboat Bay':z>66?onBridge(x,z)?'Stone Bridge':'West Cape Promenade':z>39?'Foothill Garden':z>31?'Ocean Overlook':z< -41?'North Courtyard':x< -9?'West Cloister':x>12?'Bell Tower Courtyard':'Central Quad')
}
export function move(w,dx,dz,dt,run){
 const len=hypot(dx,dz)||1,a=w.az,m=(typeof run==='number'?run:run?6.35:3.85)*dt/len;
 const vx=m*(dx*cos(a)+dz*sin(a)),vz=m*(dz*cos(a)-dx*sin(a));
 const steps=max(1,Math.ceil(hypot(vx,vz)/.115));
 let {x,z}=w;
 for(let i=0;i<steps;i++){
  if(!w.door&&abs(x)<1.96&&Math.abs(z+vz/steps-38)<.45&&Math.abs(z+vz/steps-38)<Math.abs(z-38)) {
   if(clear(x+vx/steps,z,w.season))x+=vx/steps;
   continue
  }
  if(clear(x+vx/steps,z,w.season))x+=vx/steps;
  if(clear(x,z+vz/steps,w.season))z+=vz/steps;
 }
 const distance=hypot(w.x-x,w.z-z);
 return {x,z,heading:dx,facing:a+Math.atan2(dx,dz),moving:distance>1e-7,distance}
}
