import {system} from '../voyage/system.js';
import {lens} from '../voyage/lens.js';
import {excursions} from '../gardens/travel.js';
import {attachZoom} from '../character/core/Algorithms/zoom.js?v=777';
import {walkClip,runClip} from '../character/core/Animation/maid-catalog.js?v=777';
import {inspection as original,magnify,constrain} from './inspector.js?v=777';
import {move,puzzle,district,waypoints,roomAt} from './shore.js?v=777';
import {activities,svg,add} from './activities.js?v=777';
export {magnify,constrain};
const rad=Math.PI/180,clamp=(x,n)=>Math.max(-n,Math.min(x,n));
const routeKeys={KeyW:'ArrowUp',KeyA:'ArrowLeft',KeyS:'ArrowDown',KeyD:'ArrowRight'};
const delta=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y));
export function inspection(stage,canvas,runtime,limits,busy,reduce,author,wardrobe){
 if(author){
   const normal=original(stage,canvas,runtime,limits,busy);
   return {...normal,setSex(){},change:(cover,apply)=>cover(apply),closeStrip:()=>false};
 }
 const events=new AbortController(),{signal}=events;
 const dialog=stage.closest('dialog'),el=s=>dialog.querySelector('.atelier-'+s);
 const panel=el('panel'),tool=el('camera');
 stage.tabIndex=0;dialog.classList.add('seaside');
 tool.innerHTML=svg('M9 6a3 3 0 1 1 4 2.83q-1 .28-1 1.67L2 17q-1 2 1 2h18q2 0 1-2l-10-6.5');
 tool.setAttribute('aria-label','Wardrobe');
 const held=new Set(),w={x:-3.35,z:44.42,az:0,first:false,door:false,draw:0,cx:.5,cy:.5,fit:1,panorama:false,season:1,covered:false,storm:0,sunJump:0,jump:0,entry:0,reduced:reduce.matches};
 let hop=null,drag,stick,park,frame=0,last=0,clock=0,facing=0,velocity=0,walkWeight=0,view={zoom:1,x:0,y:0},backdrop=false;
 const menu=activities(dialog,tool,runtime,w,go,stop,post);
 let sys;const isBusy=()=>sys?.blocked||busy();
 const trip=excursions({dialog,stage,menu,w,signal,stop,post,busy:isBusy,runtime,wardrobe,face(angle){
    if(angle==null)return facing;
    facing=angle;runtime.setRotation(facing/rad)
 }});
 const cam=lens(stage,w,trip,signal,()=>isBusy()||menu.blocked||w.booked,post,()=>facing);
 sys=system({dialog,stage,canvas,w,menu,trip,post,go,stop,signal,runtime,wardrobe,camera,face(a){if(a!=null){facing=a;runtime.setRotation(a/rad)}return facing},active:()=>!busy()});
 w.pauseCamera=()=>sys.open();
 const pad=add(dialog,'div','shore-pad','<i></i>');
 function post(){
  if(w.recenter)cam.wake();w.first=false;trip.sync();if(w.booked||menu.blocked)cam.clear();w.backdrop=!w.panorama&&backdrop;const {launchRiver,launchTender,pauseCamera,...state}=w;
  state.frozen=!!(w.frozen||w.paused);runtime.setCoast(state);
  if(w.panorama){
   menu.nearby(trip.occupied?'':puzzle(w.x,w.z));menu.locate(trip.place()||district(w.x,w.z));
   canvas.dataset.position=[w.x.toFixed(2),w.z.toFixed(2),w.az.toFixed(2)].join(',');
   canvas.dataset.view='third';
   canvas.dataset.altitude=(w.rideY??w.y??0).toFixed(3);canvas.dataset.depth=(w.diveDepth||0).toFixed(3);canvas.dataset.activity=w.ride||w.rest||w.onWater||(w.pool8?'swim':'walk');canvas.dataset.range=String(w.range||1);
   dialog.classList.toggle('ar-submerged',(w.diveDepth||0)>.43);
  }
 }
 function fit(){
  const b=panel.getBoundingClientRect(),a=stage.getBoundingClientRect();
  const h=Math.max(1,a.height),width=Math.max(1,a.width),phone=dialog.dataset.layout==='phone';
  const l=w.panorama||phone?0:Math.max(0,b.right-a.left),bottom=w.panorama||!phone?h:Math.max(1,b.top-a.top);
  w.cx=(width+l)*.5/width;w.cy=bottom*.5/h;w.fit=Math.max(.12,Math.min(bottom,(width-l)/.75)/h);
  canvas.dataset.portraitFit=w.fit;
  stage.style.setProperty('--booth-x',(w.cx*width)+'px');
  stage.style.setProperty('--booth-y',(w.cy*h)+'px');
  stage.style.setProperty('--booth-h',(1.009*w.fit*h)+'px');
  post();runtime.resized()
 }
 function release(e){
  if(!drag||e?.pointerId!=null&&drag.id!==e.pointerId)return;
  const id=drag.id;drag=null;
  if(stage.hasPointerCapture?.(id))stage.releasePointerCapture(id);
 }
 function stop(){
  hop=null;w.hopHeight=0;cancelAnimationFrame(frame);frame=last=clock=velocity=walkWeight=0;stick=null;held.clear();pad.firstChild.style.transform='';
  runtime.setPreviewWalk(null);
 }
 function zoom(value,e){
  if(busy()||menu.blocked)return;
  const r=canvas.getBoundingClientRect();
  const x=e?2*((e.clientX-r.left)/r.width-w.cx):0,y=e?2*(w.cy-(e.clientY-r.top)/r.height):0;
  view=w.panorama?{zoom:Math.max(1,Math.min(4,value)),x:0,y:0}:magnify(view,value,x,y);runtime.inspect(view.zoom,view.x,view.y);
 }
 const pinching=attachZoom(stage,()=>view.zoom,zoom,release,signal);
 function neutral(){
   cam.reset();
   stop();release();runtime.play('idle');view={zoom:1,x:0,y:0};runtime.inspect(1,0,0);
   runtime.setInspectionTilt(0,0)
 }
 function reset(){
  if(trip.locked)return;neutral();w.az=0;facing=w.panorama?Math.PI:0;runtime.setRotation(facing/rad);fit()
 }
 function go(k){
  if(!w.panorama||busy())return;
  trip.cancel();menu.closeAll();neutral();
  if(k>0&&k<5)w.season=k;
  const point=k>=10?k-10:k===2?1:0;
  const [x,z,az]=waypoints[point]||waypoints[0];
  Object.assign(w,{x,z,az});trip.arrive(point);
  if(point===9)w.door=false;
  facing=az+Math.PI;runtime.setRotation(facing/rad);post();stage.focus({preventScroll:true})
 }
 function camera(){
  trip.cancel();menu.closeAll();neutral();
  if(w.panorama){
   park={x:w.x,z:w.z,az:w.az,season:w.season,facing,first:w.first};
   Object.assign(w,{x:-3.35,z:44.42,az:0,panorama:false,first:false});facing=0;
   backdrop=false
  }else{
   if(park){facing=park.facing;Object.assign(w,park)}
   else{facing=Math.PI;Object.assign(w,{x:0,z:43.15,az:0});}
   w.panorama=true;stage.focus({preventScroll:true})
  }
  runtime.setRotation(facing/rad);dialog.classList.toggle('camera-mode',w.panorama);
  tool.setAttribute('aria-pressed',String(!w.panorama));fit()
 }
 function walk(now){
  const dt=last?Math.min(.105,(now-last)/1e3):1/60;last=now;
  if(trip.locked){frame=last=0;return}
  if(!w.panorama||isBusy()||menu.blocked)return stop();
  const dx=stick?.x??(+held.has('ArrowRight')-held.has('ArrowLeft'));
  const dz=stick?.y??(+held.has('ArrowDown')-held.has('ArrowUp'));
  const fast=held.has('Shift')||stick?.run,slow=held.has('Control')||stick&&!stick.run;
  const running=!slow,active=!!(dx||dz);
  const pace=slow?1.86:fast?6.35:3.85;
  velocity+=((active?pace:0)-velocity)*(1-Math.exp(-dt*(active?16:21)));
  if(!w.door&&Math.abs(w.x)<1.25&&Math.abs(w.z-38)<2.12&&active)w.door=true;
  if(active&&runtime.action!=='idle')runtime.play('idle');
  const next=move(w,dx,dz,dt,velocity);
  if(active)facing+=clamp(delta(next.facing,facing)*(1-Math.exp(-dt*11)),dt*5.4);
  const moving=active&&next.moving;
  if(moving){
   w.x=next.x;w.z=next.z;
   clock+=next.distance*(2*Math.PI/(slow?1.67:fast?3.26:2.38))
  }
  walkWeight+=((moving?1:0)-walkWeight)*(1-Math.exp(-dt*21));
  runtime.setRotation(facing/rad);
  if(hop!=null){
   hop=Math.min(1,hop+dt/.898);const f=Math.max(0,Math.min(1,(hop-.135)/.722));
   w.hopHeight=3.04*f*(1-f);
   runtime.setPreviewWalk({campus:true,heading:0,facing,cycle:clock,stride:0,length:0,garden:{activity:'leap',phase:hop,seconds:hop,weight:Math.sin(Math.PI*hop)**.65}});
   if(hop>=1)hop=null
  }else runtime.setPreviewWalk(walkWeight>.025?{campus:true,heading:0,facing,running:!!running,cycle:clock,stride:walkWeight,length:slow?.45:fast?.93:.78}:null);
  post();
  if(hop==null&&!active&&walkWeight<=.025){frame=last=velocity=walkWeight=0;return}
  frame=requestAnimationFrame(walk)
 }
 dialog.addEventListener('keydown',e=>{
  if(!w.panorama||e.metaKey||e.altKey||isBusy()||menu.blocked)return;
  const k=routeKeys[e.code]||e.key;
  if(e.code==='Space'){
    e.preventDefault();if(!e.repeat&&hop===null&&!trip.locked){hop=0;if(!frame)frame=requestAnimationFrame(walk)}return
  }
  if(k.startsWith('Arrow')||k==='Shift'||k==='Control'){
   e.preventDefault();held.add(k);if(!frame)frame=requestAnimationFrame(walk)
  }else if(!e.repeat){
    if(/^[1-4]$/.test(k))go(+k);

    if(e.code==='KeyH')go(19);

    if(e.code==='KeyP')menu.snap();
    if(e.code==='KeyM')menu.map();
    if(e.code==='KeyB')menu.record();
    if(e.code==='KeyF')menu.clean();
    if(e.code==='KeyE')menu.openBoard();
    if(e.code==='KeyN'){w.sunJump++;post()}
    if(e.code==='KeyR'){w.storm++;post()}
  }
 },{signal});
 window.addEventListener('keyup',e=>held.delete(routeKeys[e.code]||e.key),{signal});
 window.addEventListener('blur',()=>{stop();release()},{signal});
 stage.addEventListener('pointerdown',e=>{
  if(w.panorama||isBusy()||pinching()||drag||e.button!==0||menu.blocked)return;
  e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan:!w.panorama&&view.zoom>1&&!e.altKey};
  if(e.isTrusted)stage.setPointerCapture(e.pointerId)
 },{signal});
 stage.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId||busy()||pinching())return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.x=e.clientX;drag.y=e.clientY;
  if(drag.pan){
    view.x=clamp(view.x-2*dx/canvas.clientWidth/view.zoom,1-1/view.zoom);
    view.y=clamp(view.y+2*dy/canvas.clientHeight/view.zoom,1-1/view.zoom);runtime.inspect(view.zoom,view.x,view.y);return
  }
  if(!e.altKey){
   if(w.panorama){trip.orbit();w.az-=dx*.007;}
   else{facing+=dx*.012;runtime.setRotation(facing/rad)}
  }
  const pitch=w.panorama?clamp(runtime.tilt+dy*.185,72):constrain(runtime.tilt+dy*.28,limits.vertical),roll=constrain(runtime.roll+(e.altKey?dx*.29:0),limits.roll);
  runtime.setInspectionTilt(pitch,roll);post()
 },{signal});
 for(const type of ['pointerup','lostpointercapture','pointercancel'])stage.addEventListener(type,release,{signal});
 stage.addEventListener('dblclick',()=>{if(!w.panorama&&!busy()&&!menu.blocked)reset()},{signal});
 function steer(e){
   if(!stick||e.pointerId!==stick.id)return;
   const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
   const d=Math.hypot(dx,dy),k=Math.max(d,1);
   stick.x=d<6?0:dx/k;stick.y=d<6?0:dy/k;stick.run=d>r.width*.34;
   pad.firstChild.style.transform='translate('+stick.x*Math.min(29,d)+'px,'+stick.y*Math.min(29,d)+'px)';
   if(!frame)frame=requestAnimationFrame(walk)
 }
 pad.onpointerdown=e=>{stick={id:e.pointerId};pad.setPointerCapture(e.pointerId);steer(e)};
 pad.onpointermove=steer;pad.onlostpointercapture=pad.onpointercancel=()=>stop();
 async function drawCurtain(close){
   const now=performance.now(),start=w.draw;
   await new Promise(resolve=>{
    function paint(t){
     const x=reduce.matches?1:Math.min(1,(t-now)/470);
     w.draw=start+((close?1:0)-start)*x*x*(3-2*x);post();
     if(x<1)requestAnimationFrame(paint);else resolve()
    }
    requestAnimationFrame(paint)
   })
 }
 async function change(cover,apply){
  if(w.panorama)return apply();
  const prev={...view},rotation=runtime.rotation,tilt=runtime.tilt,roll=runtime.roll;
  neutral();
  try{
   await drawCurtain(true);w.covered=true;post();
   await apply()
  }finally{
   w.covered=false;post();await drawCurtain(false);
   view=prev;runtime.inspect(view.zoom,view.x,view.y);runtime.setRotation(rotation);runtime.setInspectionTilt(tilt,roll);
   facing=rotation*rad;
  }
 }
 dialog.addEventListener('shore-scenery',e=>{backdrop=!!e.detail;post()},{signal});
 return {system:sys,camera,fit,change,reset,release,endTrip:trip.end,setSex:menu.setSex,closeStrip:menu.closeAll,isCamera:()=>w.panorama,
  dispose(){trip.dispose();menu.dispose();neutral();runtime.setCoast(null);delete canvas.dataset.portraitFit;events.abort()}}
}
