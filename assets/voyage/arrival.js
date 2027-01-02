import {loadGround} from '../isles/land.js';
let opening;
const scenes=[
['Wisteria Cloister','Beyond the dressing room, the courtyard path leads down to Stone Bridge.'],
['The Academy','Look back from the bridge at sunset. The last light catches the highest windows first.'],
['The Shrine Steps','Seven flights of vermilion steps climb the hillside. Pause at a landing to look back through the gates.'],
['Frost Lodge','From the summit, take the long ski run down to the coast or watch the slopes from a gondola.'],
['Stone Bridge','Take a rowboat from the landing. The shore lights make a good guide on the way back.'],
['The Royal Hall','A scarlet runner leads to the throne. Look along the side aisles for brass globes and shelves of books.'],
['The Orrery','A small rocky island beyond the coast is home to a model of the heavens.'],
['Sunlit Reef','The aquarium galleries sit below the waves. Look up as you pass beneath the glass.'],
['Onsen Town','Listen for the springs pouring from the wooden spouts. Move away from your seat to start swimming.'],
['Aurora','Two pools travel with the ship. One lies inside the glasshouse and the other looks out over the sea.'],
['The Waterways','The river turns through the old town. Look for the steps down to the water.'],
['Ocean Pier','Stand by a gondola window as the Ferris wheel lifts you above the water park.'],
['Below the Surface','In deep water, dive to see the light shift overhead. Surface beside a clear bank to climb out.'],
['Glacier Run','Collect skis at the summit. The long turns open toward the sea.'],
['The Library','The archipelago keeps its stories under tall windows and vaulted ceilings.'],
['Lantern Market','Follow the glow of the lanterns to the dance pavilion on Sakura Island.'],
['Panorama Pool','Swim above the clouds at Frost Lodge. Look for the line where the water meets the sky.'],
['After the Rain','An umbrella opens when you step outside in the rain. Find shelter under the cloisters.'],
['The Mountain Lake','The world map shows both the shore and the high country. Zoom in to see neighboring landmarks.'],
['Sakura Island','Look for foxes guarding the shrine. A path of red gates climbs through the trees.'],
['The Outer Coast','Mark a destination on the map, then turn on the compass in Controls to follow it.']
];
export function arrival(host,canvas,direct=false){
 if(!direct&&opening){const api=opening;opening=null;api.attach(host,canvas);return api}
 const box=document.createElement('div');
 box.className='ar-load';box.innerHTML='<div class="ar-scene"></div><div class="ar-scene"></div><div class="ar-crest">✧ &nbsp; M O O N R I S E &nbsp; ✧</div><section><h2></h2><p></p></section><footer><div><span></span><small></small></div><div class="ar-track" role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100"><i></i></div></footer>';
 host.append(box);
 const $=n=>box.querySelector(n),layers=box.querySelectorAll('.ar-scene');
 let turn=0,queue=[],value=0,done=false,ready=false,frame=0,delay,interval;
 const start=performance.now();
 let last=-1,ticket=0;
 function show(id){
  const token=++ticket;last=id;
  const img=new Image(),layer=layers[turn];
  img.onload=()=>{if(done||token!==ticket)return;layer.style.backgroundImage='url("'+img.src+'")';layer.classList.add('lit');layers[1-turn].classList.remove('lit');turn=1-turn;$('h2').textContent=scenes[id][0];$('p').textContent=scenes[id][1]};
  img.src=new URL(id?'art/'+id+'.webp':'../atelier/rooms/6.webp',import.meta.url)
 }
 show(0);
 interval=setInterval(()=>{
  if(!queue.length){queue=Array.from({length:20},(_,i)=>i+1);for(let i=19;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}}
  if(queue.at(-1)===last)queue.unshift(queue.pop());
  show(queue.pop())
 },7700);
 let stamp=0,progress=3,ground=false,pending=false;
 function step(n,stage){
   progress=Math.max(progress,Math.min(100,n));if(stage)box.dataset.stage=stage;
 }
 function draw(t){
  if(done)return;
  value+=(progress-value)*(1-Math.exp(-Math.min(.18,(t-(stamp||t-17))/1000)*6));stamp=t;
  const seconds=(t-start)/1000,p=progress===100&&value>99?100:Math.floor(value);
  $('.ar-track i').style.width=value+'%';$('.ar-track').setAttribute('aria-valuenow',p);
  $('footer span').textContent=(box.dataset.stage||'Preparing the islands')+'   ·   '+p+'%';
  $('footer small').textContent=p===100?'Ready':seconds<1||progress<10?'Estimating time…':(p>94?'Finishing…':'About '+Math.max(1,Math.round(seconds*(100-progress)/progress))+' s left');
  if(p===100){box.classList.add('ar-done');done=true;clearInterval(interval);delay=setTimeout(()=>box.remove(),430);return}
  frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw);
 const observer=new MutationObserver(tick);
 function tick(){
   if(canvas?.dataset.campus==='ready'&&ready&&ground)step(100,'Wisteria Cloister');
   else if(canvas?.dataset.campus==='loading'&&ground)step(93,'Lighting the cloister')
 }
 function attach(host,view){
  canvas=view;host.append(box);
  observer.observe(canvas,{attributeFilter:['data-campus']});
  step(64,'Opening the wardrobe');
  loadGround().then(()=>{
   ground=true;step(80,'Building the islands');tick()
  }).catch(()=>fail('The island survey could not be read. Check that all three archives are in the same folder.'))
 }
 function fail(message){
  if(done||pending)return;pending=true;
  box.dataset.stage=message;
  const b=document.createElement('button');b.textContent='Reload';b.onclick=()=>location.reload();box.append(b)
 }
 const timeout=setTimeout(()=>{if(done)return;const b=document.createElement('button');b.textContent='Return to Portfolio';b.onclick=()=>{location.href=new URL('../../index.html',import.meta.url)};box.append(b)},90000);
 const api={step,attach,finish(){ready=true;step(86,'Preparing your character');tick()},dispose(){done=true;clearInterval(interval);clearTimeout(timeout);clearTimeout(delay);cancelAnimationFrame(frame);observer.disconnect();box.remove();if(opening===api)opening=null}};
 if(direct)opening=api;else attach(host,canvas);
 return api
}
