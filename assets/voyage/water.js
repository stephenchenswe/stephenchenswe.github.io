import {pools,world,channelPoint,local,base,shark} from '../isles/alpine/plan.js';
import {toWorld} from '../isles/sakura/plan.js';
import {poolsJapan,depths} from './layout.js';
import {floor,clear,onBridge} from '../atelier/shore.js?v=777';
import {ease,clamp,mix,sea,ports} from '../gardens/plan.js';
const {min,max,cos,sin,abs,hypot,atan2,sign}=Math;
const cap=(v,r)=>min(r,max(-r,v));
export const baths=[...pools.map(([a,b,r,s,h],i)=>[...world(a,b),s,r,h+.125,depths[i],false]),...poolsJapan.map(([a,b,r,s,h,d],i)=>[...toWorld(a,b),s,r,h,d,i>0]),[...world(...shark),8,15,base+.125,4.1,false]];
export const riverSurface=base+.259;
function glide(q,r){return world(q.a+q.nx*q.sign*r,q.b+q.nz*q.sign*r)}
function riverBank(x,z,q){
 if(!q||q.d<1.78)return;
 for(const d of [0,.42,-.42,.9,-.9,1.44,-1.44]){
  const [a,b]=world(q.a+q.nx*q.sign*4.06+q.nz*d,q.b+q.nz*q.sign*4.06-q.nx*d);
  const y=floor(a,b);
  if(clear(a,b,1,.25)&&abs(y-base)<.55)return {x:a,z:b,y,angle:atan2(a-x,b-z)}
 }
}
export function riverEntry(w){
 if(abs(w.y-base)>.55||w.z<595||w.z>742||w.x<155||w.x>269)return;
 const [a,b]=local(w.x,w.z),q=channelPoint(a,b);
 // Preserve the tube launch at its own landing.
 if(!q||q.d>5.15||hypot(a-72,b-133.4)<4.58)return;
 const [x,z]=glide(q,min(q.d,2.17));
 return {kind:'water',title:'Swim in the river',basin:'river',dest:{x,z,angle:atan2(x-w.x,z-w.z)}}
}
function inside(p,x,z,pad=.66){
 const [u,v,w,h,,,oval]=p,dx=x-u,dz=z-v;
 if(oval){const k=max(1,hypot(dx/(w-pad),dz/(h-pad)));return [u+dx/k,v+dz/k]}
 return [u+cap(dx,w-pad),v+cap(dz,h-pad)]
}
export function entry(w){
 for(let [basin,p] of baths.entries()){
  const [u,v,r,s,h,,ellipse]=p,dx=w.x-u,dz=w.z-v;
  if(abs(dx)>r+2||abs(dz)>s+2||abs(w.y-h)>1.2)continue;
  if((basin===1||basin===6)&&dx<0&&abs(dz)<3.8)continue;
  if(ellipse&&hypot(dx/r,dz/s)<.85)continue;
  const [x,z]=inside(p,w.x,w.z,1.26);
  if(hypot(x-w.x,z-w.z)>3.04)continue;
  return {kind:'water',title:'Swim',basin,dest:{x,z,angle:atan2(x-w.x,z-w.z)}}
 }
 return riverEntry(w)
}
export function edge(p,x,z){
 const [u,v,r,s,h,,oval]=p,dx=x-u,dz=z-v;
 const sx=sign(dx)||1,sz=sign(dz)||1,candidates=[];
 if(oval){
  const theta=atan2(dz/s,dx/r);
  for(let o of [0,.08,-.08,.16,-.16])candidates.push([u+(r+1.04)*cos(theta+o),v+(s+1.04)*sin(theta+o)])
 }else for(let d of [0,.48,-.48,1,-1,1.38,-1.38,1.87,-1.87,2.08,-2.08]){
   if(r-abs(dx)<1.64)candidates.push([u+sx*(r+.75),v+cap(dz+d,s-.5)]);
   if(s-abs(dz)<1.64)candidates.push([u+cap(dx+d,r-.5),v+sz*(s+.75)])
 }
 let closest=null,best=oval?2.74:2.65;
 for(let [a,b] of candidates){
  let d=hypot(x-a,z-b);if(d>=best||!clear(a,b,1,.24)||onBridge(a,b))continue;
  const y=floor(a,b);if(abs(y-h)>.9)continue;
  closest={x:a,y,z:b,angle:atan2(a-x,b-z)};best=d
 }
 return closest
}
export function depth(w,c,dt,limit){
 const move=+c.held.has('KeyC')-+c.held.has('Space');
 const speed=w.diveSpeed=(w.diveSpeed||0)+(move*1.6-(w.diveSpeed||0))*(1-Math.exp(-dt*9));
 w.diveDepth=max(0,min(limit-.66,(w.diveDepth||0)+speed*dt));
 return w.diveDepth
}
export function swimHere(a,w,c,dt,wet,bed,shore){
 if(a.wait)return;
 a.t+=dt;
 const channel=a.basin==='river',p=baths[a.basin],surface=channel?riverSurface:p?p[4]:sea,u=ease(a.t/1.84);
 const t=a.t,base=surface-.16+.022*sin(t*3.14);
 let amount=u;w.inRiver=channel;w.poolBounds=p||null;
 if(a.exit){
  const q=a.exit,phase=clamp((t-q.t)/max(2.55,hypot(q.x-q.startX,q.z-q.startZ)/1.14));
  const f=.36*ease(phase/.32)+.64*ease((phase-.32)/.68);
  const rise=ease((phase-.25)/.67);
  c.set(mix(q.startX,q.x,f),mix(base,q.y,rise),mix(q.startZ,q.z,f));c.turn(q.angle);
  c.pose('clamber',{phase,blend:1,weight:1,pitch:1.36*(1-ease(phase/.41))+.17*sin(phase*Math.PI),sag:.035+1.026*rise});
  w.eyeLift=-.55*(1-rise);w.wake=null;c.prompt();
  if(phase===1)c.finish(q);return
 }else if(u<1){
  const to=a.dest,f=a.from;
  c.set(mix(f.x,to.x,u),mix(f.y,base,u),mix(f.z,to.z,u));c.turn(to.angle);
  if(a.fromSeat){amount=1;c.pose('swim',{pitch:1.34*u,cycle:0,sag:.018,blend:1});return}
 }else{
  const [x,z]=c.input(),sprint=c.held.has('ShiftLeft')||c.held.has('ShiftRight'),len=hypot(x,z);
  const rate=dt*(sprint?4.79:2.58)/max(1,len),dx=rate*(x*cos(w.az)+z*sin(w.az)),dz=rate*(z*cos(w.az)-x*sin(w.az));
  if(len)c.turn(atan2(dx,dz));
  let [nx,nz]=p?inside(p,w.x+dx,w.z+dz):[w.x+dx,w.z+dz];
  if(channel){
   const point=channelPoint(...local(nx,nz));
   if(point)[nx,nz]=glide(point,min(point.d,2.54));
   else{nx=w.x;nz=w.z}
  }
  if(!channel&&!p&&(!wet(nx,nz,.22)||ports.some(o=>abs(nx-o.x)<32&&abs(nz-o.z)<119))){nx=w.x;nz=w.z}
  const d=depth(w,c,dt,channel?4.1:p?p[5]:min(15,surface-bed(nx,nz)));
  c.set(nx,base-d,nz);w.onWater=true;
  if(d>.16)a.bank=null;
  else if(a.check==null||t-a.check>.085){a.check=t;a.bank=channel?riverBank(nx,nz,channelPoint(...local(nx,nz))):p?edge(p,nx,nz):shore(nx,nz,w.face,2.74)}
  c.prompt(a.bank?'Climb out':null);
  a.cycle=(a.cycle||0)+dt*(len?(sprint?3.06:Math.PI*180/269):1.56);
  a.alternate=(a.alternate||0)+(Number(!!a.stroke)-(a.alternate||0))*(1-Math.exp(-dt*3.4))
 }
 w.wake=(w.diveDepth||0)<.18?{x:w.x,z:w.z,y:surface+.038}:null;
 w.eyeLift=-amount*.53;
 if(amount>.01)c.pose('swim',{pitch:1.345*amount,cycle:a.cycle||0,stroke:a.stroke,alternate:a.alternate||0,blend:amount,weight:amount,sag:.047});else c.walk(1.3)
}
