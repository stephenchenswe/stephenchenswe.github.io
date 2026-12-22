const categories={set:'Outfits',hair:'Hair',hat:'Headwear',eyes:'Eyewear',top:'Tops',tie:'Ties',scarf:'Scarves',bottom:'Bottoms',shoes:'Shoes'};
const styles={crop:'French crop',part:'Side part',quiff:'Quiff',curtains:'Middle part',sweep:'Brush back'};
const names={
  seminar:'Seminar',boathouse:'Rowing club',cricket:'Cricket',archives:'Tweed',quad:'Winter',
  doctoral:'Doctoral',doctor:'Doctor',werewolf:'Wolf',space:'Space',formal:'Formal',
  'school-a':'Merlot','school-b':'Regent',combat:'Tactical',butler:'Butler',
  kimono:'Kimono',black:'Midnight',gray:'Slate',free:'Snow'
};
const shoes={classic:'Black buckle',seminar:'Oxford',boathouse:'Penny loafer',cricket:'Suede',archives:'Brogue',quad:'Chelsea'};
const storageKey='stephen.fitting.v1';
const src=file=>new URL(file,import.meta.url).href;
const delay=t=>new Promise(done=>setTimeout(done,t));
const nextFrame=()=>new Promise(done=>requestAnimationFrame(done));
const same=(a,b)=>Object.keys(categories).every(key=>a[key]===b[key]);
const outfit=item=>Object.fromEntries(item.slots.map(key=>[key,key==='shoes'&&item.id==='seminar'?'classic':item.id]));
const required=['top','bottom','shoes'];
const initialTab='set';

function curtains(layer,reduce) {
  const images=new Map(),ctx=layer.getContext('2d');
  function get(k){
    if(!images.has(k)){
      const img=new Image();
      img.src=src('drape/'+k+'.webp');
      images.set(k,img);
    }
    return images.get(k);
  }
  function paint(k){
    const image=get(k);
    if(!image.naturalWidth)return false;
    ctx.clearRect(0,0,layer.width,layer.height);
    ctx.drawImage(image,0,0,layer.width,layer.height);
    return true;
  }
  const spans=[[33,46],[66,90]];
  const ready=Promise.all([0,46,...spans.flatMap(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i))].map(async k=>{
    const img=get(k);
    try{await img.decode();if(k===0)paint(0)}catch{}
  }));
  async function run(from,to){
    let start=performance.now(),last=-1;
    do{
      const n=Math.min(to,from+Math.floor((performance.now()-start)*.03));
      if(n!==last)paint(n);
      last=n;
      if(n>=to)return;
      await nextFrame();
    }while(true);
  }
  return async change=>{
    if(reduce.matches)return change();
    await ready;
    await run(...spans[0]);
    const canCover=paint(46);
    layer.parentElement.classList.toggle('covered',!canCover);
    try{
      const [result]=await Promise.all([change().then(()=>null,e=>e),delay(2000/3)]);
      if(result)throw result;
    }finally{
      layer.parentElement.classList.remove('covered');
      await run(...spans[1]);
      paint(0);
    }
  };
}

