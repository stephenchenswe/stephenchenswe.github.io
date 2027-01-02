import {spur,base as H,peak,top,transferHeight,cap,ease,TAU,world,local,rotation,horse,wheel,cabin,boards,runs,chutes,pools,river,flumeAt} from './plan.js';
const {PI,sin,cos,atan2,hypot,min,max,abs}=Math;
export const mix=(a,b,q)=>a+(b-a)*q,lerp=(a,b,q)=>a.map((n,i)=>mix(n,b[i],q));
export function put(w,[a,y,b]){[w.x,w.z]=world(a,b);w.y=y}
const bearing=(p,q)=>atan2(p[2]-q[2],q[0]-p[0]);
export function turn(w,target,dt){
 let x=target-w.face;
 w.face+=atan2(sin(x),cos(x))*(1-Math.exp(-dt*10));w.course=w.face
}
export function goto(w,p,q,t,d,dt,face=bearing(p,q)){
 let f=cap(t/d),u=ease(f),speed=6*f*(1-f)*hypot(p[0]-q[0],p[2]-q[2])/d;
 put(w,lerp(p,q,u));turn(w,face,dt);w.stride=cap(speed/1.85);w.speed=speed;
 w.phase+=dt*speed*4.65;w.walking8=true;w.seat=0;w.seated=0
}
const travelTime=(from,to)=>max(.58,hypot(to[0]-from[0],to[2]-from[2])*.56);
export function board(w){
 const big=w.ride==='wheel',omega=big?.087:.37,n=big?24:10,step=TAU/n;
 const [x,,z]=w.rideFrom,target=big?0:atan2(x+108,z-110),a=rotation(w,w.ride);
 let shift=((target-a)%step+step)%step;if(shift<.036)shift+=step;
 const wait=shift/omega+.36,enter=big?[-160,H+.065,96.37]:[-108+7.75*sin(target),H,110+7.75*cos(target)];
 const approach=travelTime(w.rideFrom,enter),ready=max(wait+.42,approach);
 w.boarding={angle:a,origin:a,target,shift,wait,approach,enter,ready,omega,n,doors:0,standing:0};
 w.index8=((Math.round((target-a-shift)/step)%n)+n)%n;w.lap=big?73.4:18.2;
 w.total8=ready+4+w.lap+3.88
}
// Integrating the speed ramp avoids snapping to the nearest moving gondola.
function lap(t,length){
 const a=1.16;t=cap(t,0,length);
 return (t<a?t*t/(2*a):t>length-a?length-a-(length-t)**2/(2*a):t-a/2)/(length-a)
}
export function fair(w,dt,finish){
 const b=w.boarding,t=w.rideTime,k=w.ride,big=k==='wheel',start=b.ready+4,end=start+w.lap;
 const braking=cap(t/b.wait),phase=lap(t-start,w.lap);
 b.angle=b.origin+b.shift*braking*(2-braking)+phase*TAU;
 b.doors=ease((t-b.wait+.14)/.52)*(1-ease((t-start+.82)/.73))+ease((t-end)/.67)*(1-ease((t-end-3.11)/.71));
 const q=b.target+phase*TAU,p=(big?wheel:horse)(q),x=t-b.ready,out=t-end;
 const stand=!!w.standing&&out<0;
 b.standing=cap(b.standing+(stand?1:-1)*dt*1.27);
 if(x<0){goto(w,w.rideFrom,b.enter,t,b.approach,dt,big?PI/2:b.target-PI/2);return}
 if(big){
  const offset=[-160,H+.065,94.27];
  if(x<1.6){goto(w,b.enter,offset,x,1.6,dt,PI/2);return}
  if(out>1.54){
   goto(w,offset,b.enter,out-1.54,1.51,dt,-PI/2)
  }else{
   let f=ease((x-2.15)/.92)*(1-ease((out-.32)/1.07))*(1-ease(b.standing));
   put(w,[p[0],p[1],94.27-.39*f]);turn(w,-PI/2,dt);
   w.seated=f;w.seat=mix(1.083,.673,f);
   w.eye8=mix(1.62,1.217,f);
   w.inCabin=true
  }
 }else{
  let u=out>=0?3.08-out:x;
  let edge=[-108+6.59*sin(q),H+.337,110+6.59*cos(q)];
  if(u<1.04)goto(w,b.enter,edge,u,1.04,dt,q+(out>=0?1:-1)*PI/2);
  else{
   let f=ease((u-1.15)/1.38);
   put(w,lerp(edge,p,f));turn(w,q,dt);
   w.seated=f;w.seat=mix(1.083,.556,f)+.29*sin(PI*f);w.mount=sin(PI*f);
   w.face=q+atan2(sin(w.face-q),cos(w.face-q))*(1-f)
  }
 }
 if(t>=w.total8){
  w[k+'Base']=b.angle-b.omega*w.time;put(w,b.enter);finish(w)
 }
}
export const transitTime=80;
export function carriage(w){
 const secs=w.ride==='up'?w.rideTime:transitTime-w.rideTime,t=secs<17?secs:secs<76.2?17+(secs-17)*16.2/59.2:secs-43;
 const lift=ease((t-2.8)/9.2),u=1-cap((t-17)/16.2);
 return {p:cabin(u),u,t,lift:mix(H,transferHeight,lift),
  front:1-ease((t-2)/.75),back:ease((t-12)/.76)*(1-ease((t-14)/.88)),
  door:ease((t-12.5)/.82)*(1-ease((t-16.12)/.78))+ease((t-33.2)/.83)}
}
export function gondola(w,dt,finish){
 const up=w.ride==='up',f=up?PI/2:-PI/2,{p,t,lift}=carriage(w);
 const bottom=up?w.rideFrom:[90,H,37],summit=up?[38,peak,-68-spur]:w.rideFrom;
 if(t<2)goto(w,bottom,[90,H,34],t,2,dt,f);
 else if(t<12.8){put(w,[90,lift,34]);turn(w,f,dt);w.inCabin=true}
 else if(t<16.07)goto(w,[90,transferHeight,34],cabin(1),t-12.8,3.27,dt,f);
 else if(t<34.15){put(w,p);turn(w,f,dt);w.inCabin=true}
 else goto(w,cabin(0),summit,t-34.15,2.85,dt,f);
 if(w.rideTime>=transitTime){put(w,up?summit:bottom);finish(w)}
}
export function hotel(w,dt,finish){
 const down=w.penthouse,t=down?w.rideTime:10-w.rideTime;
 const f=ease(w.rideTime/1.85);
 if(w.rideTime<1.85)w.az=w.rideYaw+atan2(sin(-PI/2-w.rideYaw),cos(-PI/2-w.rideYaw))*f;
 w.pitch=.11;
 const A=down?w.rideFrom:[0,top,-90-spur],B=down?[0,peak,-87-spur]:w.rideFrom;
 if(t<2.6)goto(w,A,[0,top,-96.45-spur],t,2.6,dt,down?PI/2:-PI/2);
 else if(t<6.8){put(w,[0,top-20*ease((t-2.6)/4.2),-96.45-spur]);w.inCabin=true}
 else goto(w,[0,peak,-96.45-spur],B,t-6.8,3.2,dt,down?-PI/2:PI/2);
 if(w.rideTime>=10){put(w,down?B:A);w.penthouse=!down;finish(w)}
}
export function seating(w,dt,finish){
 const k=w.ride,l=k==='lounge',bath=k==='spa',a=l?-244:k==='dine'?244:k==='eat'?-10:12,
 b=k==='eat'?-90-spur:bath?-72.13-spur:l?.555:1.28,y=w.rideFrom[1],p=[a,y,b],sign=w.rideFrom[0]>a?1:-1;
 const t=w.exit8!=null?4.36-(w.rideTime-w.exit8):w.rideTime;
 const A=bath?[a,y,-69.67-spur]:[a+sign*(l?1.56:.71),y,b+(l?1.3:.67)],B=bath?[a,y,-70.86-spur]:[A[0],y,b-(l?.48:.39)],C=bath?p:[a,y,B[2]];
 if(t<1.34)goto(w,w.rideFrom,A,t,1.34,dt);
 else if(t<2.31)goto(w,A,B,t-1.34,.97,dt);
 else if(t<3.22)goto(w,B,C,t-2.31,.91,dt);
 else{
  const f=ease((t-3.29)/1.03);
  w.seated=f;turn(w,bath?-PI/2:PI/2,dt);
  w.lie=cap((w.lie||0)+(w.recline?1:-1)*dt*.8);
  let r=ease(w.lie)*f;
  put(w,lerp(C,p,f));w.seat=mix(1.083,bath?.012:l?.698-.064*r:k==='eat'?.682:.707,f);
  if(l){w.tilt=-1.12*r;put(w,[a,y,b-.48*(1-f)+r*1.032])}
 }
 if(t<=0&&w.exit8!=null){put(w,w.rideFrom);finish(w);if(bath)w.leaveWater=2}
}
export function setupStairs(w,id,lane=0){
 const d=id===17?boards[lane]:null,r=id===15?0:id===33?1:id===34?2:3;
 let [x,z,n,run,axis]=d?[d.x,d.z,d.n,d.run,0]:runs[r];
 let y=H+n*(d?d.rise:.2),end=d?[d.end-.41,y,z]:r===3?[147+7*lane,y,23]:[x,y,z-n*run-.29];
 let start=[x,H,z],last=[x+(!axis?n*run:0),y,z-(axis?n*run:0)];
 const from=w.rideFrom,entry=d?[18,H,z]:start;
 const one=travelTime(from,entry),two=d?travelTime(entry,start):0,climb=.302*n,finish=travelTime(last,end);
 w.climb={d,id,lane,start,entry,last,end,n,run,rise:d?d.rise:.2,one,two,climb,finish,axis};
 w.total8=one+two+climb+finish
}
export function stairs(w,dt,finish){
 const {d,id,lane,entry,start,last,end,one,two,n,rise,run,climb,axis}=w.climb,t=w.rideTime,q=cap((t-one-two)/climb),face=axis?PI/2:0;
 if(t<one)goto(w,w.rideFrom,entry,t,one,dt);
 else if(t<one+two)goto(w,entry,start,t-one,two,dt);
 else if(q<1){
  put(w,lerp(start,last,q));turn(w,face,dt);
  w.tread={step:n*q,rise,run,n};w.seat=1.083-.206*ease(n*q)*ease(n-n*q);w.stride=1;w.speed=run/.302;w.phase=n*q*PI;
 }else {w.seat=0;goto(w,last,end,t-one-two-climb,w.climb.finish,dt,face)}
 if(t>=w.total8){
  put(w,end);finish(w);w.face=w.course=d?0:axis?PI/2:-PI/2;
  w.az=w.face+PI;w.pitch=.21;w.boardIndex=d?lane:-1;w.flume=id===35?lane+3:id===33?1:id===34?2:0;
 }
}
export const styles=['Swan dive','Forward pike','Tuck & extend','Twisting layout'];
export function dive(w,dt,finish){
 let d=boards[w.boardIndex],t=w.rideTime,run=1.69,T=1.91+.136*d.h,flight=cap((t-run)/T),entry=cap((t-run-T)/1.54),s=flight;
 const water=H+.125,h=d.h+1.083,reach=d.spring?4.85:4.32+.16*d.h;
 const P=w.rideFrom,prep=ease(t/run),bend=sin(PI*cap((t-.45)/1.21));
 const dip=(d.spring?.26:.18)*bend*bend,peak=d.spring?1.28:.93;
 let x=mix(P[0],d.end-.14,prep)+reach*s+entry*1.49,y=water+h*(1-s*s)+4*peak*s*(1-s)-dip;
 const tilt=w.diveStyle===0?PI:3*PI,spinning=w.diveStyle===3;
 w.flight={style:w.diveStyle,prep,bend,s,entry};w.aim8=mix(.95,.12,ease(s*3))+.074*ease(entry);
 w.face=w.course=0;w.seat=mix(1.083,.006,ease(s*3));
 w.tilt=tilt*ease((s-.035)/.87)-(PI/2+.18)*ease(entry);
 w.spin=spinning?TAU*ease((s-.13)/.66):0;
 if(entry>0&&!w.struck){w.struck=true;w.impact=w.time;w.surface=water}
 y-=1.82*sin(PI*entry)+.173*ease(entry);
 put(w,[x,y-w.seat,d.z]);
 if(entry===1)finish(w,1)
}
export function floatRide(w,dt,finish){
 const slide=w.ride==='slide',fn=slide?s=>flumeAt(w,s):river,t=w.rideTime,span=slide?(w.flume?(w.flume>2?4.6:12):18):51;
 const launch=2.18,u=cap((t-launch)/span),a=fn(u),prev=fn(cap(u-.004)),next=fn(cap(u+.004));
 const yaw=bearing(prev,next),d=bearing(a,next)-bearing(prev,a);
 const approach=ease(t/launch),leave=ease((t-launch-span)/1.38);
 w.seated=ease((t-.54)/1.46)*(1-leave);
 w.ring8=ease((t-.12)/.52)*(1-ease((t-launch-span-.16)/.77));
 w.seat=mix(1.083,.368,ease((t-.54)/1.46))*(1-leave)+.006*leave;
 w.lean=0;
 if(u>.004&&u<.996)w.lean=cap(atan2(sin(d),cos(d))*3,-.52,.52);
 w.bank=w.lean*.12;
 if(slide&&t>=launch){w.face+=atan2(sin(yaw-w.face),cos(yaw-w.face));w.course=w.face}
 else turn(w,yaw+(slide?0:.17*sin(t*.74)),dt);
 if(slide){
  let extra=w.flume?chutes[w.flume-1].end+1:1;
  w.tilt=1.39*leave;
  put(w,lerp(w.rideFrom,[a[0]+1.67*leave*cos(yaw),mix(a[1],H-.048,leave),a[2]-1.67*leave*sin(yaw)],approach));
  if(leave===1)finish(w,extra)
 }else{
  if(w.exit8!=null){
   const q=ease((t-w.exit8)/1.61);w.seated=1-q;w.ring8=1-q;
   w.seat=mix(.368,1.083,q);put(w,lerp(w.driftExit,w.driftBank,q));
   if(q>=1)finish(w,0)
  }else{
   put(w,lerp(w.rideFrom,a,approach));if(u===1)beginExit(w)
  }
 }
}
export function beginExit(w){
 if(w.exit8!=null)return;
 if(w.ride==='drift'){
  if(w.rideTime<2.18)return;
  let [a,b]=local(w.x,w.z),theta=atan2((a-72)/63,(b-87)/45);
  w.driftExit=[a,w.y,b];w.driftBank=[a+sin(theta)*3.85,H,b+cos(theta)*3.85]
 }
 if(['eat','dine','lounge','spa'].includes(w.ride)&&w.rideTime<4.36)return;
 w.exit8=w.rideTime
}
