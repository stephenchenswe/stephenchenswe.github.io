import {moorings} from '../voyage/moorings.js';
import {swimHere} from '../voyage/water.js';
import {sea,pi,row,delta,ease,mix,clamp,pierAt,plank,ports} from './plan.js';
import {clear,land,floor,onBridge} from '../atelier/shore.js?v=777';
import {waterfront} from './chart.js';
import {piers} from '../isles/sakura/plan.js'
const {abs,hypot,sin,cos,atan2,max,min}=Math;
export function bed(x,z){return z>225?waterfront(x,z):land(x,z)}
const wet=(x,z,pad=.08)=>!pierAt(x,z)&&!plank(x,z)&&bed(x,z)<sea-pad;
export function shore(x,z,angle,reach=2.5,seaStart=false){
 let best=null,dist=Infinity;
 for(let i=0;i<20;i++){
  let angle2=angle+(i<2?i*pi:pi*(i-1)*.103*(i%2?1:-1)),u=sin(angle2),v=cos(angle2);
  for(let r=.32;r<reach;r+=.23){
   let a=x+u*r,b=z+v*r,h=floor(a,b);
   if(seaStart?wet(a,b,.42):h>=sea+.07&&h<sea+1.87&&!onBridge(a,b)&&clear(a,b,1,.135)){
     let score=r+.11*abs(delta(angle2,angle));if(score<dist){best={x:a,z:b,y:h,angle:angle2};dist=score}
     break
   }
  }
 }
 return best
}
export function beach(w){
 if(w.y>sea+1.83||w.y<sea-.19||onBridge(w.x,w.z))return;
 let dest=shore(w.x,w.z,w.face,2.3,true);
 if(dest)return {kind:'water',title:'Swim',dest}
}
function navigable(x,z,heading){
 if(abs(x)>2070||abs(z)>1390)return false;
 for(let u of [-2,-1,0,1,2])for(let s of [-1,1]){
  const r=s*(.748-.139*u*u),a=x+u*sin(heading)+r*cos(heading),b=z+u*cos(heading)-r*sin(heading);
  if(!wet(a,b,.19)||ports.some(p=>abs(a-p.x)<32&&abs(b-p.z)<120))return false
 }
 return true
}
export function launch(w,riverZ,slot=0){
 if(riverZ!=null)slot=3+piers.indexOf(riverZ);
 const [x,z,angle,a,b]=moorings[slot];
 const len=hypot(w.x-a,w.z-b);
 return {kind:'row',x,z,slot,angle,t:0,drive:0,cycle:0,speed:0,trail:[{x,z,angle}],origin:[x,z],riverZ,start:max(.68,len/1.64),dock:{x:a,z:b,y:floor(a,b)},from:{x:w.x,z:w.z,y:w.y}}
}
export function oarKey(a,key){
 if(a.t<a.start+3||a.returning||a.exit)return;
 if(key==='E'&&a.bank){
  a.exit={t:a.t,to:a.bank};return
 }
 if(key==='E'||key==='Q'){
  a.returning=true;a.speed=0
 }
}
export function paddle(a,w,c,dt){
 const {set,turn,walk,pose,input,prompt,held}=c;
 a.t+=dt;const t=a.t,r=t-a.start,y=sea+.012*sin(t*1.83);
 let [steer,back]=input(),pull=-back,grip=ease((r-1.9)/.81),yaw=a.angle;
 const wake=()=>{w.wake={x:a.x,y:sea+.058,z:a.z}};
 if(r>2.78&&!a.exit){
  if(a.returning){
   let p=a.trail.at(-1),d=hypot(p.x-a.x,p.z-a.z);
   while(d<.076&&a.trail.length>1){a.trail.pop();p=a.trail.at(-1);d=hypot(p.x-a.x,p.z-a.z)}
   const heading=d>.04?atan2(p.x-a.x,p.z-a.z):atan2(a.dock.x-a.x,a.dock.z-a.z);
   const q=delta(heading,a.angle);a.angle+=max(-1.13*dt,min(1.13*dt,q));
   const pace=2.73*max(0,cos(q))**3*min(1,.2+hypot(a.x-a.origin[0],a.z-a.origin[1])/2);
   let step=min(d,dt*pace);if(d>.04){a.x+=(p.x-a.x)*step/d;a.z+=(p.z-a.z)*step/d}
   else if(abs(q)<.035)a.exit={t,to:a.dock};
   pull=pace*.31;steer=q;prompt(null,null,'Returning to the landing')
  }else{
   let desired=a.angle-steer*dt*1.27;
   if(navigable(a.x,a.z,desired))a.angle=desired;
   a.speed+=(pull*(pull>0?5.41:2.35)-a.speed)*(1-Math.exp(-dt*2.2));
   const x=a.x+sin(a.angle)*dt*a.speed,z=a.z+cos(a.angle)*dt*a.speed;
   if(navigable(x,z,a.angle)){a.x=x;a.z=z}else a.speed=0;
   let p=a.trail.at(-1);
   if(hypot(a.x-p.x,a.z-p.z)>.39)a.trail.push({x:a.x,z:a.z,angle:a.angle});
   if(a.check==null||t-a.check>.2){a.check=t;a.bank=shore(a.x,a.z,a.angle,3.58)}
   prompt(a.bank?'Go ashore':'Return to dock',a.bank?'Return to dock':null)
  }
  a.drive+=(max(abs(pull),.46*min(abs(steer),1))-a.drive)*(1-Math.exp(-dt*4));a.cycle+=dt*(pull<0?-1:1)*(1.41+1.75*a.drive);
  wake()
 }
 if(a.exit){
  let k=t-a.exit.t,p=a.exit.to,dist=hypot(p.x-a.x,p.z-a.z),heading=atan2(p.x-a.x,p.z-a.z);
  grip=1-ease(k/.82);yaw=a.angle+delta(heading,a.angle)*ease((k-.7)/.91);
  let d=max(1.73,dist/1.34),walkU=clamp((k-1.55)/d),u=.32*ease(walkU)+.68*walkU;
  let lift=.094*sin(pi*walkU)**2;
  set(mix(a.x,p.x,u),mix(y+.088*(1-grip),p.y,ease(walkU))+lift,mix(a.z,p.z,u));
  if(!grip&&u>0)walk(dist/d);else if(!grip)pose('stand');
  if(walkU>=1){c.finish({x:p.x,z:p.z,az:heading+pi});return}
 }else if(r<0){
  let k=t/a.start,f=.47*ease(k)+.53*k,p=a.from,b=a.dock;
  set(mix(p.x,b.x,f),mix(p.y,b.y,f),mix(p.z,b.z,f));yaw=atan2(b.x-p.x,b.z-p.z);walk(1.53)
 }else{
  const u=clamp(r/1.91),b=a.dock;
  set(mix(b.x,a.x,u),mix(b.y,y+.087*(1-grip),ease(u))+.116*sin(pi*u)**2,mix(b.z,a.z,u));
  if(!grip)walk(1.38)
 }
 turn(yaw,yaw+pi+.34);
 w.boat={slot:a.slot,x:a.x,z:a.z,angle:a.angle,y,grab:grip};
 w.eyeLift=-.27*grip;w.followPitch=9;w.travelDistance=4.75;
 if(grip>0)pose('row',{sag:.455,weight:grip,blend:grip,drive:a.drive,cycle:a.cycle})
}
export function swim(a,w,c,dt){swimHere(a,w,c,dt,wet,bed,shore)}
