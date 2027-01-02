import {waypoints,halls,blocks,land,bend,bridgeX} from '../atelier/shore.js?v=777';
import {ports,portEdge} from '../gardens/plan.js';
import {pools,world} from '../isles/alpine/plan.js';
import {toWorld,river} from '../isles/sakura/plan.js';
import {icon} from '../gardens/compass.js';
const {abs,sin,cos,min,max,hypot}=Math, cap=(v,a,b)=>min(b,max(a,v));
const mapImage=new Image();let topo;
function prepare(){
 if(!mapImage.src){
  mapImage.src=new URL('./relief.webp',import.meta.url);
  fetch(new URL('./topo.json',import.meta.url)).then(r=>r.json()).then(t=>topo=t).catch(()=>{})
 }
}
export function atlas(host,w,go,close,signal){
 const screen=document.createElement('section');screen.className='ar-atlas';host.append(screen);
 screen.innerHTML='<div class="ar-paper"><canvas></canvas><div class="ar-pins"></div><div class="ar-readout"></div></div><header><strong>World Map</strong><div><button data-find>Find</button><button data-close>Close</button></div></header><div class="ar-search" hidden><input type="search" placeholder="Search destinations" aria-label="Search destinations"><div></div></div><section class="ar-question ar-frame" hidden><div></div><button>Yes</button><button>No</button><button>Place Marker</button></section><footer><button data-local><kbd>L</kbd> Local Map</button><button data-center><kbd>E</kbd> Current Location</button><button data-find><kbd>F</kbd> Find</button><span>Wheel &nbsp; Zoom</span><span>Drag &nbsp; Pan</span><time></time></footer>';
 const $=s=>screen.querySelector(s),canvas=$('canvas'),pins=$('.ar-pins'),q=$('.ar-question'),search=$('.ar-search'),input=$('input'),area=$('.ar-paper');
 const c=canvas.getContext('2d'),now=$('time');
 let A=0,B=0,K=1,W=0,H=0,local=false,prior,chosen,hot=-1,pan,ex=0,ey=0,last=0,dirty=true,job=0,rect;
 screen.hidden=true;
 function project(x,z){return [(x-A)*K+W/2,(z-B)*K*.81+H/2]}
 function reset(){rect=area.getBoundingClientRect();W=rect.width;H=rect.height;const r=min(2,devicePixelRatio);canvas.width=Math.round(W*r);canvas.height=Math.round(H*r);c.setTransform(r,0,0,r,0,0);dirty=true}
 function button(p,i){
  const tag=document.createElement('button');tag.type='button';tag.innerHTML=icon(i)+'<span>'+p[3]+'</span>';tag.setAttribute('aria-label',p[3]);tag.dataset.point=i;pins.append(tag);
  tag.onclick=()=>select(i);tag.onfocus=tag.onmouseenter=()=>{hot=i;dirty=true};tag.onmouseleave=()=>{hot=-1;dirty=true};return tag
 }
 const marks=waypoints.map(button),me=document.createElement('i');me.title='Current Location';pins.append(me);
 const labels=[['WISTERIA',-7,-96],['SAKURA',-298,449],['THE ORRERY',82,1150],['ALPINE COAST',227,267],['GLACIER RUN',943,555],['FROST LODGE',1535,411]];
 function draw(){
  if(!W||!H)return;
  c.fillStyle='#365665';c.fillRect(0,0,W,H);let [x,y]=project(-720,-280);
  if(mapImage.naturalWidth)c.drawImage(mapImage,x,y,4096*K/1.5,2304*K*.81/1.5);
  c.save();c.translate(W/2,H/2);c.scale(K,.81*K);c.translate(-A,-B);
  function line(path,s,width){
   c.beginPath();path.forEach(([x,z])=>c.lineTo(x,z));c.strokeStyle=s;c.lineWidth=width;c.stroke()
  }
  c.lineJoin='round';c.lineCap='round';
  if(topo){
   line(topo.trail,'#66859899',5.6);line(topo.trail,'#fffef0ed',3.7);
   line(Array.from({length:120},(_,i)=>[bend(i*.7-54),i*.7-54]),'#cbb894',3.23);
   for(let p of [[[-60,38],[53,38]],[[18,8],[18,-32],[7,-42],[-10,-42]],[[bridgeX,32],[bridgeX,65],[9,65],[9,39]],[[0,40],[0,34],[7,30]],[[-31,66],[-31,72.5]]])line(p,'#d0c7aa',2.8);
   line([[-36.5,65],[-36.5,74.69]],'#c5a987',1.8);line([[17.5,133.3],[17.5,141]],'#c5a987',1.8);line([[-42,62],[-42,142]],'#dcd3b4',4.9);
   for(let p of ports)line([[portEdge(p),p.z],[p.shore,p.z]],'#e1d3b4',4.2);
   for(const [a,b,r,s]of pools){let [x,z]=world(a,b);c.fillStyle='#79b7c6';c.fillRect(x-s,z-r,2*s,2*r)}
   for(let [x,z,r,s]of topo.boxes){
    c.fillStyle='#182d38a0';c.fillRect(x-r/2+1,z-s/2+1.8,r,s);
    c.fillStyle='#a29f8d';c.fillRect(x-r/2,z-s/2,r,s);
    c.fillStyle='#6a645e';c.fillRect(x-r/2,z,r,s*.5)
   }
   for(let b of [4,65])line([toWorld(river(b)-12,b),toWorld(river(b)+12,b)],'#c7ad90',3.7)
  }
  c.restore();
  c.font='bold 12px Georgia';c.textAlign='center';c.fillStyle='#edf7f4';c.shadowBlur=4;c.shadowColor='#071821';
  for(let [n,x,z]of labels){let [u,v]=project(x,z);c.fillText(n.split('').join(' '),u,v)}
  c.shadowBlur=0;
  let used=[],items=marks.map((tag,i)=>{const p=waypoints[i],[x,y]=project(...p);return{tag,i,x,y,s:(i===w.marker?-200:i===hot?-100:[9,24,37,46,56,58,27].includes(i)?-50:0)+i*.01}});
  for(let {tag,i,x,y} of items.sort((a,b)=>a.s-b.s)){
   tag.classList.toggle('marked',i===w.marker);
   if(x<5||x>W-5||y<6||y>H-6){tag.hidden=true;continue}
   let u=x,v=y,room=false;
   for(let r=0;r<=(K<.95?14:local?105:54);r+=12){
    for(let j=0;j<(r?12:1);j++){u=x+r*sin(j*.524);v=y-r*cos(j*.524);
     if(u>9&&u<W-9&&v>9&&v<H-9&&!used.some(([a,b])=>hypot(a-u,b-v)<26)){room=true;break}
    }if(room)break
   }
   tag.hidden=!room;if(!room)continue;
   used.push([u,v]);if(hypot(u-x,v-y)>4){line([[u,v],[x,y]],'#efe9ceaa',1);c.fillStyle='#fff';c.fillRect(x-1,y-1,2,2)}
   tag.style.left=u+'px';tag.style.top=v+'px';tag.classList.toggle('leftward',u>W*.65);
  }
  const [mx,my]=project(w.x,w.z);me.style.left=mx+'px';me.style.top=my+'px';me.style.transform='translate(-50%,-50%) rotate('+(-w.az)+'rad)';
  now.textContent=new Date().toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'});
  dirty=!mapImage.complete||!topo
 }
 function tick(t){
  if(screen.hidden)return;
  if(rect?.width!==area.clientWidth||rect?.height!==area.clientHeight)reset();
  let dt=min(.05,(t-last)*.001);last=t;
  if(q.hidden&&search.hidden&&!pan&&(ex||ey)){
   A+=ex*dt*210/K;B+=ey*dt*210/(K*.81);dirty=true
  }
  A=cap(A,-680,1960);B=cap(B,-201,1200);
  if(dirty)draw();job=requestAnimationFrame(tick)
 }
 function center(){A=w.x;B=w.z;dirty=true}
 function zoom(s,x=W/2,y=H/2){
  const n=cap(s,local?1.1:min(.26,W/2450,H/1090),local?20:10);A+=(x-W/2)*(1/K-1/n);B+=(y-H/2)*(1/K-1/n)/.81;K=n;dirty=true
 }
 function detail(){
  if(!local){prior=[A,B,K];const target=hot>=0?waypoints[hot]:null;if(target){A=target[0];B=target[1]}
   else if(hypot(A-w.x,B-w.z)*K<min(W,H)*.4)center();
   K=max(4.4,K*1.5)
  }else [A,B,K]=prior;
  local=!local;screen.classList.toggle('local',local);
  $('strong').textContent=local?'Local Map':'World Map';$('[data-local]').innerHTML='<kbd>L</kbd> '+(local?'World Map':'Local Map');
  reset();ex=ey=0
 }
 function select(i){chosen=i;ex=ey=0;search.hidden=true;q.hidden=false;q.firstChild.textContent='Fast travel to '+waypoints[i][3]+'?';q.lastChild.textContent=w.marker===i?'Remove Marker':'Place Marker';q.children[1].focus()}
 q.children[1].onclick=()=>{close();go(chosen+10)};
 q.children[2].onclick=()=>q.hidden=true;
 q.children[3].onclick=()=>{w.marker=w.marker===chosen?null:chosen;dirty=true;q.hidden=true};
 function find(){
  ex=ey=0;q.hidden=true;search.hidden=false;input.focus();input.select();input.oninput()
 }
 input.oninput=()=>{let list=search.lastChild;list.replaceChildren();
  waypoints.forEach((p,i)=>{if(!p[3].toLowerCase().includes(input.value.toLowerCase().trim()))return;
    const b=document.createElement('button');b.textContent=p[3];b.onclick=()=>{A=p[0];B=p[1];K=max(K,3);dirty=true;select(i)};list.append(b)
  });if(!list.children.length)list.textContent='No matching destinations.'
 };
 for(let b of screen.querySelectorAll('[data-find]'))b.onclick=find;
 $('[data-close]').onclick=close;$('[data-center]').onclick=center;$('[data-local]').onclick=detail;
 area.addEventListener('wheel',e=>{e.preventDefault();if(q.hidden)zoom(K*Math.exp(-cap(e.deltaY,-180,180)*.0019),e.clientX-rect.left,e.clientY-rect.top)},{passive:false});
 area.onpointerdown=e=>{if(e.target.closest('button')||!q.hidden)return;search.hidden=true;pan=[e.clientX,e.clientY];area.setPointerCapture(e.pointerId)};
 area.onpointermove=e=>{
  const x=e.clientX-rect.left,y=e.clientY-rect.top;
  ex=ey=0;
  if(pan){A-=(e.clientX-pan[0])/K;B-=(e.clientY-pan[1])/(K*.81);pan=[e.clientX,e.clientY];dirty=true}
  else if(!e.target.closest('button')){ex=x<30?-1:x>W-30?1:0;ey=y<32?-1:y>H-36?1:0}
 };
 area.onlostpointercapture=area.onpointerup=()=>pan=null;
 area.onpointerleave=()=>ex=ey=0;
 screen.onpointermove=e=>{if(!area.contains(e.target)&&!local){ex=e.clientX<26?-1:e.clientX>innerWidth-26?1:0;ey=e.clientY<24?-1:e.clientY>innerHeight-24?1:0}};
 return {open(){prepare();screen.hidden=false;reset();K=min(W/2450,H/1090);A=645;B=494;
  ex=ey=0;q.hidden=search.hidden=true;dirty=true;job=requestAnimationFrame(tick)},
 key(e){if(e.code==='Escape'){if(!q.hidden)q.hidden=true;else if(!search.hidden)search.hidden=true;else if(local)detail();else close();return}
  if(!search.hidden&&e.target===input){if(e.code==='Enter')search.lastChild.firstElementChild?.click();return}
  if(!q.hidden){if(e.code==='Enter')q.children[1].click();return}
  if(e.code==='KeyL')detail();if(e.code==='KeyF')find();if(e.code==='KeyE')center();if(e.code==='KeyM')close()
 },hide(){cancelAnimationFrame(job);if(local)detail();screen.hidden=true},get active(){return !screen.hidden}}
}
