import {riseAt} from '../../voyage/layout.js';
import {gates,stairAt,shrineStep,shrineRise,top} from './stairs.js';
// Local meters, +a east, +b south. This basis is also used for navigation and reflections.
export const origin=[-282,650.5],toWorld=(a,b)=>[-282-b,650.5+a],local=(x,z)=>[z-650.5,-282-x];
export const S=-14.25, H=S+3.6, deck=H+.42, TAU=Math.PI*2;
const {hypot,abs,cos,sin,PI,min,max}=Math;
export const home=[-48,10],river=b=>3.6*sin((b-4)*.070)+2.1*sin((b-4)*.039);
export const bridges=[4,65], piers=[13,36,116];
export const pierHeight=(a,z)=>H+.14-Math.max(0,a-river(z)+10)*.533;
export const near=(x,z)=>x<-113&&x> -484&&z>467.5&&z<857.5;
export const room=(a,b)=>abs(a+48)<5.2&&abs(b-10)<4.2;
export const indoors=(a,b)=>room(a,b)||abs(a+42)<5.5&&abs(b+13)<3.8||abs(a+24)<5&&abs(b-28)<4||abs(a-102)<7&&abs(b+70)<4;
export const inBath=(a,b)=>abs(a-102)<10&&abs(b+50)<7;
export const roofed=(x,z)=>near(x,z)&&indoors(...local(x,z));
export const reach=(a,b,x,z,w,d)=>abs(a-x)<=w/2&&abs(b-z)<=d/2;
const barriers=[], circles=[];
function block(x,z,w,d){barriers.push([x,z,w*.5,d*.5])}
function post(x,z,r){circles.push([x,z,r])}
function salon(x,z,w,d,front,gap){
 block(x-w/2,z,.2,d);block(x+w/2,z,.2,d);block(x,z-front*d/2,w,.2);
 for(let s of [-1,1])block(x+s*(w+gap)/4,z+front*d/2,(w-gap)/2,.18);
}
salon(...home,10.4,8.4,-1,5.6);block(-43.2,10,.9,8);block(-52.5,8.5,1.4,3.35);block(-51.75,8.5,.6,.75);
salon(-42,-13,11,7.6,1,4.8);
block(-39,-14,2.2,3.7);block(-45,-14,2.2,3.7);
for(let s of [-1,1])for(let b of [-9,11.5])block(-48+s*16,b,.35,b<0?21.8:14.6);
for(let b of [-20,19])block(-48,b,32,.32);
for(let p of [[-48,-2,4.4],[-53.8,-3,.52],[-43.5,-4,.37],[-54.7,2,.28],[-42.7,.3,.31]])post(...p);
export function floor(a,b,raw){
 const rise=riseAt(a,b);if(rise!=null)return H+rise+.038;
 if(abs(a+12.2)<4.3&&abs(b+25.7)<1.701)return H+.038;
 if(b< -21&&a<12){
  const step=stairAt(a,b)??shrineStep(a,b);
  if(step!==null)return H+step+.038;
  if(reach(a,b,-5.2,-103.2,35.8,34.6))return H+shrineRise+.038;
  if(reach(a,b,-14,-83.9,20.4,9))return H+top+.038
 }
 if(reach(a,b,-48,9.6,10.8,9.9)||reach(a,b,-42,-12.45,11.5,9))return deck;
 if(reach(a,b,-48,4.3,6,.8)||reach(a,b,-42,-7.6,5,.8))return H+.21;
 if(reach(a,b,-24,28,10.4,8.6)||reach(a,b,102,-70,14.5,8.5))return H+.24;
 for(const z of bridges)if(abs(b-z)<1.86&&abs(a-river(z))<=12)return H+.06+1.24*cos((a-river(z))*PI/24);
 for(const z of piers)if(reach(a,b,river(z)-9,z,9,3.45))return pierHeight(a,z);
 if(abs(a-52)<13.5&&abs(b+18)<1.17)return H+.29+.87*cos((a-52)*PI/26);
 if(reach(a,b,102,-50,24,18))return H+.19;
 if(reach(a,b,57,75,8.4,8.4))return H+.36;
 return raw;
}
export function pass(a,b,r=.2,boat=false){
 if(boat){
  for(let z of piers)if(reach(a,b,river(z)-9,z,10.5,6))return false;
  return true;
 }
 if(b< -21&&a< -14&&!through(a,b,r))return false;
 if(((a-52)/12.8)**2+((b+18)/7.8)**2<1&&!(abs(a-52)<13.5&&abs(b+18)<.92))return false;
 for(const [x,z,w,d] of barriers)if(abs(a-x)<r+w&&abs(b-z)<r+d)return false;
 for(const [x,z,w] of circles)if((a-x)**2+(b-z)**2<(r+w)**2)return false;
 return true;
}
export const houses=[];
for(let s of [-1,1])for(let b of [-16,-4,8,20,32,44]){
 if(s===1&&(b===8||b===32))continue;
 const a=-85+s*10.6;houses.push([a,b,-s*PI/2]);block(a,b,8.4,10.2)
}
salon(-24,28,10,8,1,5.4);salon(102,-70,14,8,1,6.6);
block(-24,28,3,1.6);block(102,-71,4,1.9);
for(const p of [[-85,72,15,15],[-109,66,15,11],[89,23,31,27],[68,23,8,9],[110,23,8,9],[126,-50,12,9],[78,-55,10,9],[57,75,3,3],[102,-50,20,14]])block(...p);
for(let a of [21,28,35,42,49,53.6,60.4,65,72,79,86])for(let b of [60.46,69.55])post(a,b,.13);
export const stalls=[];
for(const s of [-1,1])for(const a of [25,31,37,43,49,65,71,77,83]){
 const b=s===1?72:58;
 if((s===1&&a>71)||a===37&&s===-1)continue;
 stalls.push([a,b,s>0?PI:0]);block(a,b,4.55,3.1)
}
const posts=new Map(),cell=(x,z)=>Math.floor(x/4)*1024+Math.floor(z/4);
for(let g of gates)for(let s of [-1,1]){
 const x=g.x,z=g.z+s*1.42,h=cell(x,z);if(!posts.has(h))posts.set(h,[]);posts.get(h).push([x,z])
}
function through(x,z,r){
 let c=cell(x,z);
 for(let k of [-1024,0,1024])for(let i of [-1,0,1]){
  let list=posts.get(c+k+i);if(!list)continue;
  for(let [a,b]of list)if((x-a)**2+(z-b)**2<(r+.18)**2)return false
 }
 return true
}
block(-6,-115,25,11.3);block(-6,-97,12.5,7.9);
block(-6,-108.94,3.6,1.15);
for(let s of [-1,1]){block(-6+s*6.7,-87.5,6.63,4);block(-6+s*18,-104,2.8,26)}
block(-19.5,-87,3.5,2.35);
export const points=[
 ['Garden House',-48,12.5,0,.055],['Courtyard',-48,4,0,.12],['Tatami Suite',-42,-10.8,PI,.095],
 ['Sakura Castle Town',-85,-10,PI,.01],['Tea House',-23,35,0,.08],['Hanami Lawn',-32,46,0,.12],
 ['Koi Garden',52,-7,0,.14],['Bamboo Path',-80,-28,0,-.02],['Senbon Torii',-69,-23.93,PI/2,-.04],
 ['Shrine Gate',-6,-80.5,0,-.11],['Pagoda Temple',-85,39,PI,-.37],['White Heron Castle',89,62,0,-.365],
 ['Onsen Town',102,-39.6,0,.18],['Ryokan',102,-63,0,.04],['Lantern Market',18,65,PI/2,.06],
 ['Bon Odori',57,68,PI,.08],['Fireworks Beach',55,90,PI,-.35],['Harbor',river(116)-10,116,PI/2,.2],
 ['River Landing',river(13)-10,13,PI/2,.1],['Ocean Torii',0,183,0,-.27,'row'],['Island View',-12,184,0,.35,'fly'],['Kagura Hall',-6,-91.3,0,-.16],['Main Shrine',-6,-106.83,0,-.17],['Purification Pavilion',-19.5,-84,0,.08]
];
// 0 faces north, +pi/2 east.
export function arrive(w,index,ground){
 let [,a,b,yaw,pitch,mode='walk']=points[index], [x,z]=toWorld(a,b),az=-PI/2-yaw;
 Object.assign(w,{x,z,y:mode==='fly'?78:mode==='row'?S:ground(x,z),az,pitch,face:az+PI,course:az+PI,mode,
  first:false,dist:4.28,speed:0,bank:0,slope:0,stride:0,emote:-1,depth:0,vy:0,jump:0,
  transfer:null,rest:null,soaking:false,game:null,panorama:true,map:false,mark:-1,art:false,booked:false,openDoor:true,performanceUntil:0})
}
