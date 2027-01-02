import {walkbar} from './walkbar.js';
import {allowed} from './motions.js?v=777';
import {current} from './layout.js?v=777';
import {silhouettes} from './icons.js?v=777';
export function add(parent,tag,cls,body=''){
 const a=document.createElement(tag);a.className=cls;a.innerHTML=body;parent.append(a);return a;
}
export const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+d+'"/></svg>';
export function button(parent,name,cls,icon,click){
 const b=add(parent,'button',cls,icon);b.type='button';b.setAttribute('aria-label',name);b.onclick=click;return b
}
const close='M6 6l12 12M18 6L6 18',star='M12 2q.6 9 10 10-9.4.5-10 10-.6-9.5-10-10Q11.4 11 12 2Z';
const person='M14 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0m-10 2 8 3 8-3m-8 3v5m-5 6 5-6 5 6';
const compass='M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 7l-2 7-6 3 2-7z';
const moon='M20 15A8.9 8.9 0 0 1 9 4a8.4 8.4 0 1 0 11 11ZM18 3v6M15 6h6';
const drops='M6 14a4 4 0 1 1 .2-8A6 6 0 0 1 18 8a3 3 0 0 1 0 6H6M9 17l-2 4M13 17l-2 4M17 17l-2 4';
const school='M2 10l10-7 10 7M4 10h16M6 13v6m6-6v6m6-6v6M3 21h18';
const seasonIcons=['M12 18a3.6 3.6 0 1 1-6-4 3.6 3.6 0 1 1 3-6 3.6 3.6 0 1 1 6 0 3.6 3.6 0 1 1 3 6 3.6 3.6 0 1 1-6 4ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0','M3 14q2-2 5 0t5 0t5 0t4 0M3 19q2-2 5 0t5 0t5 0t4 0M7 10a5 5 0 0 1 10 0M12 2v1M4 5l1 1M20 5l-1 1','M4 21Q15 19 19 3 2 5 5 17q8 3 14-14M3 21l10-10','M2 12h20M7 3l10 18M17 3L7 21M4 9l3 3-3 3M20 9l-3 3 3 3M11 4l-1 4-4-1M18 17l-4-1-1 4'];
function glass(){
 let art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><path fill="#18324a" d="M0 0h300v300H0z"/><g stroke="#ffdc93" stroke-width="4"><circle cx="150" cy="150" r="144" fill="#5e2849"/>';
 for(let i=0;i<12;i++)art+='<ellipse transform="rotate('+30*i+' 150 150)" cx="150" cy="68" rx="19" ry="53" fill="'+['#70b79b','#d97549','#79b2d6','#933864','#d19e57'][i%5]+'"/>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(art+'<circle cx="150" cy="150" r="33" fill="#ffe5a3"/></g></svg>')+'")'
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export function playBoard(parent,mode,finish){
 const panel=add(parent,'section','shore-puzzle '+mode);
 const cancel=button(panel,'Close','mini-close',svg(close),finish);
 const tray=add(panel,'div','puzzle-grid'),pieces=[],tiles=[],memory=mode==='pairs',symbols=['☾','✦','♧','♜','✧','⚓'];
 const values=shuffle(Array.from({length:memory?12:9},(_,i)=>memory?i%6:i));
 if(!memory&&values.every((n,i)=>n===i))values.reverse();
 const image=memory?'':glass();let first=-1,waiting=false,total=0;
 function paint(i,shown=false){
  const v=values[i],b=tiles[i];b.setAttribute('aria-pressed',String(shown));
  if(memory)b.textContent=shown?symbols[v]:'';
  else{b.style.backgroundImage=image;b.style.backgroundPosition=(v%3)*50+'% '+(Math.floor(v/3)*50)+'%'}
 }
 function choose(i){
  if(waiting||tiles[i].disabled)return;
  if(first<0){first=i;paint(i,true);return}
  const j=first;first=-1;
  if(!memory){
   [values[i],values[j]]=[values[j],values[i]];paint(i);paint(j);
   if(!values.every((n,k)=>n===k))return;
  }else{
   if(i===j){paint(i);return}
   paint(i,true);
   if(values[i]!==values[j]){
    waiting=true;setTimeout(()=>{paint(i);paint(j);waiting=false},660);return;
   }
   tiles[i].disabled=tiles[j].disabled=true;
   if(++total<6)return
  }
  waiting=true;panel.classList.add('won');cancel.innerHTML=svg('M4 13l5 5L20 6');
  try{localStorage.setItem('v777.puzzle.'+mode,'1')}catch{}
 }
 for(let i=0;i<values.length;i++){
   tiles.push(button(tray,String(i+1),'piece','',()=>choose(i)));paint(i);
 }
 return panel
}
export function activities(dialog,tool,runtime,w,go,stop,post){
 const bar=add(dialog,'nav','shore-buttons'),strip=add(dialog,'aside','shore-strip'),map=add(dialog,'aside','shore-map');
 let options=[],page=0,board,currentGame='',selected='',sex;
 const play=button(bar,'Actions','show-actions',svg(person),()=>{map.hidden=true;strip.hidden=!strip.hidden;if(!strip.hidden)fill()});
 const compassButton=button(bar,'Destinations','show-map',svg(compass),()=>{strip.hidden=true;map.hidden=!map.hidden});
 bar.append(tool);
 const exit=button(bar,'Exit','world-exit','Exit',null);
 const spark=button(dialog,'Puzzle','shore-star',svg(star),()=>openBoard());
 function openBoard(){
  if(!currentGame||board)return;
  closeAll();stop();if(walkUI.act(currentGame))return;board=playBoard(dialog,currentGame,()=>closeAll());
  dialog.classList.add('gaming')
 }
 for(const [i,d] of seasonIcons.entries())button(map,['Spring','Summer','Autumn','Winter'][i],'',svg(d),()=>go(i+1));
 button(map,'Campus','',svg(school),()=>go(5));
 button(map,'Sky','',svg(moon),()=>{w.sunJump++;post()});
 button(map,'Rain','',svg(drops),()=>{w.storm++;post()});
 function fill(){
   strip.replaceChildren();
   const count=10,n=Math.ceil(options.length/count);
   const list=add(strip,'div','strip-icons');
   for(const c of options.slice(page*count,page*count+count)){
    const [x,y,p]=silhouettes[c.id];
    const icon='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="'+p+'" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle fill="currentColor" cx="'+x+'" cy="'+y+'" r="3.65"/></svg>';
    const b=button(list,c.name,'',icon,()=>{
      stop();selected=runtime.action===c.id?'':c.id;
      runtime.play(selected||'idle',{manual:true});
      for(const u of list.children)u.setAttribute('aria-pressed',String(u===b&&!!selected));
    });
    b.dataset.motion=c.id;b.setAttribute('aria-pressed',String(selected===c.id&&runtime.action===c.id));
   }
   const row=add(strip,'footer','');
   const prev=button(row,'Previous','',svg('M15 5l-7 7 7 7'),()=>{page--;fill()});prev.hidden=page===0;
   add(row,'output','',String(page+1)+' / '+n);
   const next=button(row,'Next','',svg('M9 5l7 7-7 7'),()=>{page++;fill()});next.hidden=page>=n-1;
 }
 function closeAll(){
  const active=!!board||!map.hidden||!strip.hidden;
  map.hidden=strip.hidden=true;
  if(board){board.remove();board=null;dialog.classList.remove('gaming')}
  return active
 }
 const walkUI=walkbar({dialog,bar,map,strip,w,go,post,stop,tool,closeAll,add,button,svg,spark,compassButton});
 spark.hidden=map.hidden=strip.hidden=true;
 return {...walkUI,exit,closeAll,openBoard,get blocked(){return !!board},
  setSex(next){if(next===sex)return;sex=next;page=0;selected='';options=allowed(current(),sex);play.hidden=!options.length;if(!strip.hidden)fill()},
  nearby(mode){walkUI.nearby(mode);currentGame=mode;spark.hidden=!mode;try{spark.classList.toggle('cleared',!!mode&&!!localStorage.getItem('v777.puzzle.'+mode))}catch{}}
 }
}
