import {atlas} from './atlas.js';
import {waypoints,clear,floor} from '../atelier/shore.js?v=777';
import {station,top,height} from '../isles/alpine/plan.js';
import {arrival} from './arrival.js';
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('moonrise.r3.'+key))??d}catch{return d}};
function keep(key,item){try{localStorage.setItem('moonrise.r3.'+key,JSON.stringify(item));return true}catch{return false}}
const commands={KeyW:'Move forward',KeyA:'Move left',KeyS:'Move back',KeyD:'Move right',KeyE:'Interact',KeyQ:'Secondary action',KeyC:'Dive',Space:'Jump / Surface',ShiftLeft:'Sprint',KeyM:'Map',KeyI:'Wardrobe',KeyV:'Recenter',KeyR:'Rain',KeyN:'Day / Night',KeyP:'Screenshot',KeyB:'Record',KeyF:'Hide interface',KeyH:'Return home'};
const name=k=>k.replace('Key','').replace('ShiftLeft','Left Shift').replace('Digit','');
const label=s=>new Date(s.time).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const fresh=()=>({graphics:'ultra',sensitivity:1,compass:false,keys:{}});
export function system({dialog,stage,canvas,w,menu,trip,post,go,stop,signal,runtime,wardrobe,camera,face,active}){
 const load=arrival(dialog,canvas);
 let cfg=Object.assign(fresh(),read('settings',{})),saves=read('saves',{auto:[],manual:[]}),capture='',panel='',loading=false,block=false,entered=false;
 const layer=document.createElement('div');layer.className='ar-layer';layer.hidden=true;dialog.append(layer);
 const board=document.createElement('section');board.className='ar-menu';layer.append(board);
 const map=atlas(layer,w,go,close,signal);
 function apply(){w.graphics=cfg.graphics;w.compass=cfg.compass;w.sensitivity=cfg.sensitivity;w.bindings=cfg.keys;post()}
 Object.assign(w,{graphics:cfg.graphics,compass:cfg.compass,sensitivity:cfg.sensitivity,bindings:cfg.keys});
 function close(){
  if(loading)return;
  map.hide();capture=panel='';layer.hidden=true;board.hidden=false;block=false;w.paused=false;
  dialog.classList.remove('ar-paused');stage.focus({preventScroll:true});post()
 }
 function open(tab='main'){
  if(loading)return;
  if(!block){if(!trip.locked)stop();trip.clearKeys();document.exitPointerLock?.();menu.closeAll();block=true;layer.hidden=false;dialog.classList.add('ar-paused');w.paused=true;post()}
  panel=tab;board.hidden=tab==='map';
  if(tab==='map')return map.open();
  map.hide();board.replaceChildren();
  const el=(tag,text,cls='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=text;board.append(e);return e};
  const button=(n,fn,d=false)=>{const e=el('button',n);e.type='button';e.onclick=fn;e.disabled=d;return e};
  const back=()=>button('Back',()=>open());
  board.dataset.page=tab;
  el('small',tab==='main'?'CAMPUS   ✧   ARCHIPELAGO':'M O O N R I S E   ✧   A R C H I P E L A G O');
  el('h2',({main:'Moonrise',load:'Load Game',controls:'Controls',credits:'Credits',save:'Save Game',new:'New Game'})[tab]);
  if(tab==='main'){
   let recent=[...saves.auto,...saves.manual.filter(Boolean)].sort((a,b)=>b.time-a.time)[0];
   button('Continue',()=>w.panorama?close():recent?restore(recent):close());
   button('New Game',()=>open('new'));button('Load',()=>open('load'),!recent);
   if(w.panorama)button('Save',()=>open('save'));
   button('Controls',()=>open('controls'));button('Credits',()=>open('credits'));button('Exit to Portfolio',()=>wardrobe.exit())
  }
  if(tab==='new'){
   el('p','Start at Wisteria Cloister? Your saved games will stay on this device.');
   button('Start New Game',()=>{close();if(!w.panorama)camera();go(19);w.sunJump=0;w.storm=0;w.season=1;w.marker=null;elapsed=0;entered=false;wardrobe.show()});back()
  }
  if(tab==='credits'){el('p','Stephen Chen');back()}
  if(tab==='load'||tab==='save'){
   if(tab==='load'){
    for(const s of saves.auto)button('Auto  ·  '+s.place+'  ·  '+label(s),()=>restore(s))
   }
   for(let i=0;i<5;i++){
    const s=saves.manual[i];button('Slot '+(i+1)+'   ·   '+(s?s.place+'   ·   '+label(s):'Empty'),()=>{
      if(tab==='load')return restore(s);
      if(s&&!confirm('Replace this saved game?'))return;
      if(snapshot(i))close();else el('p','Storage is unavailable. Check your browser settings.')
    },tab==='load'&&!s)
   }
   el('p','Saved in this browser. During a ride, you return to a nearby landing.');back()
  }
  if(tab==='controls'){
   const row=(n,obj)=>{const line=el('label',n);line.append(obj);return obj};
   let select=row('Graphics',document.createElement('select'));
   for(let [n,v] of [['Ultra','ultra'],['High','high'],['Balanced','medium'],['Performance','low']])select.add(new Option(n,v));
   select.value=cfg.graphics;select.onchange=()=>{cfg.graphics=select.value;saveSettings()};
   const time=row('Time of day',document.createElement('button'));time.type='button';time.textContent='Switch Day / Night';time.onclick=()=>{w.sunJump++;post()};
   const rain=row('Weather',document.createElement('button'));rain.type='button';rain.textContent='Toggle Rain';rain.onclick=()=>{w.storm++;post()};
   const season=row('Season',document.createElement('select'));['Spring','Summer','Fall','Winter'].forEach((s,i)=>season.add(new Option(s,String(i+1))));season.value=w.season;season.onchange=()=>{w.season=Number(season.value);post()};
   let compass=row('Show compass',document.createElement('input'));compass.type='checkbox';compass.checked=cfg.compass;
   compass.onchange=()=>{cfg.compass=compass.checked;saveSettings()};
   let speed=row('Mouse sensitivity',document.createElement('input'));Object.assign(speed,{type:'range',min:.3,max:2.2,step:.05,value:cfg.sensitivity});
   speed.oninput=()=>{cfg.sensitivity=+speed.value;saveSettings()};
   el('p','Move the mouse to look around. Click the scene to capture the mouse. Tab releases the cursor. Scroll to zoom. Select any key below to reassign it. Swim to a clear edge to climb out.');
   for(const [k,label]of Object.entries(commands)){
    let b=row(label,document.createElement('button'));b.type='button';b.textContent=name(cfg.keys[k]||k);
    b.onclick=()=>{if(capture)open('controls');else{capture=k;b.textContent='Press a key';b.classList.add('listening')}}
   }
   button('Restore Defaults',()=>{cfg=fresh();saveSettings();open(tab)});back()
  }
  board.scrollTop=0;board.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
 }
 function saveSettings(){keep('settings',cfg);apply()}
 function snapshot(slot){
  let nearest=0,dist=Infinity;
  waypoints.forEach(([x,z],i)=>{let d=Math.hypot(x-w.x,z-w.z);if(d<dist){dist=d;nearest=i}});
  const s={time:Date.now(),place:trip.place()||waypoints[nearest][3],x:w.x,z:w.z,y:w.y,az:w.az,face:face(),season:w.season,door:w.door,storm:w.storm,sunJump:w.sunJump,deep:w.deep,penthouse:w.penthouse,marker:w.marker,look:wardrobe.look(),nearest,transit:trip.inTransit,water:trip.water()};
  const next={auto:saves.auto.slice(),manual:saves.manual.slice()};
  if(slot==null)next.auto=[s,...next.auto].slice(0,3);else next.manual[slot]=s;
  if(!keep('saves',next))return false;saves=next;return true
 }
 async function restore(s){
  if(loading)return;loading=true;
  try{
   await trip.end();await wardrobe.restore(s.look);
   if(!w.panorama)camera();go(10+(s.nearest||0));
   if(!s.transit&&[s.x,s.z,s.az,s.face].every(Number.isFinite)){
    Object.assign(w,{x:s.x,z:s.z,az:s.az,face:s.face,deep:s.deep||0,penthouse:s.penthouse,y:s.deep?height(s.deep):s.penthouse?top:floor(s.x,s.z)});
    face(s.face);if(s.water)trip.restoreWater(s.water)
   }
   Object.assign(w,{season:s.season,storm:s.storm,sunJump:s.sunJump,marker:s.marker,door:s.door});
   entered=true;elapsed=0;loading=false;close()
  }catch(e){loading=false;open('load');const p=document.createElement('p');p.textContent='This save could not be opened.';board.append(p)}
 }
 let elapsed=0,tick=performance.now();
 const timer=setInterval(()=>{let t=performance.now();
   if(entered&&w.panorama&&!document.hidden&&!block&&!w.booked&&active()){
    elapsed+=t-tick;if(elapsed>=600000){snapshot();elapsed%=600000}
   }tick=t
 },1000);
 const back=e=>{e.stopImmediatePropagation();e.preventDefault()};
 function key(e){
  if(!dialog.open||e.metaKey||e.ctrlKey||e.altKey)return;
  const down=e.type==='keydown';
  if(block){
   if(!down)return;
   const typing=e.target.matches?.('input[type="search"]')&&e.code!=='Escape';
   e.stopImmediatePropagation();
   if(capture){
    back(e);const code=e.code;
    if(code!=='Escape'&&/^(Key[A-Z]|Space|ShiftLeft|Digit[5-9]|Digit0)$/.test(code)){
     const used=Object.keys(commands).find(k=>(cfg.keys[k]||k)===code);
     if(used)cfg.keys[used]=cfg.keys[capture]||capture;
     cfg.keys[capture]=code;saveSettings()
    }
    const scroll=board.scrollTop;capture='';open('controls');board.scrollTop=scroll;return
   }
   if(map.active){if(!typing)e.preventDefault();if(!e.repeat)map.key(e);return}
   if(e.code==='Escape'){back(e);if(panel==='main')close();else open()}return
  }
  if(!w.panorama||!active())return;
  let orig=e.code,code=Object.keys(commands).find(k=>(cfg.keys[k]||k)===orig);
  if(!code&&commands[orig]){back(e);return}
  if(code&&code!==orig){
   const v=code==='Space'?' ':code==='ShiftLeft'?'Shift':name(code).toLowerCase();
   Object.defineProperties(e,{code:{value:code},key:{value:v}})
  }
  if(!down)return;
  if(e.code==='Escape'){
   back(e);if(e.repeat)return;
   if(w.booked){trip.closePanel();return}if(menu.closeAll())return;open();return
  }
  if(w.booked||menu.blocked)return;
  if(e.code==='KeyM'){back(e);if(!e.repeat)open('map')}
  if(e.code==='KeyI'){back(e);if(!e.repeat)wardrobe.show()}
  if(e.code==='KeyV'){back(e);w.recenter=true;post()}
 }
 for(let n of ['keydown','keyup'])window.addEventListener(n,key,{signal,capture:true});
 const atlasButton=dialog.querySelector('.show-map');atlasButton.onclick=()=>open('map');
 const eye=dialog.querySelector('.campus-eye');eye.title='Center camera';eye.setAttribute('aria-label','Center camera');eye.onclick=()=>{w.recenter=true;post()};
 const b=document.createElement('button');b.type='button';b.className='ar-pause';b.textContent='Menu';b.onclick=()=>open();dialog.append(b);
 dialog.querySelector('.world-exit').onclick=()=>open();
 signal.addEventListener('abort',()=>{clearInterval(timer);load.dispose();map.hide()});
 return {open,ready(){load.finish()},get blocked(){return block},get entered(){return entered},enter(){entered=true},handleEscape(){if(block){if(map.active)map.key({code:'Escape'});else close()}else open()}}
}
