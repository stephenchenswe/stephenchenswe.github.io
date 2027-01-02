import {margin} from '../../voyage/layout.js';
import {top,base,world,local,ski,trick,cap,ease,TAU,here8,walkable,height,route,pools,boards,flumeAt,river,chutes,inside} from './plan.js';
import {board,fair,gondola,hotel,carriage,stairs,dive,floatRide,seating,put,goto,mix,turn,transitTime} from './transit.js';
export {carriage};
import {startBath,animateBath} from '../sakura/bathing.js';
import {peak} from './plan.js';
import {ground,soil} from '../land.js';
const {hypot,sin,cos,PI,atan2,abs,min,max,exp}=Math;
const angle=(p,q)=>atan2(p[2]-q[2],q[0]-p[0]);

function head(w,face){
 if(w.lastBearing!=null)w.az+=atan2(sin(face-w.lastBearing),cos(face-w.lastBearing));
 else w.az=face+PI;
 w.face=w.course=w.lastBearing=face
}
export const duration={ski:121,up:transitTime,down:transitTime,elevator:10,enterPool:2.24,exitPool:2.46};
export function startRide(w,k){
 const [a,b]=local(w.x,w.z);
 Object.assign(w,{ride:k,rideTime:0,lastBearing:null,rideFrom:[a,w.y,b],stride:0,speed:0,depth:0,bank:0,jump:0,vy:0,first:false,emote:-1,spin:0,lean:0,tilt:0,seat:0,
  total8:duration[k],boarding:null,standing:false,exit8:null,seated:0,lie:0,ring8:0,flight:null,struck:false,autoOff:false,climb:null,walk8:false,rideYaw:w.az,startFace:w.face});
 if(k==='wheel'||k==='horse')board(w);
 if(k==='dive')w.total8=5.14+.136*boards[w.boardIndex].h;
 if(k==='slide')w.total8=3.56+(w.flume?w.flume>2?4.6:12:18);
 if(k==='drift')w.total8=54.8;
 if(k==='ski'){w.pitch=.295;w.dist=6.35}
 if(k==='dive'){w.pitch=.1;w.dist=5.7}
 if(k==='up'||k==='down')w.dist=5.14;
 if(k==='maze')w.guide8=route(a,b);
 if(k==='ski')w.gear=false;
 if(k==='spa')startBath(w,true,peak);
}
export function resetRide(w){
 Object.assign(w,{ride:null,rideTime:0,spin:0,tilt:0,seat:0,bank:0,lean:0,air:0,speed:0,stride:0,first:false,vy:0,jump:0,auto8:false,guide8:null,lastBearing:null,climb:null,boarding:null,total8:0,exit8:null,flight:null,tread:null,eye8:null,aim8:null,inCabin:false,walking8:false,ring8:0,seated:0,mount:0});
 w.course=w.face
}
function swimming(w,i){
 const [a,b]=local(w.x,w.z);resetRide(w);
 if(!i){w.leaveWater=16;return}
 const [x,z,rx,rz,h]=pools[i-1];w.pool8=i;w.style=1;w.soaking=true;w.surface=h+.125;
 put(w,[cap(a,x-rx+1,x+rx-1),w.surface-.173,cap(b,z-rz+1,z+rz-1)]);
 w.phase=0;w.stride=0;w.dist=3.22;w.pitch=.24
}
export function pool(w,i){
 startRide(w,'enterPool');w.basin8=i;
 const [x,z,rx,rz,h]=pools[i-1];w.surface=h+.125;w.soaking=true;
 const [a,b]=local(w.x,w.z),across=abs(a-x)-rx>abs(b-z)-rz,sgn=Math.sign(across?a-x:b-z)||1;
 const point=t=>across?[x+sgn*(rx+t),cap(b,z-rz+1,z+rz-1)]:[cap(a,x-rx+1,x+rx-1),z+sgn*(rz+t)];
 const [u,v]=point(.72),[p,q]=point(-1.52);
 w.poolEdge=[u,h,v];w.poolTarget=[p,w.surface-.173,q]
}
export function exitPool(w){
 let i=w.pool8,[x,z,rx,rz,h]=pools[i-1],[a,b]=local(w.x,w.z);
 w.pool8=0;startRide(w,'exitPool');w.basin8=i;
 const edges=[[x,h,z+rz+.72],[x,h,z-rz-.72],[x+rx+.72,h,z],[x-rx-.72,h,z]];
 let candidates=edges.map(([u,y,v],j)=>[j<2?cap(a,x-rx+1.13,x+rx-1.13):u,y,j>=2?cap(b,z-rz+1.13,z+rz-1.13):v]);
 candidates=candidates.filter(([u,y,v],j)=>!(i===1&&j===3&&v>82&&v<108)&&walkable(w,u,v)&&abs(ground(...world(u,v))-y)<.23);
 const dist=([u,,v])=>hypot(a-u,b-v);
 w.poolEdge=candidates.sort((m,n)=>dist(m)-dist(n))[0]||edges[0];
 const [u,,v]=w.poolEdge;
 w.poolTarget=[cap(u,x-rx+.9,x+rx-.9),w.surface-.173,cap(v,z-rz+.9,z+rz-.9)];
 w.total8=1.67+dist(w.poolTarget)/4
}
function waterEdge(w,t,dt){
 const entering=w.ride==='enterPool',r=entering?t:w.total8-t;
 if(!entering&&r>1.67){
  let u=cap(t/(w.total8-1.67));put(w,w.rideFrom.map((x,i)=>mix(x,w.poolTarget[i],u)));
  turn(w,angle(w.rideFrom,w.poolTarget),dt);w.tilt=1.39;w.seat=.006;w.phase+=dt*3.6;w.paddling=true
 }else if(entering&&r<.64)goto(w,w.rideFrom,w.poolEdge,r,.64,dt);
 else {
  const u=ease(entering?(r-.64)/1.6:r/1.67);
  put(w,w.poolEdge.map((x,i)=>mix(x,w.poolTarget[i],u)));
  w.seat=mix(1.083,.006,u)+.133*sin(u*PI);w.tilt=1.39*u;
  w.enter8=u;turn(w,entering?PI/2:angle(w.poolTarget,w.poolEdge),dt)
 }
 if(t>=w.total8){
  if(entering){swimming(w,w.basin8);w.impact=w.time}
  else{put(w,w.poolEdge);resetRide(w);w.leaveWater=[0,14,2,3,32,31,36][w.basin8]}
 }
}
function ride(w,dt,input){
 const k=w.ride,t=w.rideTime+=dt,f=cap(t/(w.total8||1));
 Object.assign(w,{stride:0,speed:0,tread:null,eye8:null,aim8:null,inCabin:false,walking8:false,paddling:false,enter8:0});
 if(k==='archway'){goto(w,w.rideFrom,w.destination,t,w.total8,dt);if(t>=w.total8)resetRide(w);return}
 if(['horse','slide','drift','spa','lounge','eat','dine','stairs'].includes(k)){
  w.az-=(input.side||0)*dt*1.84;w.pitch=cap(w.pitch-(input.forward||0)*dt*1.12,-1.15,1.22)
 }
 if(k==='up'||k==='down')return gondola(w,dt,resetRide);
 if(k==='elevator')return hotel(w,dt,resetRide);
 if(k==='stairs')return stairs(w,dt,resetRide);
 if(k==='dive')return dive(w,dt,swimming);
 if(k==='drift'||k==='slide')return floatRide(w,dt,swimming);
 if(k==='wheel'||k==='horse')return fair(w,dt,resetRide);
 if(k==='spa'){if(animateBath(w)){resetRide(w);w.leaveWater=2}return}
 if(['eat','dine','lounge'].includes(k))return seating(w,dt,resetRide);
 if(k==='enterPool'||k==='exitPool')return waterEdge(w,t,dt);
 w.phase+=dt*6.6;
 if(k==='ski'){
  const fn=s=>{const p=ski(s);p[1]=soil(...world(p[0],p[2]))+trick(s).jump;return p};
  const p=fn(f),q=fn(cap(f+.004)),r=fn(cap(f-.004)),face=angle(r,q);
  const bend=f>.997?0:angle(p,q)-angle(r,p);w.lean=cap(atan2(sin(bend),cos(bend))*4,-.64,.64);
  if(t<.65){let a=ease(t/.65);p[0]=mix(w.rideFrom[0],p[0],a);p[2]=mix(w.rideFrom[2],p[2],a)}
  p[1]=soil(...world(p[0],p[2]))+trick(f).jump+.09;put(w,p);head(w,face);w.trick=trick(f);
  let {i,f:u,jump}=w.trick;w.air=jump;w.grade=atan2(soil(...world(r[0],r[2]))-soil(...world(q[0],q[2])),hypot(q[0]-r[0],q[2]-r[2]));
  w.spin=([2,4,6,7].includes(i)?TAU*ease(u):0);
  w.tilt=([4,7].includes(i)?-TAU*ease(u):0)+.144*sin(PI*u);
  w.seated=ease(t/.66)*ease((w.total8-t)/.81);
  w.seat=mix(1.083,.738-.117*abs(w.lean)-.14*sin(PI*u),w.seated);
  w.bank=w.lean*.56+([1,3,5].includes(i)?.65*sin(PI*u):0);
  if(f===1){resetRide(w);w.y=base;w.justLanded=w.time;w.pitch=.09}
  return
 }
 if(k==='maze'){
  let [a,b]=local(w.x,w.z);
  const point=w.guide8?.[0];if(!point){resetRide(w);return}
  const [x,z]=point,d=hypot(x-a,z-b),step=min(d,dt*4.1);
  if(d<.025){w.guide8.shift();return}
  head(w,atan2(b-z,x-a));w.pitch=.31;w.dist=1.68;w.stride=1;w.speed=4.1;
  put(w,[a+(x-a)*step/d,base,b+(z-b)*step/d]);return
 }

}
export function motion8(w,dt,input){
 if(w.ride){
   if(w.ride==='wheel'&&w.inCabin&&(input.side||input.forward))w.standing=true;
   ride(w,dt,input);
   if(w.inCabin&&margin[w.ride]){
    const key=w.ride,[x,z]=margin[key],step=w.cabinStep??={x:0,z:0};
    const t=(key==='up'||key==='down')?carriage(w).t:key==='elevator'&&!w.penthouse?10-w.rideTime:w.rideTime;
    const edge=key==='elevator'?min(t-2.6,6.8-t):key==='wheel'?min(t-w.boarding.ready-1.6,w.boarding.ready+4+w.lap-t):t<13?min(t-2,12.8-t):min(t-16.07,34.15-t);
    const gain=ease(edge/.82)*(key==='wheel'?ease(w.boarding.standing):1);
    const {side=0,forward=0}=input;
    const nx=side*cos(w.az)-forward*sin(w.az),nz=-forward*cos(w.az)-side*sin(w.az);
    const bx=step.x,bz=step.z;
    step.x=cap(bx+nx*dt*1.63,-x*gain,x*gain);step.z=cap(bz+nz*dt*1.63,-z*gain,z*gain);
    w.x+=step.x;w.z+=step.z;
    w.speed=hypot(step.x-bx,step.z-bz)/max(.001,dt);w.stride=cap(w.speed/1.53);w.walking8=w.speed>.04;
    if(w.walking8)turn(w,atan2(step.x-bx,step.z-bz),dt*2)
   }else w.cabinStep=null;
   return true
 }
 if(!here8(w)||w.mode!=='walk'||w.transfer||w.rest)return false;
 let [a,b]=local(w.x,w.z);
 // Offshore movement stays with the world swimmer until the ground is dry and traversable.
 if(!w.deep&&!w.penthouse&&!w.pool8&&!w.jump&&ground(w.x,w.z)<base-.12)return false;
 let {forward=0,side=0,run=false,slow=false,up=0}=input,n=hypot(forward,side),sw=!!w.pool8;
 let dx=-(forward*cos(w.az)+side*sin(w.az)),dz=forward*sin(w.az)-side*cos(w.az);
 w.running=run;w.slow=slow;w.door=false;w.rear=false;
 w.speed+=(min(n,1)*(sw?4.86:run?10.43:slow?1.76:5.2)-w.speed)*(1-exp(-dt*14));
 w.stride=cap(w.speed/2.6);w.phase+=dt*(sw?3.58:w.speed*2.3);w.travel+=dt*w.speed;
 if(n){
  if(w.emote>=0)w.emote=-1;
  w.course=atan2(-dz,dx);let d=w.course-w.face;w.face+=atan2(sin(d),cos(d))*(1-exp(-dt*14));
  const steps=Math.ceil(w.speed*dt/.12)||1,h=w.speed*dt/steps/n;
  for(let i=0;i<steps;i++){
   for(let [x,z]of [[dx*h,0],[0,dz*h]]){
    let u=a+x,l=b+z;
    if(!walkable(w,u,l)&&!(l>136&&l<151&&u> -300&&u<337&&!sw&&!w.deep))continue;
    if(!w.deep&&!w.penthouse&&!sw){
     const y=ground(...world(u,l)),dy=y-ground(...world(a,b));
     if(abs(dy)>.56||y<base-.11&&l<136)continue
    }
    a=u;b=l
   }
  }
 }
 [w.x,w.z]=world(a,b);w.slope=w.uphill=w.sidehill=0;
 w.y=w.deep?height(w.deep):w.penthouse?top:sw?w.surface-.173+.017*sin(w.phase):ground(w.x,w.z);
 if(!sw){w.vy-=dt*10.6;w.jump=max(0,w.jump+w.vy*dt);if(w.jump===0)w.vy=0;w.y+=w.jump}
 return true
}
export function pose8(w){
 const k=w.ride,swim=w.pool8||w.paddling,moving=(w.walking8||k==='maze')&&w.stride>.06;
 const activity=swim||moving?null:k==='spa'?'bath':(k==='eat'||k==='dine')&&w.seated>.999?'meal':k;
 return {campus:true,activity,bath:w.bathMotion,seconds:swim?w.time:activity==='bath'?w.bathMotion.clock:w.rideTime,style:swim?w.style:w.bathStyle||0,clip:moving?259:null,lean:w.lean,trick:w.trick,recline:ease(w.lie||0),
  seated:w.seated,tread:w.tread,flight:w.flight,mount:w.mount||0,entry:w.enter8,face:w.face,
  facing:w.face,heading:0,cycle:w.phase,length:.42,stride:w.stride,speed:w.speed,running:false,motion:swim?'swim':moving?null:k,water:!!swim}
}
