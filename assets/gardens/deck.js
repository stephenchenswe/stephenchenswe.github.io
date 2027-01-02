// All ship geometry, navigation, seats, and interaction anchors use ship-local meters.
// Positive Z points toward the bow. The origin is at the still waterline.
import {sea,clamp,mix,pi} from './plan.js';
const {abs,sin,cos,hypot,max,min}=Math;
export const half=118.25,beam=31.185,lower=5.16,rise=4.32,upper=lower+rise;
export const entry=29.87,mooring=-265,gangway=mooring+beam;
export const width=t=>{const z=t*.3;return beam*(1-.54*clamp((z-23.8)/11.675)**2-.182*clamp((-z-26)/9.475)**2)*(1-.92*clamp((z-32)/3.475)**2)};
export const pools=[
 {x:0,z:-17,hw:2.54,hd:7,level:0,h:lower,depth:4.02,name:'Glasshouse'},
 {x:0,z:16.25,hw:3.06,hd:6,level:1,h:upper,depth:3.94,name:'Sky Pool'}
];
export const stairs={x:4.91,w:2.1,start:-1.45,end:7.19};
export const lounge=[],tables=[],plant=[];
for(const s of [-1,1]){
 for(const z of [-22.29,-19.33,-16.37,-13.41,-10.45])lounge.push({x:s*4.79,z,angle:-s*pi/2,level:0});
 for(const z of [10.7,13.62,16.54,19.46,22.38])lounge.push({x:s*5.65,z,angle:-s*pi/2,level:1});
 for(const z of [11.6,15.92,20.24,24.56])tables.push({x:s*5.39,z});
 for(const z of [-25.08,-8.21,8.61,26.93])plant.push({x:s*5.35,z,level:0});
 for(const z of [-25.38,-6.43,24.16])plant.push({x:s*(z<0?7.8:5.71),z,level:1});
}
export const furniture=[
 ...lounge.map(o=>({...o,kind:'sit',title:'Relax'})),
 ...tables.flatMap(({x,z})=>[-1,1].map(s=>({x,z:z+s*.99,angle:s===1?pi:0,level:0,kind:'meal',title:'Dine'})))
];
export function shipPoint(p,x,y,z){
 return [p.x+x*cos(p.angle)+z*sin(p.angle),sea+y,p.z+z*cos(p.angle)-x*sin(p.angle)]
}
export const stairHeight=z=>lower+rise*clamp((z-stairs.start)/(stairs.end-stairs.start));
export const floorAt=o=>o.stair?stairHeight(o.z):o.level?upper:lower;
const rect=(x,z,u,v,w,d)=>abs(x-u)<w&&abs(z-v)<d;
const steps=x=>abs(abs(x)-stairs.x)<stairs.w/2-.23;
export function clearDeck(x,z,level){
 const a=abs(x);
 if(level===1){
  if(a>8.65||z>28.05||z< -29.53)return false;
  if(z>24&&a>8.65-(z-24)*.446)return false;
  if(z<7.48&&z> -26.59&&a<6.62)return false;
  if(z>=7.48&&z<8.31&&a<3.46)return false;
 }else{
  if(z>117.25||z< -117.42||a>width(z)-.47)return false;
  if(a>12.71&&a<23.31&&abs(z)>18.15&&abs(z)<67.81)return false;
  if(abs(a-10.3)<.63&&abs(abs(z)-74)<.6)return false;
  if(abs(a-15)<.35&&abs(abs(z)-10)<.4)return false;
  if(a<6.65&&z< -5.4&&z> -27.65){
   if(a>6.03||z< -26.29||z> -6.18&&a>2.1)return false
  }
  if(z> -2.02&&z<7.61&&a>3.53&&a<6.27)return false;
  if(a<=3.56&&z>9.55&&z<22.94)return false;
  if(abs(a-7.55)<.31&&z>8.64&&z<26.77)return false;
  if(z> -27.72&&z< -26.16&&a<6.63)return false;
  for(const o of tables)if(rect(x,z,o.x,o.z,.93,1.55))return false
 }
 for(const o of lounge)if(level===o.level&&rect(x,z,o.x+Math.sign(o.x)*.27,o.z,1.16,1.036))return false;
 for(const o of plant)if(level===o.level&&hypot(x-o.x,z-o.z)<.62)return false;
 const b=pools[level];
 if(a<b.hw+.34&&abs(z-b.z)<b.hd+.34)return false;
 if(abs(a-(b.hw-.34))<.61&&abs(z-b.z-b.hd)<.79)return false;
 return true
}
// The stairs connect different walkable layers. Side guards prevent stepping into the void.
function step(p,x,z){
 let level=p.level,r=p.stair;
 if(r){
  if(!steps(x))return;
  if(z<=stairs.start-.58){level=0;r=false}
  if(z>=stairs.end+.32){level=1;r=false}
 }else if(steps(x)&&(level===0&&p.z<=stairs.start-.57&&z>stairs.start-.59&&z<stairs.start+.05||
                  level===1&&p.z>=stairs.end+.30&&z<stairs.end+.33&&z>stairs.end-.02)){
   r=true
 }else if(!clearDeck(x,z,level))return;
 p.x=x;p.z=z;p.stair=r;p.level=level
}
export function advance(p,x,z){
 const n=max(1,Math.ceil(hypot(x,z)/.048));
 for(let i=0;i<n;i++){step(p,p.x+x/n,p.z);step(p,p.x,p.z+z/n)}
}
export function shipAction(p){
 if(p.stair)return null;
 if(!p.level&&abs(p.z-73)<7&&abs(p.x)<7)return {kind:'dance',title:'Dance',x:p.x,z:p.z,angle:0};
 if(!p.level&&abs(p.z+70)<6&&abs(p.x)<10)return {kind:'court',title:'Play shuffleboard',x:p.x,z:p.z,angle:pi};
 const {x,z,level}=p,b=pools[level];
 const sx=abs(x)-b.hw,sz=abs(z-b.z)-b.hd;
 if(max(sx,sz)<1.22&&min(sx,sz)<.35){
  const side=sx>sz,s=Math.sign(side?x:z-b.z);
  const dx=side?s*(b.hw-1.13):max(-b.hw+1.12,min(b.hw-1.12,x)),dz=side?b.z+max(-b.hd+1.1,min(b.hd-1.1,z-b.z)):b.z+s*(b.hd-1.1);
  return {kind:'swim',title:'Swim',x:dx,z:dz,level,angle:Math.atan2(dx-x,dz-z)}
 }
 let best=1.94,target=null;
 for(const o of furniture)if(o.level===level){
  const d=hypot(x-o.x,z-o.z);
  if(d<best&&(o.kind!=='meal'||abs(x-o.x)>.8)){best=d;target=o}
 }
 return target
}
export const location=p=>p.stair?'Grand Stairs':p.level?(p.z<7?'Promenade':'Sky Pool'):p.z>48?'Moonlight Stage':p.z< -42?'Shuffleboard':abs(p.x)>11?'Seaside Gallery':p.z< -5?'Glasshouse':p.z>8?'Ocean Grill':'Main Deck';
