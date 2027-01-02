import {keycap} from '../../voyage/keys.js';
import {boards,boardAt,chutes,places,poses,world,local,base,peak,cap,inMaze,here8,station,top,suite,inside,tower,diving} from './plan.js';
import {bathKey} from '../sakura/bathing.js';
import {beginExit,styles,setupStairs} from './transit.js';
import {startRide,resetRide,duration,pool,exitPool} from './rides.js';
const {abs,hypot,PI}=Math;
const label={stair:'Climb the stairs',board:'Climb the stairs',falls:'Swim at the falls',sunset:'Swim in the infinity pool',splash:'Swim in the splash basin',palace:'Enter the royal hall',room:'Take the elevator to the lobby',hotel:'Take the elevator to the suite',ski:'Pick up skis & poles',up:'Ride to the summit',down:'Ride to the coast',wheel:'Board the Ferris wheel',horse:'Ride the carousel',maze:'Enter the maze',swim:'Swim',spa:'Soak in the hot spring',hpool:'Swim',drift:'Float down the river',dive:'Dive',slide:'Ride the glass slide',entry:'Enter the aquarium',exit:'Return to the park',lift:'Change aquarium level',eat:'Dine at the hotel',lounge:'Sit by the glass',dine:'Dine underwater',castle:'Enter the castle'};
const groups=['Summit','Ocean Adventure','Aquarium'];
export function nearest(w){
 const [a,b]=local(w.x,w.z);let d=Infinity,id=0;
 places.forEach(([,x,z],i)=>{
  if(w.deep?(i<21||i>28):w.penthouse?i!==0:(i>=21&&i<=28)||i===0)return;
  let q=hypot(a-x,b-z);if(q<d){d=q;id=i}
 });
 let k=places[id][4];
 let flume=chutes.findIndex(o=>Math.hypot(a-o.x,b-o.b)<(o.y===9?1.37:1.33));
 const j=boardAt(a,b);
 const horses=hypot(a+108,b-110);
 if(!w.deep&&horses>=6.48&&horses<10.45){k='horse';id=10}
 else if(!w.deep&&a> -165.9&&a< -154.1&&b>95.56&&b<101.6){k='wheel';id=9}
 else if(!w.deep&&flume>=0&&w.y>=base+chutes[flume].y-.035)k='slide';
 else if(tower(a,b)&&b<=63.42&&!w.deep)k='slide';
 else if(!w.deep&&j>=0&&a>41.85){k='dive';id=17}
 else if(!w.deep&&a>14&&a<20.1&&b>82.5&&b<107.5){k='board';id=17}
 else if(!w.deep&&j>=0&&a<=41.85){k=null;id=17}
 else if(k==='wheel'&&b<=95.56)k=null;
 else if(w.deep&&hypot(a,b)<24){id=23;k='lift'}
 else if(inMaze(a,b)&&!w.deep)k='manual';
 else if(d>(k==='room'?11:k==='entry'?13:k==='hotel'?5.83:k==='exit'?20:4.58))k=null;
 return {id,k,d,flume:flume+1,board:j}
}
export function resort({w,ui,on,say,suit,tool,post,stage,stop,close}){
 const hud=document.createElement('div');hud.hidden=true;hud.className='north8';
 hud.innerHTML='<div class="n-tools"><button class="n-map">Resort map</button></div><div class="n-line"><button class="n-use"></button><button class="n-alt"></button></div><div class="n-status"></div><aside class="n-menu" hidden><header><span>MOONRISE　 /　 VIII + IX</span><button class="n-close">Close</button></header><h2></h2><div class="n-options"></div><p class="n-detail"></p></aside><aside class="n-photo" hidden><img alt=""><div><button class="n-prev">←</button><span></span><button class="n-next">→</button><button class="n-back">Back</button></div></aside>';
 ui.append(hud);const $=s=>hud.querySelector(s),menu=$('.n-menu'),picture=$('.n-photo'),use=$('.n-use'),alt=$('.n-alt'),status=$('.n-status');
 let view=0,entries=[],lock=false,page='',active=false;
 const click=(s,f)=>on($(s),'click',e=>{e.stopPropagation?.();f()});
 function dismiss(){
  if(!page)return false;
  w.booked=false;page='';menu.hidden=picture.hidden=true;stage.focus({preventScroll:true});return true
 }
 function popup(title,actions,detail=''){
  close();stop();page='options';w.booked=true;menu.hidden=false;picture.hidden=true;
  $('h2').textContent=title;$('.n-detail').textContent=detail;
  let options=$('.n-options');options.replaceChildren();menu.scrollTop=0;
  for(let [text,fn]of actions){
   if(!fn){const h=document.createElement('h3');h.textContent=text;options.append(h);continue}
   const b=document.createElement('button');b.textContent=text;on(b,'click',()=>{dismiss();fn();post()});options.append(b)}
 }
 function go(i,l=w.deep||1){
  stop();close();dismiss();station(w,i,l);w.landed=true;w.gear=false;
  const hints={0:'E · Elevator',11:'Walk through the arch',15:'E · Climb to the glass entrance',17:'E · Choose a diving height',23:'E · Choose a level'};
  say(hints[i]||places[i][0],3.55);post()
 }
 function showMap(){
  if(w.pool8||w.ride||lock)return;
  const section=w.deep?2:w.y>100?0:1;
  const options=[];
  function list(...ids){
   for(let i of ids)options.push([places[i][0],()=>w.penthouse&&i===1?startRide(w,'elevator'):go(i)])
  }
  if(section===0){
   if(w.penthouse)list(1);else {
    options.push(['Mountain']);list(6,7,5);options.push(['Summit Hotel']);list(1,2,3,4,0)
   }
  }else if(section===1){
   options.push(['Mountain access']);list(8);
   options.push(['Amusement Park']);list(9,10,11,12,13,37);
   options.push(['Fireworks Castle']);list(29,30);
   options.push(['Water Park  /  Slides & diving']);list(15,33,34,35,17,36);
   options.push(['Water Park  /  Rivers & pools']);list(16,14,18,31,32,38);
   options.push(['Aquarium']);list(19,20)
  }else{
   options.push(['Ocean galleries']);list(21,22,23,24,27,28);
   options.push(['Rest & dining']);list(25,26);options.push(['Surface',()=>go(19)])
  }
  popup((w.penthouse?'Summit Suite':groups[section])+(w.deep?'   /   B'+w.deep:''),options,section===0?'To the coast by ski or gondola. Return by gondola.':section===1?'The lower gondola takes you back to the hotel.':'Use the central lift to explore the other floors.')
 }
 function dry(id){
  resetRide(w);w.waitBath=true;w.soaking=false;lock=true;post();
  return suit(false).catch(()=>say('Restore clothing in the wardrobe')).finally(()=>{w.waitBath=false;lock=false;post()})
 }
 async function wet(k){
  lock=true;stop();w.waitBath=true;post();say('',0);
  try{
   if(!await suit(true))throw Error('Swimwear unavailable');
   w.soaking=true;
   if(['hpool','swim','falls','sunset','splash'].includes(k))pool(w,({swim:1,hpool:3,falls:5,sunset:4,splash:6})[k]);
   else startRide(w,k);
   say(k==='spa'?'Q · Splash / relax':'',.1)
  }catch(err){say('Swimwear could not be applied. Try again.');console.warn(err)}
  finally{w.waitBath=false;lock=false;post()}
 }
 function activate(k){
  if(lock)return;
  stop();close();
  if(k==='palace'||k==='castle'){startRide(w,'archway');w.destination=k==='palace'?[-252,base,71]:[-103,base,57];w.total8=Math.max(1.6,hypot(w.destination[0]-w.rideFrom[0],w.destination[2]-w.rideFrom[2])/2.3);return}
  if(k==='slide')w.flume=nearest(w).flume;
  if(k==='dive'){w.boardIndex=nearest(w).board;return popup(boards[w.boardIndex].label,styles.map((title,i)=>[title,()=>{w.diveStyle=i;wet('dive')}]),'Choose your dive. You will change before takeoff.')}
  if(k==='stair'||k==='board'){
   const {id}=nearest(w);
   const climb=i=>{startRide(w,'stairs');setupStairs(w,id,i);w.az=id===17||id===35?PI:-PI/2;w.pitch=.14};
   if(id===17)return popup('Diving Tower',boards.map((o,i)=>[o.label,()=>climb(i)]),'Choose a platform. Press E again at the edge.');
   if(id===35)return popup('Racing Flumes',['Aqua','Amber','Coral'].map((title,i)=>[title,()=>climb(i)]));
   return climb(0)
  }
  if(['falls','sunset','splash','spa','hpool','swim','drift','slide','dive'].includes(k))return wet(k);
  if(k==='hotel'||k==='room')return startRide(w,'elevator');
  if(k==='ski'&&!w.gear){w.gear=true;say('Skis equipped   ·   E to start',3);return}
  if(k==='maze')return popup('Hedge Maze',[['Walk on my own',()=>{w.az=-PI/2;w.pitch=.17;w.dist=1.52;say('Q · Guide me out',4)}],['Guide me through',()=>startRide(w,'maze')]],'Press Q anywhere inside for guidance.');
  if(k==='lift')return popup('Ocean Elevator',['Sunlit Reef','Twilight Ocean','Midnight Depths'].map((name,i)=>['B'+(i+1)+'   '+name,()=>go(23,i+1)]));
  if(k==='entry')return go(21,1);
  if(k==='exit')return go(19);
  

  if(k&&k!=='manual'&&k!=='vista'){w.recline=false;startRide(w,k)}
 }
 function key(k){
  if(lock)return true;
  if(page){dismiss();return true}
  if(w.rest||w.game||w.transfer||w.booked||w.waitBath)return false;
  if(!here8(w)||w.mode!=='walk'){

   return false
  }
  const {k:act}=nearest(w);
  if(w.pool8){
   if(k==='E')exitPool(w);
   else if(k==='Q')w.style=w.style===1?2:1;
   else if(k==='V')w.first=!w.first;
   return !['N'].includes(k)
  }
  if(w.ride){
   const r=w.ride;
   if(k==='Q'&&r==='lounge')w.recline=!w.recline;
   if(r==='spa')bathKey(w,k);
   if(k==='Q'&&r==='wheel'&&w.inCabin)w.standing=!w.standing;
   if(k==='Q'&&r==='maze')resetRide(w);
   if(k==='V')w.first=!w.first;
   if(k==='E'){

    if(['lounge','dine','eat','drift'].includes(r))beginExit(w);
    if(r==='horse'||r==='wheel'){
     if(w.rideTime<w.boarding.ready+3.22){w.autoOff=true;say('Leaving at the platform',2)}
     else {w.autoOff=true;say('Exit queued for the next stop',3)}
    }
   }
   return k!=='N'
  }
  if(k==='4'){if(w.deep||w.penthouse){say(w.deep?'Take the elevator to the surface.':'Ride the elevator to the lobby.');return true}return false}

  

  if(k==='Q'&&(act==='manual'||act==='maze')){startRide(w,'maze');return true}
  if(k==='E'&&act){activate(act);return true}
  return false
 }
 click('.n-close',dismiss);click('.n-back',dismiss);click('.n-map',showMap);
 click('.n-use',()=>key('E'));click('.n-alt',()=>key('Q'));
 function update(){
  active=here8(w)&&w.mode==='walk'&&w.panorama&&!w.map&&!lock;
  hud.hidden=!active;if(!active)return;
  if(w.leaveWater){let i=w.leaveWater;w.leaveWater=false;dry(i);return}
  const {id,k}=nearest(w),r=w.ride;let action='',q='',banner='';
  if(w.pool8){action='';q=''}
  else if(r){
   if(['dine','eat','lounge','horse','wheel','spa','drift'].includes(r))action=['wheel','horse'].includes(r)?'Get off':'Leave';
   if(r==='spa'){q='Splash / relax';if(w.bathMotion?.ready)banner=keycap(w,'Space')+' · Splash now'}if(r==='lounge')q=w.recline?'Sit up':'Recline';if(r==='maze')q='Walk on my own';
   if(r==='wheel'&&w.inCabin)q=w.standing?'Sit down':'Stand up';
   if(r==='wheel'||r==='horse')action=w.autoOff?'':'Exit at station';
   if(r==='spa'&&(!w.bathMotion?.ready||w.bathMotion.exit!=null||w.bathMotion.leaving)||w.exit8!=null||['eat','dine','lounge','spa'].includes(r)&&w.rideTime<4.36)action=q='';
   if(r==='wheel'&&w.autoOff)banner='Exit queued';
  }else{
   action=k==='ski'&&w.gear?'Start skiing':label[k]||'';if(k==='manual')q='Guide me out';
   if(k==='board'&&id===17)action='Choose a diving height';if(k==='dive')action='Dive  /  '+boards[nearest(w).board].label;
   if(w.penthouse)banner='Summit Suite';
   if(w.deep)banner='B'+w.deep+'   ·   '+places[id][0];
  }
  $('.n-map').textContent=w.deep?'Aquarium map':w.y>100?'Summit map':'Resort map';
  $('.n-tools').hidden=!!(r||w.pool8||page);
  status.hidden=!!page||!banner;status.textContent=banner;
  use.hidden=!!page||!action;use.textContent=keycap(w,'E')+'   ·   '+action;
  alt.hidden=!!page||!q;alt.textContent=keycap(w,'Q')+'   ·   '+q
 }
 return {key,update,dismiss,dispose(){hud.remove?.()}}
}
