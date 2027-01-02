import {keycap} from '../voyage/keys.js';
import {docks,rooms} from '../voyage/layout.js';
import {entry,baths,riverSurface} from '../voyage/water.js';
import {indoors} from '../isles/sakura/plan.js';
import {pi,row,ports,portEdge,pierAt,plank,delta,clamp,ease,mix,headland,sea} from './plan.js';
import {floor,clear,halls,benches,waypoints,onBridge} from '../atelier/shore.js?v=777';
import {extra} from './chart.js';
import {hud} from './compass.js';
import {launch,oarKey,paddle,beach,swim} from './coast.js';
import {board,deckKey,voyage} from './voyage.js';
import {visit,here,activity} from '../isles/sakura/visit.js';
import {near,arrive as home4} from '../isles/sakura/plan.js';
import {motion8,pose8,resetRide} from '../isles/alpine/rides.js';
import {station,here8,height,top} from '../isles/alpine/plan.js';
import {resort} from '../isles/alpine/controls.js';
const {cos,sin,max,min,abs,hypot,atan2}=Math;
export const seats=[
 ...benches.map(([x,z,s])=>[x,z,-s*pi/2,.526,1.14]),
 ...halls.filter(h=>h.id!=='library').flatMap(h=>[-1,1].flatMap(s=>Array.from({length:5},(_,j)=>[h.x+s*h.w*.48,h.z-5-j*(h.d-9)/5,pi,.585,h.w*.27]))),
 [3.7,44.93,-pi/2,.662,.73]
];
const cap=(x,m)=>min(m,max(-m,x));
export function nearby(w){
 const {x,z}=w;
 const i=ports.findIndex(o=>hypot(portEdge(o)+2.45-x,o.z-z)<4.68);
 if(i>=0){
  const picks=[0,1,2].filter(j=>j!==i);
  return {kind:'trip',picks,title:'Sail to '+ports[picks[0]].name,secondary:'Sail to '+ports[picks[1]].name}
 }
 if(z>61&&z<143)for(const [slot,[u,v,y,i,j]] of docks.entries()){
  if(hypot(x-i,z-j)<2.32||abs(x-u)<1.46&&((slot===2&&z>=133&&z<141)||(slot===1&&z>=65&&z<75)||(!slot&&z>=65&&z<73)))return {kind:'row',slot,title:'Rowboat'}
 }
 if(z<54){
  for(let [u,v,a,h,b]of seats){
   let f=(x-u)*cos(a)-(z-v)*sin(a),d=(x-u)*sin(a)+(z-v)*cos(a),l=cap(f,b-.34);
   if(abs(d)<1.66&&abs(f)<b+.74)return {kind:'sit',title:'Sit',seat:[u+l*cos(a),v-l*sin(a),a,h]}
  }
 }
 if(!pierAt(x,z)&&!w.rest&&!w.ride&&!w.deep&&!w.pool8)return entry(w)||beach(w)
}
function reset(w){
 Object.assign(w,{mode:'walk',ride:null,diveDepth:0,diveSpeed:0,onWater:false,inRiver:false,poolBounds:null,cabinStep:null,inCabin:false,rest:null,speed:0,travel:0,phase:0,spin:0,bank:0,tilt:0,vy:0,gear:false,jump:0,
  stride:0,deep:0,style:1,waitBath:false,game:null,approach4:null,booked:false,penthouse:false,transfer:null,
  y:floor(w.x,w.z),dist:3.96,pitch:.13,face:w.az+pi,course:w.az+pi,soaking:false,openDoor:true,covered:false,
  pool8:0,bathMotion:null,bathSag:null,atelier8:false,atelier4:false,subsea:false,roofed:false,exit8:null,manual:false,
  map:false,seat:0,leaveWater:false,standing:false,boarding:null,walking8:false,bathStyle:0,sky:null,started:0,
  lastBearing:null,emote:-1,drift:null,depth:0,impact:null,auto8:false,rideTime:0,lean:0});
 for(let field of ['rideY','freeLens','travelDistance','followPitch','eyeLift','wake','ship','boat','gangway','disk','deckLabel','gear8','eye8','aim8','wardrobeGlimmer'])delete w[field]
}
export function excursions({dialog,stage,menu,w,signal,stop,post,busy,runtime,wardrobe,face}){
 w.sunJump=w.jump||0;w.time=0;reset(w);
 const ui=document.createElement('div');ui.className='voyager';dialog.append(ui);
 const display=hud(dialog,ui),{say,aside}=display,tool=dialog.querySelector('.atelier-camera');
 const shade=document.createElement('div');shade.style.cssText='background:#051d33;opacity:0;position:absolute;inset:0;pointer-events:none;z-index:26';dialog.append(shade);
 const nativeMap=dialog.querySelector('.shore-map'),strip=dialog.querySelector('.shore-strip');
 const on=(el,name,fn)=>el.addEventListener(name,fn,{signal});
 let a=null,nearbyAction,job=0,last=0,dt=0,stopped=false,wet=false,dressing=Promise.resolve(),manual=false,oldText='',walkClock=0,preview=false,restricted=false,port=0;
 const held=new Set();
 const input=()=>[+(held.has('KeyD')||held.has('ArrowRight'))-(held.has('KeyA')||held.has('ArrowLeft')),+(held.has('KeyS')||held.has('ArrowDown'))-(held.has('KeyW')||held.has('ArrowUp'))];
 function prompt(e,q,hint){
  let id=[e,q,hint,w.bindings?.KeyE,w.bindings?.KeyQ].join('|');if(id===oldText)return;oldText=id;aside.replaceChildren();
  for(let [key,title] of [['E',e],['Q',q]])if(title){
    let b=document.createElement('button');b.type='button';b.textContent=keycap(w,key)+'  ·  '+title;
    b.addEventListener('click',()=>{if(!busy()){trigger(key);stage.focus({preventScroll:true})}});aside.append(b)
  }
  if(hint){let p=document.createElement('span');p.textContent=hint;aside.append(p)}
  aside.hidden=!(e||q||hint)
 }
 function suit(on){
   wet=on;dressing=dressing.catch(()=>{}).then(()=>wardrobe.swim(on));return dressing
 }
 const close=()=>{menu.closeAll();if(w.booked){north.dismiss();south.hide()}};
 const ctx={w,ui,on,tool,btn:tool,say,suit,post,stage,stop,close};
 const north=resort(ctx),south=visit(ctx);
 const custom=()=>!!(a||w.rest||w.waitBath||w.ride||w.booked||w.deep||w.penthouse||w.game||w.pool8||w.approach4);
 const pose=(activity,opts={})=>{preview=true;runtime.setPreviewWalk({campus:true,stride:0,length:0,heading:0,cycle:0,facing:w.face,garden:{activity,seconds:a?.t??w.time,...opts}})};
 const walk=(speed=1.8)=>{preview=true;walkClock+=dt*speed*3.74;runtime.setPreviewWalk({campus:true,stride:clamp(speed/1.52),heading:0,length:speed>3?.81:.45,cycle:walkClock,running:speed>3,facing:w.face})};
 function set(x,y,z){w.x=x;w.y=w.rideY=y;w.z=z}
 function turn(yaw,cam){
   w.face+=cap(delta(yaw,w.face)*(1-Math.exp(-dt*9)),dt*4.45);
   if(!manual&&cam!=null)w.az+=cap(delta(cam,w.az)*(1-Math.exp(-dt*4)),dt*1.84)
 }
 function cancel(restore=true){
   if(restored())return;
   function restored(){return stopped&&a==null&&!custom()&&!wet}
   const saved=a?.from||w.bathMotion?.from;
   if(saved&&restore)Object.assign(w,saved);
   if(w.ride&&restore&&!saved&&w.rideFrom){
     w.x=300-w.rideFrom[2];w.z=600+w.rideFrom[0]
   }
   if(w.deep&&restore)station(w,19);
   if(w.penthouse&&restore)station(w,1);
   south.hide();north.dismiss();a=null;held.clear();manual=false;shade.style.opacity='0';prompt();
   if(wet)suit(false).catch(()=>say('Restore your outfit in Wardrobe'));
   reset(w);preview=false;restricted=false;face(w.face);runtime.setPreviewWalk(null)
 }
 function finish(dest){
  const port=w.harbor,at=dest||a.from;
  const lastFace=w.face;
  cancel(false);w.harbor=port;Object.assign(w,{x:at.x,z:at.z,az:at.az??w.az,face:lastFace});w.y=floor(w.x,w.z);face(w.face);post()
 }
 function start(obj){
   stop();manual=false;held.clear();w.first=false;w.freeLens=true;prompt();
   a={...obj,from:{x:w.x,z:w.z,y:w.y,face:w.face,az:w.az},t:0};
   if(a.kind==='water'){
    let ref=a;a.wait=true;suit(true).then(()=>ref.wait=false).catch(()=>{if(a===ref)cancel();say('Swimwear unavailable')})
   }
 }
 w.launchTender=i=>start(launch(w,null,i));
 w.launchRiver=b=>start(launch(w,b));
 function trigger(key){
  if(a){
   if(a.kind==='trip')deckKey(a,w,key,suit,say);
   if(a.kind==='row')oarKey(a,key);
   if(a.kind==='water'&&key==='Q')a.stroke=!a.stroke;
   if(a.kind==='water'&&key==='E'&&a.bank&&!a.exit&&!(w.diveDepth>.16))a.exit={...a.bank,startX:w.x,startZ:w.z,t:a.t};
   if(a.kind==='sit'&&key==='E'&&a.t>a.duration+.91&&!a.out)a.out=a.t;
   return true
  }
  if(!custom()&&nearbyAction&&key!=='Space'&&(key==='E'||nearbyAction.secondary)){
   const n=nearbyAction;
   if(n.kind==='trip')start({kind:'trip',...board(w,n.picks[key==='E'?0:1])});
   else if(n.kind==='row')start(launch(w,null,n.slot));
   else if(n.kind==='sit')start({...n,duration:max(.7,hypot(w.x-n.seat[0],w.z-n.seat[1])/1.38)});
   else start(n);
   return true
  }
  if(here8(w))return north.key(key);
  if(here(w))return south.key(key);
  return false
 }
 function arrive(i){
  const p=waypoints[i]||waypoints[0];w.first=false;
  if(p[4]==='a')station(w,p[5]);
  else if(p[4]==='s')home4(w,p[5],floor);
  w.first=false;w.face=w.az+pi;w.y=w.penthouse?top:floor(w.x,w.z);face(w.face);held.clear()
 }
 function sync(){
  ui.classList.toggle('ar-occupied',!!a);ui.hidden=!w.panorama||menu.blocked;
  if(!w.panorama||stopped){nearbyAction=null;prompt();return}
  if(w.landed){w.landed=false;face(w.face);held.clear();w.first=false}
  if(!job)job=requestAnimationFrame(frame);
  if(!a){
    port=ports.reduce((best,p,i)=>hypot(p.x-w.x,p.z-w.z)<hypot(ports[best].x-w.x,ports[best].z-w.z)?i:best,0);w.harbor=port;
    w.subsea=!!w.deep;
    w.gallery=rooms.some(r=>abs(w.z-600-r.a)<r.w*.5+2&&abs(300-w.x-r.b)<r.d*.5+2);
    w.roofed=!!(w.deep||w.inCabin||w.penthouse||indoors(w.z-650.5,-282-w.x)||w.gallery||abs(w.x-1528)<34&&abs(w.z-600)<27);
    if(!w.ride&&!w.rest&&!w.pool8&&!w.approach4)w.y=w.deep?height(w.deep):w.penthouse?top:floor(w.x,w.z);
    if(!custom()){
      w.face=face();w.course=w.face;
      nearbyAction=nearby(w);prompt(nearbyAction?.title,nearbyAction?.secondary);
      delete w.rideY;delete w.eyeLift;delete w.travelDistance;delete w.followPitch;
      if(nearbyAction?.kind==='row'||nearbyAction?.kind==='trip'){w.followPitch=8;w.travelDistance=4.57}
      w.freeLens=!!(nearbyAction||pierAt(w.x,w.z)||here8(w)||near(w.x,w.z)||headland(w.x,w.z));
    }else{nearbyAction=null;prompt();w.rideY=w.y;w.freeLens=true}
  }
 }
 function place(){
  if(a?.kind==='trip')return w.deckLabel||'Aurora';
  if(a?.kind==='row')return 'Rowboat';
  if(a?.kind==='water')return ['Infinity Pool','Hot Springs','Panorama Pool','Sunset Pool','Tropical Falls','Splash Basin','Onsen','Garden Pond','Koi Pond','Shark Lagoon'][a.basin]||(a.basin==='river'?'Lazy River':'Open Water');
  if(headland(w.x,w.z))return 'The Orrery';
  if(pierAt(w.x,w.z))return ports[w.harbor].name+' Pier';
  if(w.z<220)return '';
  if(w.deep)return 'Aquarium · B'+w.deep;
  if(w.ride==='ski')return 'Glacier Run';
  let radius=120,name='';for(let [x,z,,label]of extra){let d=hypot(w.x-x,w.z-z);if(d<radius){name=label;radius=d}}
  return name||(w.x>130?'Alpine Coast':w.x< -100?'Sakura':'Sea Passage')
 }
 function sitting(a){
  let [x,z,yaw,h]=a.seat,t=a.t+=dt,q=a.out?t-a.out:0,f=ease(t/a.duration)-ease((q-.78)/a.duration),r=ease((t-a.duration)/.89)-ease(q/.78);
  let angle=atan2(x-a.from.x,z-a.from.z);
  turn(f>.68||r>.04?yaw:angle+(a.out?pi:0));
  set(mix(a.from.x,x,f),mix(a.from.y,floor(x,z),f),mix(a.from.z,z,f));w.eyeLift=-.41*r;
  if(r>0)pose('sit',{sag:h,onSeat:true,weight:r,blend:r,sit:r});else walk(1.31);
  prompt(!a.out&&r===1?'Stand up':null);if(a.out&&q>=a.duration+.78)finish()
 }
 const c={prompt,set,turn,pose,walk,input,suit,finish,shade,held,say};
 function islands(){
   const [dx,dz]=input();
   if(w.ride==='drift'&&w.rideTime>2.19&&w.exit8==null&&held.has('KeyC')){
    a={kind:'water',t:1.85,basin:'river',from:{x:w.x,z:w.z,y:w.y,az:w.az}};
    resetRide(w);w.onWater=w.inRiver=true;w.travelDistance=3.55;w.followPitch=6;prompt();return
   }
   if(w.bathMotion?.ready&&!w.bathMotion.exit&&(held.has('KeyC')||dx||dz)){
    const basin=w.ride==='spa'?1:6,[x,z]=baths[basin],angle=atan2(x-w.x,z-w.z);
    a={kind:'water',fromSeat:true,t:0,basin,from:{x:w.x,z:w.z,y:w.y,az:w.az},dest:{x:mix(w.x,x,.4),z:mix(w.z,z,.4),angle}};
    resetRide(w);Object.assign(w,{bathMotion:null,rest:null,bathSag:null,soaking:true,ride:null,onWater:true,travelDistance:3.9,followPitch:7});prompt();return
   }
   if((w.ride||w.deep||w.pool8||w.penthouse)&&!w.waitBath&&!w.booked)
    motion8(w,dt,{side:dx,forward:-dz,run:held.has('ShiftLeft')||held.has('ShiftRight'),slow:held.has('Space')});
   if(w.pool8&&!w.ride){
    a={kind:'water',t:1.85,basin:w.pool8-1,from:{x:w.x,z:w.z,y:w.y,az:w.az}};w.pool8=0;w.onWater=true;prompt();return
   }
   south.update();north.update();
   if(!custom())return;
   const p=w.rest||w.approach4?activity(w):pose8(w);
   if(w.approach4||w.walking8||p?.clip||!p?.activity&&w.speed>.04&&!w.pool8&&!p?.water)walk(w.speed);
   else if(p?.water)pose('swim',{sag:.006,pitch:w.style===2?-1.41:1.39,stroke:w.style===2});
   else if(p?.activity){
    const bath=p.activity==='bath',sag=bath?w.bathSag:w.seat||undefined;
    pose(p.activity,{...p,alpine:!!w.ride&&!bath&&p.activity!=='meal',sag,pitch:w.tilt||0,roll:w.bank||0,sit:bath?w.bathMotion?.sit:w.seated||w.poseWeight4||0})
   }else pose('stand');
   const target=w.aim8??(w.bathMotion?w.bathSag+.23:w.pool8?.55:w.seat&&w.seat<.81?w.seat+.37:1.11);
   w.eyeLift=(w.eyeLift||0)+(target-1.11-(w.eyeLift||0))*(1-Math.exp(-dt*7));
   w.followPitch=cap(w.pitch*180/pi-6,20);
   w.travelDistance=w.inCabin?2.15:w.dist;
   if(w.ride==='ski'){w.followPitch=12;w.travelDistance=6.73}
 }
 function frame(now){
  dt=last?min(.064,max(0,(now-last)*.001)):1/60;last=now;
  if(stopped||!w.panorama){job=last=0;return}
  job=requestAnimationFrame(frame);
  if(busy()||menu.blocked||!nativeMap.hidden||!strip.hidden)return;
  if(!w.booked)w.time+=dt;
  if(a){
    if(a.kind==='row')paddle(a,w,c,dt);
    else if(a.kind==='trip')voyage(a,w,c,dt);
    else if(a.kind==='water')swim(a,w,c,dt);
    else sitting(a)
  }else islands();
  if(custom()){
   if(!restricted){restricted=true;manual=false}
   face(w.face+(w.spin||0)+(w.pool8&&w.style===2?pi:0))
  }else if(restricted||preview){preview=restricted=false;runtime.setPreviewWalk(null);held.clear();face(w.face)}
  display.update(w);
  if(a||custom()||w.z>215||w.waitBath||w.subsea||w.wardrobeGlimmer||w.rideY!=null)post()
 }
 dialog.addEventListener('keydown',e=>{
  if(!w.panorama||e.ctrlKey||e.metaKey||e.altKey||busy()||menu.blocked||!nativeMap.hidden||!strip.hidden)return;
  const code=e.code,key=code==='Space'?'Space':code.slice(3),block=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(w.booked&&code==='Escape'){block();close();return}
  if(['KeyE','KeyQ'].includes(code)||code==='Space'&&w.bathMotion&&!a){
    if(e.repeat){if(custom())block();return}
    if(trigger(key)){block();post();return}
  }
  if(custom()&&/^(Key[WASDC]|Arrow|Shift|Space)/.test(code)){block();held.add(code)}
 },{signal,capture:true});
 on(window,'keyup',e=>held.delete(e.code));on(window,'blur',()=>held.clear());
 return {sync,place,arrive,clearKeys(){held.clear()},closePanel:close,
 water(){return a?.kind==='water'&&a.t>=1.84&&!a.exit?{basin:a.basin??null,dive:w.diveDepth||0,stroke:!!a.stroke}:null},
 restoreWater(s){const basin=s.basin??undefined;start({kind:'water',basin,stroke:s.stroke});a.t=2;w.diveDepth=s.dive||0;w.onWater=true;set(w.x,(basin==='river'?riverSurface:baths[basin]?.[4]??sea)-.16-w.diveDepth,w.z)},
 get inTransit(){return !!(a&&!(a.kind==='water'&&a.t>=1.84&&!a.exit)||w.ride||w.rest||w.approach4)},orbit(){manual=true},cancel,async end(){cancel();await dressing.catch(()=>{})},
 dispose(){cancelAnimationFrame(job);cancel();stopped=true;north.dispose();south.dispose();display.dispose();shade.remove()},
 get locked(){return custom()},get occupied(){return !!nearbyAction||custom()}}
}