export function fittingRoom({button,chosen,load,runtime,canvas,reduce,change,before,after}){
  let index=new Map([[chosen.id,chosen]]),loading,live=outfit(chosen),dialog=null;
  async function catalog(){
    if(index.size>1)return;
    loading??=load().then(({outfits})=>{
      for(const o of outfits)if(o.rig===chosen.rig&&o.slots&&o.sha256&&/^[a-z-]+[.]glb$/.test(o.file))index.set(o.id,o);
    }).finally(()=>loading=null);
    await loading;
  }
  function resolve(look){
    if(!look||required.some(k=>!look[k]))throw Error('Missing selection');
    const parts={};
    for(const [key,id] of Object.entries(look)){
      if(key==='shoes'&&id==='classic'){parts[key]=id;continue}
      if(key==='hair'&&Object.hasOwn(styles,id)){parts[key]=id;continue}
      if(!index.get(id)?.slots.includes(key))throw Error('Unknown piece');
      parts[key]=id;
    }
    const ids=new Set([parts.top,...Object.entries(parts).filter(([k])=>k!=='hair').map(([,v])=>v==='classic'?'seminar':v)]);
    return {...index.get(parts.top),look:parts,sources:Array.from(ids,id=>index.get(id))};
  }
  async function apply(look){
    if(same(live,look))return;
    if(!await change(resolve(look)))throw Error('Unable to fit look');
    live={...look};
  }
  function store(){
    try{localStorage.setItem(storageKey,JSON.stringify(live));return true}catch{return false}
  }
  async function restore(){
    let stored;
    try{stored=JSON.parse(localStorage.getItem(storageKey))}catch{}
    if(!stored||same(live,stored))return;
    try{
      await catalog();
      const fallback=outfit(chosen), restored={};
      for(const [key,id] of Object.entries(stored)){
        if((key==='hair'&&Object.hasOwn(styles,id))||(key==='shoes'&&id==='classic')||index.get(id)?.slots.includes(key))restored[key]=id;
      }
      for(const key of required) restored[key]??=fallback[key];
      await apply(restored);
      if(!same(stored,restored))store();
    }catch{}
  }
  async function open(){
    if(dialog||!before())return;
    const baseline={...live},parent=canvas.parentElement,anchor=canvas.nextSibling;
    const previous=[runtime.rotation,runtime.tilt,runtime.roll];
    let tab=initialTab,busy=false;
    dialog=document.createElement('dialog');
    dialog.className='fitting-room';
    dialog.setAttribute('aria-label','Wardrobe Room');
    dialog.innerHTML=`<div class="atelier-layout">
      <div class="atelier-stage">
        <div class="atelier-booth">
          <i class="atelier-post"></i><i class="atelier-floor"></i>
          <img class="atelier-ring" src="${src('drape/room.webp')}" alt="">
          <i class="atelier-shadow"></i>
          <canvas class="atelier-silk" width="840" height="1120"></canvas>
        </div>
      </div>
      <section class="atelier-panel" aria-label="Clothing">
        <div class="atelier-title"><i aria-hidden="true">✦</i><h2>Wardrobe Room</h2><i aria-hidden="true">✦</i></div>
        <div class="atelier-body"><div class="atelier-tabs" role="group" aria-label="Categories"></div>
          <div class="atelier-tiles" role="group" aria-label="Items"></div>
        </div>
        <span class="atelier-status" role="status"></span>
        <div class="atelier-actions"><button data-do="back">Back</button><button data-do="reset">Reset</button><button data-do="save">Save</button></div>
      </section></div>`;
    const el=key=>dialog.querySelector('.atelier-'+key);
    const tabs=el('tabs'),tiles=el('tiles'),status=el('status'),stage=el('stage'),silk=el('silk');
    document.body.append(dialog);
    document.documentElement.classList.add('fitting-open');
    silk.before(canvas);
    dialog.showModal();
    runtime.setViewTilt(0,0);runtime.setRotation(0);runtime.play('idle');
    runtime.fitting(!reduce.matches);runtime.resized();
    const transition=curtains(silk,reduce);
    const observer=new ResizeObserver(()=>runtime.resized());observer.observe(stage);
    let pan=null;
    stage.onpointerdown=e=>{if(busy)return;pan=e.clientX;stage.setPointerCapture(e.pointerId)};
    stage.onpointermove=e=>{if(pan===null)return;runtime.rotateBy((e.clientX-pan)*.62);pan=e.clientX};
    stage.onlostpointercapture=()=>pan=null;
    stage.ondblclick=()=>runtime.setRotation(0);
    function mark(){
      for(const child of tiles.children){
        const id=child.dataset.id;
        const value=tab==='shoes'&&live.shoes==='doctoral'?'classic':live[tab];
        const selected=tab==='set'?same({...live,hair:undefined},outfit(index.get(id))):(value||'')===id;
        child.setAttribute('aria-pressed',String(selected));
      }
    }
    function draw(){
      for(const child of tabs.children)child.setAttribute('aria-pressed',String(child.dataset.key===tab));
      tiles.replaceChildren();
      function item(id,label,image){
        const b=document.createElement('button');b.type='button';b.dataset.id=id;
        b.title=label;
        if(image){
          const pic=new Image();pic.alt='';pic.src=src('items/'+image+'.webp?v='+(id==='school-a'||id==='school-b'?'185':'181'));b.append(pic);
        }else{
          const icon=document.createElement('i');icon.textContent='∅';icon.ariaHidden='true';b.append(icon);
        }
        const span=document.createElement('span');span.textContent=label;b.append(span);
        b.onclick=()=>{
          const next=tab==='set'?outfit(index.get(id)):{...live,[tab]:id};
          if(tab==='set'&&live.hair)next.hair=live.hair;
          if(!id)delete next[tab];
          void dress(next);
        };
        tiles.append(b);
      }
      if(tab==='hair'){
        item('','Original','original-hair');
        for(const [id,label] of Object.entries(styles))item(id,label,id+'-hair');
      }else if(tab!=='set'&&!required.includes(tab))item('','None');
      if(tab==='shoes')item('classic',shoes.classic,'seminar-classic');
      for(const o of index.values()){
        if(tab!=='set'&&!o.slots.includes(tab))continue;
        if(tab==='shoes'&&o.id==='doctoral')continue;
        item(o.id,tab==='shoes'&&shoes[o.id]||names[o.id]||o.label,o.id+'-'+tab);
      }
      mark();tiles.scrollTop=0;
    }
    for(const [key,label] of Object.entries(categories)){
      const b=document.createElement('button');b.type='button';b.dataset.key=key;b.textContent=label;
      b.onclick=()=>{if(!busy){tab=key;draw()}};tabs.append(b);
    }
    function lock(value){
      busy=value;
      dialog.setAttribute('aria-busy',String(value));
      for(const b of dialog.querySelectorAll('button'))b.disabled=value;
    }
    async function dress(next){
      if(busy)return;
      lock(true);pan=null;status.textContent='';
      let timer=setTimeout(()=>status.textContent='Fitting…',1650);
      try{
        await transition(async()=>{await apply(next);mark()});
        if(!reduce.matches)runtime.play('straighten',{duration:1.88});
      }catch{status.textContent='Unable to change this item. Try again.'}
      finally{clearTimeout(timer);if(status.textContent==='Fitting…')status.textContent='';lock(false)}
    }
    async function close(save){
      if(busy)return;
      lock(true);
      if(!save)try{await apply(baseline)}catch{
        status.textContent='Unable to restore. Try Back again.';lock(false);return;
      }
      if(save&&!store())button.title='Saved for this visit only';
      observer.disconnect();runtime.fitting(false);runtime.play('idle');
      runtime.setRotation(previous[0]);runtime.setViewTilt(previous[1],previous[2]);
      parent.insertBefore(canvas,anchor);
      dialog.close();dialog.remove();dialog=null;
      document.documentElement.classList.remove('fitting-open');runtime.resized();
      after();button.focus({preventScroll:true});
    }
    dialog.oncancel=e=>{e.preventDefault();void close(false)};
    el('actions').onclick=e=>{
      const act=e.target.closest('button')?.dataset.do;
      if(act==='reset')void dress(baseline);
      if(act==='back'||act==='save')void close(act==='save');
    };
    draw();
    try{await catalog();if(dialog)draw()}catch{if(dialog)status.textContent='Some outfits are unavailable.'}
  }
  button.addEventListener('click',open);
  canvas.addEventListener('outfit-reset',()=>{live=outfit(chosen)});
  return {
    get active(){return !!dialog},
    preload:()=>catalog().catch(()=>{}),
    restore,
    async defaults(){await apply(outfit(chosen));store()}
  };
}
