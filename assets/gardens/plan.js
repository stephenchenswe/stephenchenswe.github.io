// World coordinates in meters, matching the original cloister. North is -Z.
export const pi=Math.PI,J=132,A=-134,Z=-18,Y=0,X=J-27,B=Z-21,H=Y-.19,sea=-14.25;
export const quay=[-241,-27.5], portY=-12.9, aquarium=[-197,-44], row=[-31,74.8];
const {sin,cos,hypot,min,max,abs}=Math;
export const clamp=t=>max(0,min(t,1)),ease=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,t)=>a+(b-a)*t;
export const delta=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
import {T} from './craft.js';
function path(points){
 const c=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
 c.arcLengthDivisions=2600;
 const length=c.getLength();
 return {length,point:(u)=>{let p=c.getPointAt(clamp(u));return [p.x,p.z]}}
}
export const ports=[
 {name:'Campus',x:-225,z:146,shore:-64,y:-12.525},
 {name:'Sakura',x:-631,z:614,shore:-405,y:-10.59},
 {name:'Alpine',x:6,z:570,shore:166,y:-8.94}
];
export const lines={};
const via={
 '01':[[-259,340],[-410,318],[-564,338]],
 '02':[[-179,352],[-68,337]],
 '10':[[-575,963],[-393,1038],[-148,996],[-36,840],[-49,614],[-43,410],[-112,307],[-344,224],[-473,40],[-401,-180],[-267,-205]],
 '12':[[-548,944],[-359,1001],[-110,983],[-29,824],[-51,564],[-66,349],[-242,251],[-388,170],[-479,6],[-604,-64],[-737,28],[-727,165],[-548,268],[-221,309],[-71,343]],
 '20':[[-5,838],[-92,975],[-270,1032],[-482,993],[-649,911],[-734,695],[-749,391],[-599,187],[-445,6],[-345,-192],[-239,-183]],
 '21':[[2,882],[-98,1039],[-296,1092],[-507,1006],[-706,890],[-847,642],[-906,421],[-812,295],[-666,362]]
};
for(let [id,pts] of Object.entries(via)){
 const a=ports[id[0]],b=ports[id[1]];
 const line=path([[a.x,a.z],[a.x,a.z+72],[a.x,a.z+157],...pts,[b.x,b.z-(id[1]==2?166:146)],[b.x,b.z-72],[b.x,b.z]]);
 const at=t=>{
  const [x,z]=line.point(t),[x0,z0]=line.point(t-.00025),[x1,z1]=line.point(t+.00025);
  return {x,z,angle:t<=0||t>=1?0:Math.atan2(x1-x0,z1-z0)}
 };
 lines[id]={length:line.length,at}
}
export const portEdge=p=>p.x+42.94;
export function pierAt(x,z,r=0){
 return ports.find(p=>x>portEdge(p)-.02+r&&x<=p.shore+.17&&abs(z-p.z)<(x<portEdge(p)+7?3.08:2.15)-r)
}
export const pierY=(p,x)=>mix(portY,p.y,ease((x-portEdge(p)-7)/(p.shore-portEdge(p)-7)));
export const plank=(x,z,r=0)=>(abs(x-row[0])<.86-r&&z>=66&&z<72.5-r)||(abs(x+36.5)<.93-r&&z>=65&&z<74.69-r)||(abs(x-17.5)<.93-r&&z>133.3+r&&z<141);
export const plankY=(z,x=-31)=>x>0?-13.93+.134*(z-133.3):x< -34?-13.07-.089*(z-65):-13.52-.062*(z-66);
export function campus(x,z,h){
 const d=Math.max((abs(x)-68)/20,(-z-84)/18,(z-165)/19);
 return mix(h,-25+.27*sin(.41*x+.16*z),ease(d))
}

export const observatory=[82,1070],headland=(x,z)=>Math.hypot(x-82,z-1070)<77;
export function rockAt(x,z){
 const r=Math.hypot(x-82,z-1070),a=Math.atan2(z-1070,x-82);
 const shelf=26+3*Math.cos(a*5)+1.7*Math.sin(a*7);
 const ledge=53+6*Math.cos(3*a)+3*Math.cos(9*a);
 const foot=ease((r-shelf)/(ledge-shelf));
 return 4.4-17.1*foot-13*ease((r-ledge)/11)+(1-foot)*foot*(Math.sin(.41*x)+Math.sin(.6*z))*1.6;
}
