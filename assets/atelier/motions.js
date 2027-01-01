import {clips} from '../character/core/Animation/maid-catalog.js?v=777';
export function allowed(layout,sex){
 const rows=layout.groups?.[sex+'/motions']||[];
 const conf=new Map(rows.map(o=>[o.id,!o.hide]));
 return clips.filter(c=>conf.get(c.id)??(sex==='f'));
}
export function editor(dialog,draft,first,swap,runtime,save,back){
 const section=dialog.querySelector('.atelier-panel');
 section.innerHTML='<h2>Motion library</h2><div class="motion-tools"><button data-sex="m">Men</button><button data-sex="f">Women</button><output></output></div><div class="motion-tools"><input type="search" placeholder="Find a motion" aria-label="Find a motion"><button data-all>All</button><button data-none>None</button></div><div class="motion-list"></div><div class="atelier-status" role="status"></div><div class="atelier-actions"><button data-return>Back</button><button data-stop>Stop</button><button data-save>Save</button></div>';
 const el=s=>section.querySelector(s),list=el('.motion-list'),count=el('output'),query=el('input');
 let sex=first,visible,selected='',busy=false;
 function sync(){draft.groups[sex+'/motions']=clips.map(({id})=>({id,hide:!visible.has(id)}));count.value=visible.size+' / '+clips.length}
 function draw(){
  list.replaceChildren();const filter=query.value.toLowerCase();
  for(const [i,c] of clips.entries()){
   const title=String(i+1).padStart(3,'0')+'   '+c.name.replace(/^AGIA_Idle_/,'').replaceAll('_',' ');
   if(!title.toLowerCase().includes(filter))continue;
   const row=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input'),preview=document.createElement('button');
   check.type='checkbox';check.checked=visible.has(c.id);check.setAttribute('aria-label','Show '+title);
   check.onchange=()=>{if(check.checked)visible.add(c.id);else visible.delete(c.id);sync()};
   preview.textContent='▷   '+title;preview.dataset.clip=c.id;preview.setAttribute('aria-pressed',String(c.id===selected));
   preview.onclick=()=>{if(busy)return;selected=c.id;for(const b of list.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===preview));runtime.play(c.id,{manual:true})};
   label.append(check);row.append(label,preview);list.append(row);
  }
  count.value=visible.size+' / '+clips.length;
 }
 function show(s){sex=s;selected='';visible=new Set(allowed(draft,s).map(c=>c.id));for(const b of section.querySelectorAll('[data-sex]'))b.setAttribute('aria-pressed',String(b.dataset.sex===s));draw();list.scrollTop=0}
 for(const b of section.querySelectorAll('[data-sex]'))b.onclick=async()=>{
  if(busy||sex===b.dataset.sex)return;
  busy=section.inert=true;runtime.play('idle');
  try{await swap(b.dataset.sex);show(b.dataset.sex)}catch(e){el('.atelier-status').textContent=e.message}finally{busy=section.inert=false}
 };
 el('[data-all]').onclick=()=>{visible=new Set(clips.map(c=>c.id));sync();draw()};
 el('[data-none]').onclick=()=>{visible.clear();sync();draw()};
 el('[data-stop]').onclick=()=>{runtime.play('idle');selected='';draw()};
 el('[data-return]').onclick=()=>back();el('[data-save]').onclick=()=>save();
 query.oninput=draw;show(first);
}
