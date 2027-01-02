import {waypoints} from '../atelier/shore.js?v=777'
import {delta,pi} from './plan.js'
const glyphs=['✥','⚓','♰','♢','▤','⌒','♱','☼','◉','❦','⚊','⚓','⚓','⚓','☉','⌂','✿','▥','♜','♨','❀','♒','❧','⛩','✢','♧','♖','♨','❖','✤','♫','✺','⚓','≋','♪','⛩','⚘','✧','⌂','♨','≋','♨','♜','⛷','◈','◇','☸','♞','♖','▦','⚓','≋','∿','↻','⇣','♒','♓','◁','♛','✥','≈','≋','↺','↷','⇊','☀','❃','✴'];
const {atan2,hypot,abs}=Math;
function symbol(i){
 // Different engraved silhouettes for the pier, maze, coasters and summit stations.
 const n=waypoints[i][3],g=glyphs[i]||'✦';
 let d=/Pier|Harbor|Landing/.test(n)?'M4 15Q12 24 20 15L12 18V7M8 10H16M12 7a2 2 0 1 0-.1 0':
 /Shrine|Torii/.test(n)?'M2 4Q12 7 22 4M4 9H20M7 6L6 21M17 6L18 21M11 6V9':
 /Gondola/.test(n)?'M2 7L22 2M12 5V9M6 9H18L20 18L17 21H7L4 18ZM12 10V16M5 16H19':
 /Wheel/.test(n)?'M12 10m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0M5 6L19 14M5 14L19 6M12 2V10L7 22M12 10L17 22':
 /Castle|Cathedral/.test(n)?'M3 21V8L6 3L9 8V11H15V8L18 3L21 8V21H14V16Q12 12 10 16V21Z':
 /Rowboat/.test(n)?'M2 13Q12 17 22 13L18 19H6ZM5 4L18 16M19 4L6 16':
 /Diving/.test(n)?'M3 19H21M7 16V4H19M3 16V6H7M3 10H7M3 14H7':
 /Library/.test(n)?'M3 5Q9 4 12 8Q16 4 21 5V18Q16 17 12 20Q8 17 3 18ZM12 8V20':
 /Pool|Lagoon|Falls/.test(n)?'M4 8Q7 5 11 8T20 8M3 13Q6 10 10 13T21 13M4 18Q7 15 11 18T20 18':
 /Dining/.test(n)?'M4 4V10L8 12V21M8 4V11M12 4V10L8 12M19 4Q13 12 19 13V21':
 /Aquarium/.test(n)?'M3 12Q9 1 18 12Q9 23 3 12ZM18 12L22 7V17ZM8 11V12':
 /Ski|Summit/.test(n)?'M2 19L10 4L14 12L17 7L22 19ZM7 10L11 12L12 9':'';
 return (d?'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>':'<b>'+g+'</b>')+'<small>'+String(i+1).padStart(2,'0')+'</small>'
}
export const icon=i=>symbol(i).split('<small>')[0];
export function hud(dialog,ui){
 let css=document.createElement('style');css.textContent=`
 .voyager{position:absolute;inset:0;pointer-events:none;z-index:20;color:#fff4d8;font:14px Georgia,serif;text-shadow:0 1px 3px #001225}
 .voyager [hidden],.voyager[hidden],.clean-lens .voyager,dialog:not(.camera-mode) .voyager,dialog:has(.shore-map:not([hidden]),.shore-strip:not([hidden])) .voyager{display:none!important}
 .voyager button,.voyager aside,.voyager .s4-game{pointer-events:auto}
 .voyager button,.voyager .prompt span,.voyager .n-status,.voyager output{font:14px Georgia,serif;border-radius:24px;background:#07131ee6;border:1px solid #f5d89f88;padding:9px 16px;color:#fff4d8;white-space:nowrap}
 .voyager button:hover,.voyager button:focus-visible{background:#234656;border-color:#ffd280;cursor:pointer}
 .voyager .n-tools,.voyager .s4-open{position:absolute;left:2.4%;bottom:18%}
 .voyager .prompt,.voyager .n-line,.voyager .s4-action,.voyager .n-status,.voyager output,.voyager .s4-game{position:absolute;bottom:11%;left:50%;transform:translateX(-50%);display:flex;gap:8px;justify-content:center;align-items:center;max-width:95%;flex-wrap:wrap}
 .voyager output,.voyager .n-status{bottom:18%;font-size:13px}.voyager output{bottom:auto;top:15%;z-index:4}
 .voyager aside{z-index:3;position:absolute;top:49%;left:50%;transform:translate(-50%,-50%);width:min(760px,84%);box-sizing:border-box;background:#030e19f5;border:1px solid #ffc97e75;box-shadow:0 18px 80px #0007;border-radius:20px;padding:24px;max-height:74%;overflow:auto}
 .voyager aside header,.voyager aside footer,.s4-body{display:flex;gap:16px;justify-content:space-between;align-items:center}.voyager aside h2,.voyager aside h3{letter-spacing:.035em;color:#ffe3aa;margin:13px 0}
 .voyager aside button{padding:8px 12px;margin:3px}.voyager aside figure{position:relative;margin:0;width:48%;flex-shrink:0}
 .s4-places{display:flex;flex-wrap:wrap;max-height:48vh;overflow:auto}.s4-body canvas{width:100%;height:auto}.s4-body figure i{position:absolute;display:block;width:10px;height:10px;border:1px solid #fff;border-radius:50%;background:#fc5744;transform:translate(-50%,-50%)}
 .voyager .s4-game{background:#051625dc;padding:15px;border-radius:12px}.voyager .s4-game div{height:8px;width:190px;background:linear-gradient(90deg,#678,#678 43%,gold 44%,gold 56%,#678 57%);position:relative}.s4-game div i{position:absolute;width:5px;height:14px;top:-3px;background:white}
 .voyager .bearing{position:absolute;top:16px;left:50%;transform:translateX(-50%);height:61px;width:min(48vw,670px);overflow:hidden;background:linear-gradient(90deg,transparent,#06172866,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
 .bearing:before{content:'';position:absolute;inset:23px 0 auto;height:7px;border-top:1px solid #fff5dbaa;background:repeating-linear-gradient(90deg,#ffedc699 0 1px,transparent 1px 3.125%)}
 .bearing:after{content:'◆';color:#ffdb90;position:absolute;top:15px;left:50%;transform:translateX(-50%);font-size:13px}
 .bearing em,.bearing i{position:absolute;transform:translateX(-50%);top:0;font:bold 12px system-ui;white-space:nowrap;filter:drop-shadow(0 1px 2px #04243a)}
 .bearing i{top:31px;color:#ffeaaf;display:flex;align-items:center;gap:3px}.bearing i b{font:19px Georgia}.bearing i svg{width:20px;height:20px;stroke:currentColor;stroke-width:1.6;fill:none;stroke-linecap:round;stroke-linejoin:round}.bearing i small{font:10px system-ui}.bearing i span{font:12px Georgia;color:white}
 .shore-map .walk-destinations{overflow:auto;max-height:41vh;scrollbar-width:thin;grid-auto-rows:33px}.shore-map .walk-destinations button{flex-shrink:0}
 `;dialog.append(css);
 const el=(name,c)=>{const e=document.createElement(name);e.className=c;ui.append(e);return e};
 const bar=el('div','bearing'),aside=el('div','prompt'),note=el('output','');note.hidden=aside.hidden=true;
 bar.hidden=true;const labels=['N','NE','E','SE','S','SW','W','NW'].map((s,i)=>{const e=document.createElement('em');e.textContent=s;bar.append(e);return e});
 const distance=document.createElement('strong'),name=document.createElement('span');
 bar.append(distance,name);
 let tips=waypoints.map((p,i)=>{let tag=document.createElement('i');tag.innerHTML=symbol(i);bar.append(tag);let title=document.createElement('span');tag.append(title);return {tag,title,p,i}});
 let timer,last='',clock=-50;
 return {aside,say(text,duration=2){note.textContent=text;note.hidden=!text;clearTimeout(timer);timer=setTimeout(()=>note.hidden=true,duration*1000)},
 update(w){
   bar.hidden=!w.compass||!!w.booked||!!w.deep||!!w.subsea;if(bar.hidden||w.time-clock<.036)return;clock=w.time;
   const pos=d=>50+d*34;
   labels.forEach((e,i)=>e.style.left=pos(delta(w.az,-i*pi/4))+'%');
   let seen=[],options=[];distance.textContent='';name.textContent='';
   for(let e of tips){
    let [x,z]=e.p,d=hypot(x-w.x,z-w.z),a=delta(atan2(x-w.x,z-w.z),w.az+pi);
    e.tag.hidden=true;
    if(abs(a)>1.38||d<1.5||d>340&&!w.ship&&e.i!==w.marker)continue;
    e.x=pos(-a);e.d=d;e.tag.classList.toggle('tracked',w.marker===e.i);options.push(e)
   }
   options.sort((a,b)=>Number(b.i===w.marker)-Number(a.i===w.marker)||(abs(a.x-50)+.046*a.d)-(abs(b.x-50)+.046*b.d));
   for(let e of options){
    let label=seen.length===0,lo=e.x-3.1,hi=e.x+3.1;
    if(seen.some(v=>lo<v[1]&&hi>v[0]))continue;seen.push([lo,hi]);
    e.tag.hidden=false;e.tag.style.left=e.x+'%';if(label){name.textContent=e.p[3];distance.textContent=Math.round(e.d)+' m'}
    if(seen.length===5)break
   }
   labels.forEach(e=>{let x=parseFloat(e.style.left);e.hidden=abs(x-50)<4||seen.some(([a,b])=>x>a-1.7&&x<b+1.7)})
 },dispose(){clearTimeout(timer);css.remove();ui.remove()}}
}
