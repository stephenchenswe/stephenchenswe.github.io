import {keycap} from '../../voyage/keys.js';
import {points,local,toWorld,arrive,H,S,near,room,river,piers,stalls,bridges,pass} from './plan.js';
import {startBath,animateBath,bathKey} from './bathing.js';
import {claps,prayerDuration} from './motion.js';
import {ground,soil,changed,clamp,smooth} from '../land.js';
const {hypot,round,min,max,abs,cos,sin,PI}=Math;
export function here(w){
 if(!near(w.x,w.z))return false;
 let [a,b]=local(w.x,w.z);
 return changed(w.x,w.z)||b>111&&b<199&&a> -30&&a<31||b>80&&b<163&&a>30&&a<97&&soil(w.x,w.z)<S
}
export const japanStart=()=>new URLSearchParams(location.search).get('island')==='4'||location.hash==='#sakura';
export function dressing(w){
 let [x,z]=toWorld(-48,10);
 Object.assign(w,{x,z,y:H+.42,az:0,face:0,panorama:false,mode:'walk',first:false,draw:0,fit:1,covered:false,jump:0,vy:0,atelier4:true,openDoor:true})
}
export function photoMode(w){return w.atelier4&&!w.panorama}
export function travelOK(w,x,z){
 if(!near(x,z))return true;
 let [a,b]=local(x,z);
 if(w.mode==='row' || w.mode==='swim')return pass(a,b,.17,true);
 if(!w.openDoor&&abs(b-5.924)<.31&&abs(a+48)<2.83)return false;
 return pass(a,b,.21)
}
export function freeCamera(x,z,y){
 if(!near(x,z))return true;
 const [a,b]=local(x,z);
 if(y<ground(x,z)+.1)return false;
 if(y>ground(x,z)+3.5)return true;
 if(abs(a-102)<12&&abs(b+50)<9)return true;
 return pass(a,b,.054)
}
export function onRiver(w,x,z){
 if((w.mode==='row'||w.mode==='swim')&&near(x,z)){
  const [a,b]=local(x,z);
  if(abs(a-river(b))<10.6&&bridges.some(v=>abs(b-v)<3))return soil(x,z)
 }
 return ground(x,z)
}
export function activity(w){
 if(!w.rest)return null;
 const t=w.time-w.started;
 if(w.approach4)return {campus:true,seconds:w.time,clip:259,cycle:w.phase,stride:w.stride,speed:w.speed,heading:0,length:.42,water:false,motion:null,facing:w.face};
 return {campus:true,weight:w.poseWeight4,activity:w.rest,bath:w.bathMotion,seconds:Math.max(0,t),style:w.bathStyle||0,floor:w.onMat,drink:w.drink,clip:null,
  facing:w.face,heading:0,cycle:t,stride:0,length:0,water:false,motion:w.rest,speed:0}
}
function soundscape(w){
 const tracks={},url=name=>new URL(name+'.mp3',import.meta.url).href;
 let unlocked=false,cue=-1,tick=0;
 function arm(){
  if(unlocked||!w.sound4)return;
  unlocked=true;
  for(let name of ['breeze','kagura','festival','coin','bell','clap']){
   let el=tracks[name]=new Audio(url(name));el.preload='auto';el.volume=0;el.loop=['breeze','kagura','festival'].includes(name);
   el.play().then(()=>{if(el.volume===0)el.pause()}).catch(()=>{})
  }
 }
 function cueSound(name,level){
  let el=tracks[name];if(!el||!w.sound4)return;
  el.volume=level;el.currentTime=0;el.play().catch(()=>{})
 }
 function mix(a,b,on){
  if(!unlocked)return;
  let main=1-smooth(12,48,hypot(a+6,b+96)),festival=1-smooth(17,58,hypot(a-57,b-75));
  for(let [name,level]of [['breeze',.18*(1-smooth(16,44,hypot(a+81,b+52)))],['kagura',main*(w.rest==='pray'?.11:.37)],['festival',festival*.31]]){
   let el=tracks[name],target=on&&w.sound4&&!w.map?level:0;
   el.volume=clamp(el.volume+(target-el.volume)*.084);
   if(el.volume>.002&&el.paused&&tick%22===0)el.play().catch(()=>{});
   if(!target&&el.volume<=.002&&!el.paused)el.pause()
  }
  tick++;
  if(w.rest==='pray'&&w.started!==cue){cue=w.started;tick=0}
  if(w.rest==='pray'){
   let t=w.time-w.started;
   for(let [i,[when,file,volume]]of [[1.13,'coin',.67],[1.57,'bell',.58],[claps[0],'clap',.64],[claps[1],'clap',.64]].entries()){
    if(t>=when&&w.cues<=i){w.cues=i+1;cueSound(file,volume)}
   }
  }
 }
 return {arm,mix,stop(){for(let a of Object.values(tracks)){a.pause();a.removeAttribute('src');a.load()}}}
}
function options(w,a,b){
 let list=[];
 function add(id,name,u,v,r=2.2,data){let d=hypot(a-u,b-v);if(d<r)list.push({id,name,d,data,u,v})}
 if(w.rest)return {id:'end',name:w.rest==='bath'?'Leave bath':w.rest==='dance'?'Leave dance':w.rest==='sample'?'Finish tasting':'Stand up'};
 for(let z of piers)add('boat',w.mode==='row'||w.mode==='swim'?'Moor boat':'Row the river',river(z)-6.7,z,w.mode==='walk'?5.9:10.9,z);
 if(w.mode==='walk'){
  if(room(a,b))add('fit','Open wardrobe',-48,10,6.5);
  add('door',w.openDoor?'Close screens':'Slide open',-48,5.83,2.65);
  add('bath','Soak in the hot spring',102,-41.3,5.9);
  if(abs(a-102)<12.5&&abs(b+50)<9.7)add('bath','Soak in the hot spring',a,b,1);
  add('pray',w.season===4?'New Year shrine visit':'Make an offering',-6,-107.36,4.17);
  add('wash','Purify hands',-19.5,-85.28,3.2);
  add('kagura','Watch kagura',-6,-91.7,5.4);
  add('dance','Join Bon Odori',57,69.3,6.15);
  add('tea','Enjoy matcha',-24,29.3,4.3);
  add('picnic','Hanami picnic',-32,44,4.23);
  for(let s of [-1,1])add('bench','Sit by the pond',52+s*7,-7,2.3);
  add('bench','Rest under bamboo',-94,-51.2,2.3);
  add('rest','Rest in the suite',-42,-12.71,3.5);
  add('food','Browse seasonal sweets',-85,-4,6);
  stalls.forEach(([x,z],i)=>add(i%4===1?'game':'food',i%4===1?'Play ring toss':'Sample '+foods[i%4],x,z<65?z+2.52:z-2.52,4.4,i))
 }
 return list.sort((a,b)=>a.d-b.d)[0]
}
export const foods=['dango','ring toss','taiyaki','shaved ice'];
function drawMap(el){
 let c=el.getContext('2d');const w=el.width=666,h=el.height=650,px=a=>2*(a+153),py=b=>2*(b+141);
 for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){
  let a=i/2-153,b=j/2-141,x=soil(...toWorld(a,b))-S;
  c.fillStyle=x<-.03?(x< -5?'#193f4d':'#286070'):x<2?'#ddc599':x<7?'#748d6b':x<20?'#546d58':x<40?'#476158':'#e3e6df';c.fillRect(i,j,2,2)
 }
 function line(points,color='#e7c994',width=4){
  c.beginPath();c.strokeStyle=color;c.lineWidth=width;
  points.forEach(([x,z])=>c.lineTo(px(x),py(z)));c.stroke()
 }
 line([[-85,57],[-85,-25],[-80,-25],[-80,-70]]);line([[-85,4],[88,4],[102,-39]]);line([[-85,65],[51,65],[90,42],[90,4]]);
 line([[-82,65],[-14,116],[-22,35],[-21,4]]);line([[52,4],[52,-18],[88,-32]]);
 let a=[[-80,-26]];for(let i=0;i<7;i++)a.push([i%2?-24:-67,-26-i*10],[i%2?-67:-24,-26-i*10]);
 line(a.concat([[-6,-86],[-6,-114]]),'#e05d38',5);
 for(let [x,z,r,t]of [[-48,10,12,'#f7e7be'],[52,-18,14,'#295962'],[102,-50,16,'#9edadb'],[88,22,17,'#fff5d7'],[57,75,8,'#dc5145']]){
  c.fillStyle=t;c.beginPath();c.arc(px(x),py(z),r,0,PI*2);c.fill()
 }
 for(let [text,x,z]of [['Mt. Sakura',42,-100],['Inari',-6,-124],['Onsen Town',111,-33],['Castle Town',-87,28],['Garden House',-44,-4],['Castle',89,17],['Temple',-87,77],['Harbor',-39,127],['Festival',63,90],['Bamboo',-106,-59],['Ocean Torii',0,166]]){
  c.fillStyle='#11282be3';c.font='bold 20px Georgia';c.textAlign='center';c.fillRect(px(x)-c.measureText(text).width/2-9,py(z)-19,c.measureText(text).width+18,26);c.fillStyle='#fff1d8';c.fillText(text,px(x),py(z))
 }
}
export function visit({w,ui,on,say,suit,tool,close,post,stage,stop,btn}){
 let hud=document.createElement('div');hud.className='s4';
 hud.innerHTML=`<button class="s4-open" hidden>Sakura · IV</button>
 <aside class="s4-map" hidden><h3>Sakura Island <small>IV</small></h3>
 <div class="s4-body"><figure><canvas></canvas><i></i></figure><div class="s4-places"></div></div>
 <footer><label><input type="checkbox" class="s4-sound" checked> Island sounds</label><button class="s4-close">Close</button></footer></aside>
 <div class="s4-action" hidden><button class="s4-use"></button><button hidden class="s4-alt">Q · Splash / Relax　 Space · Splash now</button></div>
 <div hidden class="s4-game"><strong>Ring toss</strong><div><i></i></div><span>E · Throw</span></div>`;
 ui.append(hud);
 const $=s=>hud.querySelector(s),book=$('aside'),hint=$('.s4-action'),action=$('.s4-use'),alt=$('.s4-alt'),button=$('.s4-open'),game=$('.s4-game'),sound=soundscape(w);
 w.sound4=true;w.openDoor=true;let prompt,drawn=false,transitioning=false,inside4=false;
 function hide(){book.hidden=true;w.booked=false}
 function open(){
  if(transitioning||w.rest||w.game)return;
  if(!book.hidden){hide();return}
  stop();close();book.hidden=false;w.booked=true;
  if(!drawn){drawMap($('canvas'));drawn=true}
  const [a,b]=local(w.x,w.z),pin=$('figure i');
  pin.style.left=clamp((a+153)/333)*100+'%';pin.style.top=clamp((b+141)/325)*100+'%'
 }
 function go(index){
  if(transitioning||w.rest||w.transfer)return;
  stop();close();hide();arrive(w,index,ground);w.landed=true;w.atelier4=true;w.atelier8=false;w.deep=0;w.penthouse=false;w.ride=null;w.gear=false;post();
  stage.focus({preventScroll:true});say(points[index][0],1.85)
 }
 [0,1,2,3,18,4,5,6,7,8,9,23,21,22,10,11,12,13,14,15,16,17].forEach(i=>{
  let b=document.createElement('button');b.textContent=points[i][0];b.dataset.spot=i;$('.s4-places').append(b);on(b,'click',()=>go(i))
 });
 on(button,'click',open);on($('.s4-close'),'click',hide);
 on($('.s4-sound'),'change',e=>{w.sound4=e.target.checked;sound.arm()});
 on(btn,'click',()=>{if(w.atelier4)sound.arm()});
 on(hud,'pointerdown',()=>sound.arm());on(stage,'pointerdown',()=>{if(here(w))sound.arm()});
 on(action,'click',()=>key('E'));on(alt,'click',()=>key('Q'));
 let original=null;
 // Follow an unobstructed approach to an activity instead of snapping to its anchor.
 function approach(from,to){
  const dist=hypot(to.x-from.x,to.z-from.z),duration=max(.54,dist*.61);
  const heading=dist<.2?to.face:Math.atan2(to.x-from.x,to.z-from.z);
  const start=w.time;
  w.started=start+duration;
  w.approach4={start,duration,from,to,heading,dist};
  Object.assign(w,from,{first:false,poseWeight4:0,release4:null,seat:0})
 }
 function stepIn(){
  const {start,duration,from,to,heading,dist}=w.approach4;
  const angle=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;
  const q=clamp((w.time-start)/duration),f=smooth(0,1,q);
  for(const k of ['x','y','z','dist','pitch'])w[k]=from[k]+(to[k]-from[k])*f;
  w.face=angle(angle(from.face,heading,smooth(0,.32,q)),to.face,smooth(.61,1,q));w.course=w.face;
  w.az=angle(from.az,to.az,f);w.speed=6*q*(1-q)*dist/duration;w.stride=clamp(w.speed/2.2);
  w.phase+=max(0,f-(w.approach4.progress||0))*dist*4.21;w.approach4.progress=f;
  if(q===1){w.approach4=null;w.poseWeight4=0;w.speed=w.stride=0}
 }
 function hold(id,a,b,yaw,more={}){
  stop();const [x,z]=toWorld(a,b);
  original={x:w.x,y:w.y,z:w.z,az:w.az,face:w.face,first:w.first,pitch:w.pitch,dist:w.dist};
  Object.assign(w,{rest:id,speed:0,stride:0,started:w.time,x,z,y:ground(x,z),face:yaw,course:yaw,first:false,pitch:.11,az:yaw+2.35,dist:3.62,emote:-1,vy:0,jump:0,onMat:false,drink:false,cues:0,...more});
  w.chair4=more.seat;
  approach(original,{x,z,y:w.y,face:yaw,az:w.az,dist:w.dist,pitch:w.pitch});post()
 }
 function stand(){
  if(!w.rest)return;
  if(w.rest==='bath')Object.assign(w,original);
  Object.assign(w,{rest:null,seat:0,onMat:false,drink:false,stride:0,speed:0,approach4:null,release4:null,poseWeight4:1});w.course=w.face;original=null;post()
 }
 async function bathe(){
  if(transitioning)return;
  stop();transitioning=true;w.waitBath=true;w.speed=0;w.stride=0;post();
  say('',0);
  try{
   const look=await suit(true);
   if(!look)throw Error('Swimsuit not applied');
   // The transition starts only after the wardrobe acknowledges a successful change.
   w.soaking=true;w.waitBath=false;
   original={x:w.x,y:w.y,z:w.z,az:w.az,face:w.face,first:w.first,pitch:w.pitch,dist:w.dist};
   Object.assign(w,{rest:'bath',vy:0,jump:0,bank:0,emote:-1});
   startBath(w,false,H);post();say((look==='fellow-blossom'?'Blossom Swimsuit':'Shoreline Swim')+' · Rinse before soaking',2.7)
  }catch(e){w.waitBath=false;w.soaking=false;say('Could not change into swimwear. Please try again.');console.warn(e)}
  finally{transitioning=false}
 }
 async function leave(){
  transitioning=true;w.waitBath=true;stand();w.soaking=false;post();
  try{await suit(false);say('',0)}
  catch{say('Return to the wardrobe to restore your outfit')}
  finally{w.waitBath=false;transitioning=false}
 }
 function boat(p){w.launchRiver?.(p.data)}
 function use(p){
  if(!p)return;
  switch(p.id){
   case 'fit':tool.click();break;
   case 'door':w.openDoor=!w.openDoor;break;
   case 'boat':boat(p);break;
   case 'bath':bathe();break;
   case 'pray':hold('pray',-6,-107.48,PI/2,{az:-.56,pitch:.087,dist:3.36});break;
   case 'wash':hold('wash',-19.5,-85.56,PI/2,{az:-.49,pitch:.22,dist:2.48});break;
   case 'kagura':w.performanceUntil=w.time+42;w.first=false;w.az=-PI/2;w.pitch=-.132;say('Kagura');break;
   case 'dance':hold('dance',57,68.8,PI/2,{az:PI/2-.21,pitch:.092,dist:3.66});break;
   case 'bench':hold('sit',p.u,p.v,p.u>0?PI/2:-PI/2,{seat:.679});break;
   case 'rest':hold('sit',-42,-12,-PI/2,{onMat:true,seat:.184});break;
   case 'tea':hold('sit',-23.21,29.28,PI/2,{onMat:true,seat:.268,drink:true});break;
   case 'picnic':hold('sit',-32,44,-PI/2,{onMat:true,seat:.2,drink:true});break;
   case 'food':{
     const market=p.data!=null,angle=market?(p.v<65?PI/2:-PI/2):-PI/2;
     let [a,b]=local(w.x,w.z);
     hold('sample',market?p.u:a,market?(p.v<65?61.49:68.51):b,angle,{az:angle+2.01,dist:2.55,pitch:.075,snack:p.data??0});
    }say(w.season===3?'Autumn harvest · Sweet rice cakes':p.name);break;
   case 'game':{
     const face=p.v<65?PI/2:-PI/2;
     const [x,z]=toWorld(p.u,p.v<65?61.49:68.51);
     let from={x:w.x,y:w.y,z:w.z,az:w.az,face:w.face,pitch:w.pitch,dist:w.dist};
     Object.assign(w,{speed:0,vy:0,jump:0,first:false});
     approach(from,{x,z,y:ground(x,z),face,az:face+PI,pitch:.156,dist:2.91})
    }w.game={t:w.started,score:0,n:0};stop();break
  }
 }
 function key(k){
  if(transitioning)return true;
  if(k==='4'&&!w.map){
   sound.arm();if(w.rest||w.game)return true;
   if(here(w))open();else go(0);
   return true
  }
  if(!here(w))return false;
  sound.arm();
  if(w.booked){hide();return true}
  if(w.approach4)return true;
  if(w.game){
   if(k==='E'){
    let g=w.game;if(abs(sin((w.time-g.t)*2.8))<.263)g.score++;
    if(++g.n===3){say('Ring toss · '+g.score+' / 3');w.game=null}
   }else w.game=null;return true
  }
  if(w.rest){
   if(w.rest==='pray'||w.rest==='wash')return true;
   if(w.rest==='bath')bathKey(w,k);
   else if(k==='E'&&w.release4==null)w.release4=w.time;
   if(k==='V')w.first=!w.first;return true
  }
  let [a,b]=local(w.x,w.z);
  if(k==='H'&&room(a,b)){tool.click();return true}
  if(k==='E'||k==='R'){
   let p=options(w,a,b);
   if(p&&(k==='E'||p.id==='boat')){use(p);return true}
   if(w.mode==='walk'){say('4 · Island map and destinations');return true}
  }
  return false
 }
 function update(){
  if(w.rest==='bath'&&w.bathMotion&&animateBath(w))leave();
  let [a,b]=local(w.x,w.z),on=here(w);inside4=on;
  sound.mix(a,b,on&&w.panorama);
  button.hidden=!on||w.map||!!w.rest;hint.hidden=game.hidden=true;
  if(!on||w.map||!w.panorama||w.booked||transitioning)return;
  if(w.approach4){stepIn();if(w.approach4)return}
  if(w.rest&&w.rest!=='bath'){
   const t=w.time-w.started,seat=w.rest==='sit',out=w.release4;
   let duration=seat?.93:.47,end=w.rest==='pray'?prayerDuration:w.rest==='wash'?3.62:w.rest==='sample'?3.29:Infinity;
   w.poseWeight4=smooth(0,duration,t)*(out==null?(Number.isFinite(end)?1-smooth(end-.34,end,t):1):1-smooth(0,duration,w.time-out));
   if(seat)w.seat=1.083+(w.chair4-1.083)*w.poseWeight4;
   if(t>=end||out!=null&&w.time-out>=duration)stand()
  }
  if(w.game){
   game.hidden=false;let g=w.game;$('.s4-game i').style.left=50+48*sin((w.time-g.t)*2.8)+'%';$('.s4-game span').textContent=keycap(w,'E')+' · Throw    '+g.score+' / '+g.n;return
  }
  let p=options(w,a,b);
  if(w.rest==='bath'&&(!w.bathMotion?.ready||w.bathMotion.leaving))return;
  if(!p||w.rest==='pray'||w.rest==='wash')return;
  if(w.rest==='bath'&&(!w.bathMotion?.ready||w.bathMotion.exit)){hint.hidden=true;return}hint.hidden=false;alt.hidden=w.rest!=='bath';if(!alt.hidden)alt.textContent=keycap(w,'Q')+' · Splash / Relax   '+keycap(w,'Space')+' · Splash now';let caption=keycap(w,'E')+' · '+p.name;if(prompt!==caption)action.textContent=prompt=caption
 }
 return {update,key,hide,open,get locked(){return !!(w.booked||w.rest||w.game||transitioning)},dispose(){sound.stop()}}
}
