import {seabed} from '../voyage/shelf.js';
import {pisteY,spur,level,local as ab8,here8} from './alpine/plan.js';
export const alpineMask=new Uint8Array(1068*748);
import {hallFloor} from './hallPlan.js';
import {near,local,toWorld,floor,river} from './sakura/plan.js';
import {piers,berths,isles,rooms,portals} from './atlas.js';
let oldBed,load;export const mask=new Uint8Array(1068*748);
export function changed(x,z){
 if(!near(x,z))return false;
 const t=Math.round((552-x)/1.5),u=Math.round((z+632)/1.5);
 return !!mask[t*1068+u]
}
export function before(x,z){return sample(x,z,oldBed)}
import {T,v} from './craft.js';
export const sea=-14.25,TAU=2*Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),smooth=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
export const chart=(x,z)=>[225+(z-43)/3,184-x/3],site=(u,t)=>[3*(184-t),43+3*(u-225)];
export let relief;
export function loadGround(){
 return load??=(async()=>{
  const [a,b,c]=await Promise.all(['relief.bin','sakura/survey.bin','alpine/survey.bin'].map(async name=>{
   let r=await fetch(new URL(name,import.meta.url));if(!r.ok)throw Error(name);return r.arrayBuffer()
  }));
  oldBed=new Int16Array(a);const data=new DataView(b),out=oldBed.slice();
  if(out.length!==1068*748||b.byteLength%6)throw Error('Invalid survey');
  for(let j=0;j<b.byteLength;j+=6){let i=data.getUint32(j,true);out[i]=data.getInt16(j+4,true);mask[i]=1}
  const d8=new DataView(c);
  for(let j=0;j<c.byteLength;j+=6){let i=d8.getUint32(j,true);out[i]=d8.getInt16(j+4,true);alpineMask[i]=255}
  relief=out
 })()
}
export function soil(x,z){return seabed(beforeShelf(x,z))}
function beforeShelf(x,z){
 if(x<-253&&x>-458&&Math.abs(z-650.5)<17){
  const [a,b]=local(x,z),r=Math.abs(a-river(b)),dry=sample(x,z,relief);
  const open=smooth(-29,-19,b)*(1-smooth(157,176,b));
  if(r<9.2&&open>0){
   const profile=sea-1.9+4.92*smooth(5.22,9.2,r);
   return dry+Math.min(0,profile-dry)*open*(1-smooth(8.35,9.2,r))
  }
 }
 if(x<=289||z<276||z>966)return sample(x,z,relief);
 const a=z-600,r=Math.abs(a),S=Math.sin,C=Math.cos,u=(x-289)/(77+spur),f=x+31*S(.018*z);
 const coast=292+14*S(.017*x)+8*S(f*.041+a*.027)+4*C(x*.092)+19*S(u*3.4);
 const shoulder=smooth(141,208,r),cap=smooth(1560,1684,x);
 const ridge=1-Math.abs(.52*S(.029*f+a*.019)+.28*C(x*.051-a*.045)+.14*S(.121*x+.06*z)+.06*C(.23*a+.19*x));
 const ramp=smooth(0,.32,u),snow=pisteY(x),rough=(12+123*ridge+37*S(x*.013+z*.011))*ramp;
 const face=snow+rough*Math.max(shoulder,cap)+4.8*S(a*.073+f*.009)*smooth(130,161,r);
 const back=1-smooth(1558,1840+31*C(a*.024)+29*S(.04*a),x);
 const shelf=1-smooth(194,coast,r);
 const basin=-25+(face+25)*shelf*back;
 const lip=sample(289,z,relief);
 return basin+(lip-(-25+(pisteY(289)+25)*shelf))*(1-smooth(289,352,x))
}
function sample(x,z,field){
 if(!field)return 0;let u=450+(z-43)/1.5,t=368-x/1.5;
 if(u<0||t<0||u>=1067||t>=747)return sea-13;
 let i=~~u,j=~~t,k=j*1068+i,a=u-i,b=t-j,d=field;
 return ((1-b)*(d[k]*(1-a)+d[k+1]*a)+b*(d[k+1068]*(1-a)+d[k+1069]*a))*.01
}
export function ground(x,z){
 const hall=hallFloor(x,z);if(hall!=null)return hall;
 if(piers(x,z))return (sea+.62)+(soil(x,-440)-sea-.62)*(1-smooth(440,449,-z));
 if(Math.abs(x)<5.69&&z>38&&z<52.9)return .034;
 if(Math.abs(x-17.8)<1.64&&z>74&&z<86.5)return sea+.55;
 if(here8({x,z}))return level(...ab8(x,z),soil(x,z));
 if(near(x,z))return floor(...local(x,z),soil(x,z));
 return soil(x,z)
}
export const sites=[...rooms.map(([x,z,n],i)=>[n,x,z,0,i+1]),...berths.map(([x,z,i,n])=>[n,x,z,i]),
 ...portals.map(([x,z],i)=>['Drifters · '+['Cloister Pier','South Beach','Teal Cove','Orrery','Frost Coast','Sakura Shore','Volley Beach','West Marina','Heart Lagoon','Azure Point'][i],x,z,1]),['Great Auditorium',-20,6,3],['Bell Gate',0,-59,0],['Harbor Hill',0,-338,4],['Volleyball',68,-417,2],['West Marina',357,-16,4],['Academy',-206,-193,3],['Sports Park',257,-143,2],['Archery Range',218,-170,2],['Arcade',-304,-15,3],['Fairground',-342,151,2],['Cinder Hill',...site(244,293),6],['Ice Spires',380,636,5],['Mount Sakura',...toWorld(39,-101),6],['Heart Lagoon',-420,-253,1],['Crystal Range',...site(292,310),5],
 ...isles.map(([x,h,z,r,n])=>[n,x,z,1,0,h])];
function loop(points){
 const curve=new T.CatmullRomCurve3(points.map(([u,t,y=sea])=>{let [x,z]=site(u,t);return v(x,y,z)}),true);
 curve.arcLengthDivisions=1536;let len=curve.getLength();return {len,at:d=>curve.getPointAt(((d%len)+len)%len/len)}
}
export const cruise=loop([[-53,-485],[-195,-493],[-402,-415],[-545,-273],[-594,-72],[-605,277],[-535,681],[-385,870],[-105,991],[315,1020],[509,963],[576,793],[597,375],[598,55],[545,-241],[332,-424],[131,-493],[-27,-485]].map(([x,z])=>chart(x,z)));
export const rails=[loop([[212,164,37],[228,123,46],[270,86,60],[299,130,40],[292,165,35],[283,198,34],[310,252,51],[260,234,40],[218,247,43],[203,208,38]]),loop([[268,118,79],[299,69,215],[354,56,241],[447,109,235],[474,174,77],[428,245,69],[356,262,68],[311,221,61],[297,172,63]])];
export const rail=rails[0];
export const angle=(path,t)=>{let a=path.at(t-1),b=path.at(t+1);return Math.atan2(b.x-a.x,b.z-a.z)};
export const wave=(x,z,t)=>Math.sin(x*.45+z*.29+t*1.57)*.073+Math.sin(z*.81-x*.24+t*1.11)*.041+Math.sin(x*1.41+z*.65-t*2.1)*.016;
