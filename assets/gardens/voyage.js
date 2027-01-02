import {depth} from '../voyage/water.js';
import {pi,sea,ports,portEdge,portY,lines,ease,delta,clamp,mix} from './plan.js'
import {entry,beam,shipPoint,floorAt,pools,advance,shipAction,location,lower,upper} from './deck.js'
const {sin,cos,abs,min,max,atan2,hypot,sqrt}=Math;
const cap=(x,r)=>Math.max(-r,Math.min(x,r));
export function board(w,to){
 const origin=ports[w.harbor],line=lines[''+w.harbor+to];
 const player={x:entry,z:0,level:0,stair:false};
 return {line,to,origin,player,x:w.x,z:w.z,face:w.face,az:w.az,travel:0,yaw:0,t:0,
  at:{...origin,angle:0},start:1.9+(portEdge(origin)-origin.x-entry)/1.91,phase:0}
}
export function deckKey(a,w,key,suit,say){
 if(a.wait||!a.free||a.departed)return;
 const p=a.player;
 if(a.charge!=null){
   if(key==='Q'){a.charge=null;w.disk=null;return}
   if(key==='E'&&(!w.disk||a.t-w.disk.t>1.35)){
    const r=Math.sin((a.t-a.charge)*2.48),score=Math.abs(r)<.14?10:Math.abs(r)<.43?5:0;
    a.score+=score;a.shots++;w.disk={t:a.t,start:p.z,end:-88+r*9,x:p.x};
    if(a.shots>=5){say('Final score   '+a.score+' / 50',3.4);a.charge=null}
   }return
 }
 if(a.activity){
  if(key==='Q'&&a.activity.kind==='swim')a.style=!a.style;
  if(key==='E'&&!a.leave&&a.age>1.32){
   if(a.activity.kind==='swim'){
     if(!a.bank)return;
     a.originSeat=a.bank;w.diveDepth=w.diveSpeed=0;
    }
    a.leave={x:p.x,z:p.z,t:a.t};
  }
  return
 }
 if(key==='Q'){
  if(a.moored){a.departed=a.t;a.byGate=hypot(p.x-entry,p.z)<1.51&&!p.stair&&!p.level}
  else a.quick=!a.quick;
  return
 }
 if(key!=='E')return;
 if(a.moored&&hypot(p.x-entry,p.z)<1.51&&!p.stair&&!p.level){a.departed=a.t;a.byGate=true;return}
 const o=shipAction(p);if(!o)return;
 if(o.kind==='court'){a.round=a.round||0;a.charge=a.t;a.score=0;a.shots=0;return}
 a.originSeat={x:p.x,z:p.z};a.activity=o;a.age=0;
 if(o.kind==='swim'){
  a.alternate=0;a.style=false;a.wait=true;suit(true).then(()=>a.wait=false).catch(()=>{a.activity=null;a.wait=false;say('Swimwear unavailable')})
 }
}
function footbridge(a,w,c,dt,p,u,reverse){
 const {turn,set,walk}=c;
 const G=portEdge(p),d=p.x+entry,from=reverse?G+3:a.x;
 const t=ease(u*3.9),r=clamp((u-.25)/.75),q=.45*ease(r)+.55*r;
 let x=mix(mix(from,G,t),d,q),z=mix(reverse?p.z:a.z,p.z,t);
 let h=clamp((G-x)/(G-p.x-beam)),dy=lower+sea-portY;
 let step=h*23;
 const y=portY+dy*(Math.floor(step)+ease((step%1)*2+.18))/23;
 if(h>0&&h<1)c.pose('stairs',{alpine:true,tread:{step:reverse?23-step:step,n:23,rise:dy/23*(reverse?-1:1),run:(G-p.x-beam)/23},seated:0,lean:0,seconds:a.t});
 else walk(1.94);
 set(x,y,z);let angle=reverse?pi/2:u>.245?-pi/2:atan2(G-a.x,p.z-a.z);
 turn(angle,reverse?-1.64:pi/2+.41);
 w.followPitch=8;w.travelDistance=3.46
}
export function voyage(a,w,c,dt){
 let {prompt,set,turn,pose,walk,input,suit,finish,shade,held}=c;
 const t=a.t+=dt,p=a.player;
 w.ship=a.at;w.gangway=0;w.deckLabel='Gangway';w.eyeLift=0;
 if(t<a.start){footbridge(a,w,c,dt,a.origin,t/a.start,false);return}
 if(a.departed){
  const l=t-a.departed;
  if(!a.byGate){
   shade.style.opacity=String(ease(l/.46)-ease((l-.53)/.49));
   if(l<.47)return;
   p.x=entry;p.z=0;p.level=0;p.stair=false
  }
  const q=(l-(a.byGate?0:.94)-.69)/a.start;
  if(q>=0){
   footbridge(a,w,c,dt,ports[a.to],1-clamp(q),true);
   if(q>=1)finish({x:portEdge(ports[a.to])+3,z:ports[a.to].z,az:-pi/2});
   return
  }
  turn(pi/2,-pi/2);set(...shipPoint(a.at,entry,lower,0));pose('stand');prompt();return
 }
 const old=a.at.angle;
 if(t>=a.start+1.62&&!a.arrival){
   const d=a.travel,total=a.line.length;
   let r=a.line.at(max(0,d-5)/total),s=a.line.at(min(total,d+5)/total);
   const bend=abs(delta(s.angle,r.angle))/10;
   const want=min(a.quick?24:13.2,.386/(bend+.0001),sqrt(2*1.87*max(0,total-d)));
   a.speed=(a.speed||0)+cap(want-(a.speed||0),dt*1.86);
   a.travel=min(total,d+a.speed*dt);
   if(a.travel>=total-.015){a.travel=total;a.arrival=t;w.harbor=a.to}
   a.at=a.line.at(a.travel/total);
 }
 a.free=true;w.ship=a.at;w.gangway=ease((t-a.start)/1.36)-(a.arrival?ease((t-a.arrival)/1.59):0);
 const rotation=delta(a.at.angle,old);w.az+=rotation;w.face+=rotation;
 a.moored=!!a.arrival&&t>a.arrival+1.64;
 const az=w.az-a.at.angle,[x,z]=input(),scale=1/max(1,hypot(x,z));
 let vx=(x*cos(az)+z*sin(az))*scale,vz=(z*cos(az)-x*sin(az))*scale;
 let h=floorAt(p),o=a.activity,direction;
 w.travelDistance=3.23;w.followPitch=4;w.deckLabel=location(p);
 w.roofed=!p.level&&!p.stair&&((abs(p.x)<6.4&&p.z< -6&&p.z> -27)||(p.z>8&&p.z<27)||abs(p.x)<3.4&&p.z> -2);
 if(w.disk){w.disk.z=mix(w.disk.start,w.disk.end,1-(1-clamp((t-w.disk.t)/1.24))**2);if(t-w.disk.t>2)w.disk=null}
 if(a.charge!=null){
  turn(a.at.angle+pi);const f=.5+.5*Math.sin((a.t-a.charge)*2.48);
  pose(w.disk&&t-w.disk.t<.4?'attack':'stand',{seconds:w.disk?t-w.disk.t:0});
  prompt('Shoot','Finish','Aim for 50%   ·   '+Math.round(f*100)+'%   ·   '+a.shots+'/5    '+a.score+' pts');
 }else if(o?.kind==='dance'){
  const weight=ease((a.age+=dt)/.62)*(1-ease((a.leave?t-a.leave.t:0)/.56));
  pose('dance',{weight});prompt('Stop dancing');if(a.leave&&weight<=0){a.activity=null;a.leave=null}
 }else if(o){
  if(a.wait){prompt();pose('stand')}
  else{
   a.age+=dt;const l=a.leave?t-a.leave.t:0;
   const swim=o.kind==='swim',entry=ease(a.age/1.31);
   let q=entry-ease(l/1.38),u=a.originSeat;
   let tx=o.x,tz=o.z;
   if(swim){
    const b=pools[p.level];
    if(!a.leave&&entry===1){
     w.onWater=true;depth(w,c,dt,b.depth-.15);
     p.x=cap(p.x+vx*dt*2.51,b.hw-1.06);
     p.z=b.z+cap(p.z+vz*dt*2.51-b.z,b.hd-1.08);
     if(x||z)direction=atan2(vx,vz);
     const ex=b.hw-abs(p.x),ez=b.hd-abs(p.z-b.z);
     a.bank=w.diveDepth>.15||min(ex,ez)>1.49?null:ex<ez?{x:Math.sign(p.x)*(b.hw+.63),z:p.z}:{x:p.x,z:b.z+Math.sign(p.z-b.z)*(b.hd+.63)}
    }else if(a.leave){
     q=1-ease(l/2.53);p.x=mix(u.x,a.leave.x,q);p.z=mix(u.z,a.leave.z,q);
     direction=atan2(u.x-a.leave.x,u.z-a.leave.z)
    }else{p.x=mix(u.x,tx,q);p.z=mix(u.z,tz,q);direction=o.angle}
    h+=q*(-.32+.026*sin(t*2.85))-(w.diveDepth||0);
    w.eyeLift=-q*.52;w.followPitch=7;
    a.alternate=(a.alternate||0)+(Number(!!a.style)-(a.alternate||0))*(1-Math.exp(-dt*3.4));
    if(a.leave){const phase=clamp(l/2.53);pose('clamber',{phase,pitch:1.32*(1-ease(phase/.48)),sag:.067+1.01*ease((phase-.25)/.7)})}else pose('swim',{pitch:1.32*q,blend:q,weight:q,sag:.067,alternate:a.alternate});
    let [i,y,j]=shipPoint(a.at,p.x,b.h-.092,p.z);w.wake=w.diveDepth>.18?null:{x:i,y,z:j}
   }else{
    let walkTo=ease(a.age/.73)-ease((l-.63)/.72),weight=ease((a.age-.53)/.77)*(1-ease(l/.65));
    p.x=mix(u.x,o.x,walkTo);p.z=mix(u.z,o.z,walkTo);direction=o.angle;
    w.eyeLift=-.43*weight;w.travelDistance=2.33;
    if(weight<.01)walk(1.12);else pose(o.kind,{sit:weight,weight,blend:weight,sag:o.kind==='meal'?.564:.531})
   }
   if(a.leave&&q<=0){
    a.activity=null;a.leave=null;delete w.wake;
    if(swim){a.bank=null;w.onWater=false;a.wait=true;suit(false).catch(()=>c.say('Open Wardrobe to restore your outfit')).finally(()=>a.wait=false)}
   }
   prompt(a.leave||a.age<1.32?null:swim?a.bank?'Climb out':null:'Stand up',null)
  }
 }else{
  const speed=p.stair?1.55:held.has('ShiftLeft')||held.has('ShiftRight')?4.87:2.76;
  const bx=p.x,bz=p.z;
  advance(p,vx*dt*speed,vz*dt*speed);
  const length=hypot(p.x-bx,p.z-bz);
  if(length>.0001){direction=atan2(p.x-bx,p.z-bz);walk(length/dt)}
  else pose('stand');
  h=floorAt(p);
  if(p.stair){
   const step=26*clamp((p.z+1.45)/8.64),back=vz<0;
   pose('stairs',{alpine:true,tread:{step:back?26-step:step,n:26,rise:4.32/26*(back?-1:1),run:8.64/26},seated:0,lean:0})
  }
  let target=shipAction(p);
  const byGate=hypot(p.x-entry,p.z)<1.51&&!p.stair&&!p.level;
  prompt(a.moored&&byGate?'Go ashore':target?.title,a.moored?'Disembark':a.quick?'Cruise speed':'Speed up',a.moored?ports[a.to].name+' Pier':'WASD · Explore   /   '+ports[a.to].name)
 }
 if(direction!=null)turn(a.at.angle+direction);
 else turn(w.face);
 set(...shipPoint(a.at,p.x,h,p.z));
}
