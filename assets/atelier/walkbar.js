import {keycap} from '../voyage/keys.js';
import {waypoints} from './shore.js?v=777';
const icons={
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 photo:'M3 6h5l1-2h6l1 2h5a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1M16 13a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
 video:'M3 6h12v12H3ZM15 10l6-3v10l-6-3Z',stop:'M6 6h12v12H6Z',
 place:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
};
export function walkbar({dialog,bar,map,strip,w,go,post,stop,tool,closeAll,add,button,svg,spark,compassButton}){
 const canvas=dialog.querySelector('.scholar-canvas');
 const stage=dialog.querySelector('.atelier-stage');
 const toast=add(dialog,'output','campus-toast'),loc=add(dialog,'button','campus-place',svg(icons.place)+'<span></span>');
 const hint=add(dialog,'div','campus-hint','<kbd>W A S D</kbd> Move  <kbd>Shift</kbd> Sprint  Move mouse to look  <kbd>V</kbd> Recenter');
 const load=add(dialog,'div','campus-load','<div><i></i>Entering Wisteria Cloister...</div>');
 const observer=new MutationObserver(loaded);
 function loaded(){if(canvas.dataset.campus==='ready'){load.remove();observer.disconnect();hint.classList.add('fade')}}
 observer.observe(canvas,{attributes:true,attributeFilter:['data-campus']});loaded();
 const eyeButton=button(bar,'Recenter (V)','campus-eye',svg(icons.eye),eye);
 const photo=button(bar,'Take Screenshot (P)','campus-photo',svg(icons.photo),snap);
 const video=button(bar,'Start or Stop Recording (B)','campus-video',svg(icons.video),record);
 const rec=add(dialog,'button','campus-rec','●  Stop Recording');rec.hidden=true;rec.onclick=record;
 bar.prepend(eyeButton,photo,video);
 const placed=bar.querySelector('.show-map');bar.prepend(placed);
 for(const b of bar.querySelectorAll('button'))b.title=b.getAttribute('aria-label');
 let timer=0,recorder=null,previous='',audio;
 toast.hidden=true;
 const announce=(t,ms=2600)=>{toast.hidden=false;toast.textContent=t;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,ms)};
 function eye(){
  w.first=!w.first;eyeButton.setAttribute('aria-pressed',String(w.first));closeAll();post();announce(w.first?'First-person view · Drag to look around':'Third-person view');stage.focus({preventScroll:true})
 }
 function download(blob,ext){
  if(!blob?.size)return announce('Save failed. Please try again.');
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;a.download='Campus-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.'+ext;
  dialog.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function snap(){
  try{canvas.toBlob(b=>{download(b,'png');if(b)announce('Screenshot saved · PNG')},'image/png')}catch(e){announce('Your browser cannot export screenshots.')}
 }
 function record(){
  if(recorder){if(recorder.state!=='inactive')recorder.stop();return}
  if(!canvas.captureStream||!globalThis.MediaRecorder)return announce('Your browser does not support canvas recording.');
  let stream;
  try{
   const type=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/mp4','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
   const chunks=[];stream=canvas.captureStream(30);
   const r=recorder=new MediaRecorder(stream,{...(type?{mimeType:type}:{}),videoBitsPerSecond:11000000});
   r.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
   r.onstop=()=>{
    const m=r.mimeType||type||'video/webm',blob=new Blob(chunks,{type:m});
    if(dialog.isConnected)download(blob,m.includes('mp4')?'mp4':'webm');
    else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Campus.'+(m.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
    stream.getTracks().forEach(t=>t.stop());recorder=null;
    video.innerHTML=svg(icons.video);rec.hidden=true;announce('Recording saved')
   };
   r.start(1500);video.innerHTML=svg(icons.stop);rec.hidden=false;
   announce('Recording in progress · B Stop')
  }catch(e){recorder=null;stream?.getTracks().forEach(t=>t.stop());announce('Unable to start recording.')}
 }
 function clean(){dialog.classList.toggle('clean-lens');closeAll();}
 let section=add(map,'div','map-title','Campus Exploration');
 const items=[...map.querySelectorAll('button')];
 const locations=add(map,'div','walk-destinations');
 locations.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
 for(const [i,[x,z,a,label]] of waypoints.entries()){
  const b=button(locations,label,'','<i>'+String(i+1).padStart(2,'0')+'</i>'+label,()=>go(i+10));b.dataset.go=i;
  b.style.cssText='white-space:nowrap;min-width:0;gap:5px;padding:0 6px;font-size:12px';
  if(label.length>15)b.style.gridColumn='1/-1'
 }
 const sky=add(map,'div','map-title','Seasons & Lighting');
 const seasons=add(map,'div','walk-seasons');
 for(const [i,b] of items.entries()){
  if(i===4){b.remove();continue}
  b.title=b.getAttribute('aria-label');seasons.append(b);
  b.insertAdjacentHTML('beforeend','<small>'+['Spring','Summer','Fall','Winter','','Day/Night','Rain'][i]+'</small>');
 }
 const more=add(map,'div','walk-options');
 button(more,'Time','', 'Pause Time',function(){w.frozen=!w.frozen;this.textContent=w.frozen?'Resume Time':'Pause Time';post()});
 w.ultra = true;
 add(map,'div','map-help','Arrow Keys / WASD Move · Space: Jump / Surface · E Interact<br>V Recenter · P Take Screenshot · B Record · F Hide HUD<br>H Return to Wardrobe · C Dive · M Map');
 function showMap(){compassButton.click()}
 loc.onclick=()=>compassButton.click();
 const verbs={door:'Open Courtyard Door',sail:'Board rowboat',bell:'Ring Bell Tower Bell',jet:'Toggle Fountain',pairs:'Library Memory Game',glass:'Stained Glass Puzzle',fit:'Open Wardrobe'};
 function locate(place){
  if(previous!==place){previous=place;loc.querySelector('span').textContent=place}
  eyeButton.setAttribute('aria-pressed',String(w.first));
  for(const b of locations.children)b.setAttribute('aria-pressed',String(waypoints[+b.dataset.go][3]===place));
  for(let i=0;i<4;i++)items[i].setAttribute('aria-pressed',String(w.season===i+1))
 }
 function nearby(mode){
  const label=mode==='door'&&w.door?'Close Courtyard Door':verbs[mode];
  if(label&&(spark.title!==label||spark.dataset.key!==keycap(w,'E'))){spark.title=label;spark.setAttribute('aria-label',label);spark.dataset.key=keycap(w,'E');spark.innerHTML='<kbd>'+spark.dataset.key+'</kbd> '+label}
 }
 function ring(){
  try{
   audio??=new AudioContext();audio.resume();
   for(const [hz,vol] of [[221,.09],[448,.085],[607,.04],[1168,.016],[1721,.008]]){
    const obj=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    obj.frequency.value=hz;gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.0001,t+4);
    obj.connect(gain).connect(audio.destination);obj.start();obj.stop(t+4.02)
   }
  }catch{}
  announce('The bell echoes through the courtyard.')
 }
 function act(mode){
  if(mode==='fit'){tool.click();return true}
  if(mode==='door'){
   if(Math.abs(w.z-38)<.59&&w.door){announce('Move clear of the doorway before closing the door.');return true}
   w.door=!w.door;post();announce(w.door?'Courtyard door opened · Walk forward to exit the cloister':'Courtyard door closed');return true
  }
  if(mode==='jet'){w.jetOff=!w.jetOff;post();announce(w.jetOff?'Fountain turned off':'Fountain turned on');return true}
  if(mode==='bell'){ring();return true}
  if(mode==='sail'){
   w.launchTender?.(w.z>100?2:1);
   
   return true
  }
  return false
 }
 return {locate,nearby,act,eye,snap,record,map:showMap,clean,dispose(){observer.disconnect();clearTimeout(timer);if(recorder)record();audio?.close?.()}}
}
