import {schema,holidays,createDraft} from './schema.js';
import {categories,extras} from '../atelier/catalog.js';
import {route} from '../character/core/Algorithms/walk.js';
import {duration} from '../character/core/Animation/actions.js?v=193';
import {clampViewTilt} from '../character/core/Algorithms/view.js';
import {connect} from '../character/core/bridge.js?v=193';
import {partName,piecesByTab,profiles,available,selector,firstWoman,member,collection,tailoredParts,native} from '../atelier/faculty.js';
const $=id=>document.getElementById(id);
function el(tag,parent,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  parent.append(node);
  return node;
}
function btn(parent,text,fn,cls){
  const b=el('button',parent,text,cls);b.onclick=fn;return b;
}
const read=async path=>{
  const r=await fetch(path,{cache:'no-store'});
  if(!r.ok)throw Error('Unable to open '+path.split('/').at(-1)+'. Extract all parts into the same folder.');
  return r.json();
};
const dialog=$('notice'),room=$('room'),form=$('form'),canvas=$('avatar');
let saving=false,locked=false,closed=false,online=false;
function note(title,text,value=null,confirm){
  $('messageTitle').textContent=title;$('message').textContent=text;
  const bar=dialog.querySelector('progress');
  bar.hidden=value==null;bar.value=value||0;
  $('stay').hidden=!confirm;$('stay').onclick=()=>dialog.close();
  $('done').hidden=saving;$('done').textContent=confirm?'Discard and exit':'Done';
  $('done').onclick=()=>{dialog.close();if(confirm)confirm()};
  if(!dialog.open)dialog.showModal();
}
dialog.oncancel=e=>{if(saving)e.preventDefault()};
const tick=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
async function open(){
  const [config,manifest,primary,extension]=await Promise.all(['./defaults.json','../character/core/Model/models.json','../character/core/Clothing/outfits.json','../character/extensions/Clothing/outfits.json'].map(read));
  const garments=[...primary.outfits,...extension.outfits].filter(g=>g.rig===primary.outfits[0].rig);
  const models=manifest.models.filter(m=>m.rig===garments[0].rig&&/^[a-zA-Z0-9_-]+[.]vrm$/.test(m.file));
  const {factory,specs,clothing,item,pick,base,validate}=schema(garments,models);
  let revision=config.revision,profile=/Macintosh|Mac OS X/.test(navigator.userAgent)?'mac':'win';
  const initial={...factory};
  for(const key in initial)if(config[key]!=null)initial[key]=config[key];
  if(initial.holiday==='none')initial.holiday='auto';
  validate(initial);
  const draft=createDraft(initial);
  const fieldName=key=>specs.get(key)[0];
  const name=(key,value)=>specs.get(key)[2]?.find(o=>o[0]===value)?.[1]||value;
  const pages={
    Appearance:'Choose the avatar and outfit visitors see first.',
    Motion:'Choose how the avatar interacts with visitors.',
    Campus:'Set the campus atmosphere and music player.',
    Holidays:'Choose an annual date range for each celebration.',
    View:'Adjust the camera, lighting, and rendering quality.',
    Color:'Fine-tune clothing for each display environment.'
  };
  let page='Appearance',category='outfit',renderer=null,avatar,angle=0,play='idle',start=0,turn=0,turnAt=0,pan=null,last=0;
  let sex=collection(item(draft.data).look);
  const gaze=[0,0];
  let path=null,offset=0;
  function previewWalk(){
    if(draft.data.autoMove!=='on'){
      note('Auto Move is off','Turn on Auto Move to preview the walk.');return;
    }
    const count=Number(draft.data.walkSteps)||3+Math.floor(Math.random()*3);
    const clothes=item(draft.data).look;
    const short=['bamboo','sakura','wisteria','frost','matsuri','kimono','doctoral','graduate'].some(id=>clothes.top===id||clothes.bottom===id);
    const frame={x:0,w:344},stand={x:168,w:168};
    const left=route(frame,stand,278,-1,short,count);
    const right=route(frame,{x:left.at(left.seconds).x,w:168},278,1,short,count);
    play='idle';angle=0;turnAt=0;
    path={left,right,start:performance.now()/1000};
  }
  function walking(now){
    offset=0;
    if(!path)return null;
    const {left,right,start}=path;
    const elapsed=now-start-.42;
    if(draft.editing||draft.data.autoMove!=='on'||elapsed>left.seconds+right.seconds+.95){path=null;return null}
    const first=elapsed<left.seconds+.53;
    const pose=first?left.at(Math.max(0,elapsed)):right.at(elapsed-left.seconds-.53);
    offset=(pose.x-88)*.177*Math.min(1,(elapsed+.42)/.42,(left.seconds+right.seconds+.95-elapsed)/.42);
    return pose.walk;
  }
  function refresh(){
    $('state').textContent=!online?'Preview only · Open the desktop launcher':draft.dirty?'Unsaved changes':'Saved settings';
    $('state').dataset.dirty=draft.dirty;
    $('save').disabled=!online||locked||saving;
    const current=item(draft.data).look;
    $('look').textContent=current.uniform?name('outfit',current.uniform):name('top',current.top);
    $('applyLook').disabled=locked;
  }
  const host=window.localStudio||location.hostname==='127.0.0.1'&&/^\/[0-9a-f]{32}\/assets\/studio\//.test(location.pathname);
  async function heartbeat(){
    online=host&&await fetch('./session',{cache:'no-store'}).then(r=>r.ok).catch(()=>false);refresh();
  }
  await heartbeat();const pulse=setInterval(heartbeat,30000);
  function params(dt=0,now=performance.now()/1000){
    const d=draft.data,fitting=draft.editing;
    const time=now-start;
    if(time>duration[play]||d.autoAction==='off')play='idle';
    if(turnAt){
      const u=Math.min(1,(now-turnAt)/5);
      angle=turn+360*(u-Math.sin(2*Math.PI*u)/(2*Math.PI));
      if(u===1){angle=turn;turnAt=0}
    }
    const [pitch,roll]=fitting?[0,0]:clampViewTilt(+d.tilt,+d.roll);
    const w=canvas.clientWidth||260,h=canvas.clientHeight||430;
    const scene=play.startsWith('lecture-')||play.startsWith('lab-')||['paper','review'].includes(play);
    const walk=walking(now);
    const half=walk?Math.max(1,.68*h/w):Math.max(.99,scene?.91*h/w:.35*h/w)*(fitting?1:90/+d.size);
    return {w,h,dpr:Math.min(1.5,devicePixelRatio||1),quality:'native',studio:true,lighting:+d.light/100,
      walk,yaw:angle+(fitting||walk?0:+d.rotation),pitch,roll,detail:[.91,half],
      action:play,breathTime:now,t:time,duration:duration[play]||1,direction:1,gaze:d.mouseFollow==='on'?gaze:[0,0],
      state:null,dt,lid:Math.max(0,1-Math.abs(now%4.7-4.50)*11),expressions:d.expressions==='on',
      colorProfile:['Brightness','Saturation','Warmth'].map(k=>+d[profile+k]/100)};
  }
  const context=canvas.getContext('2d',{alpha:true});
  let pending=null,version=0,running=false,inFrame=false,redraw=true,animateUntil=0,lastKey='';
  const wake=()=>{redraw=true;animateUntil=performance.now()+940};
  new ResizeObserver(wake).observe(canvas);
  document.addEventListener('click',wake,true);
  canvas.addEventListener('pointermove',wake);canvas.addEventListener('pointerleave',wake);
  function present({frame},draw){
    try{
      if(!draw||closed)return;
      if(canvas.width!==frame.width||canvas.height!==frame.height){canvas.width=frame.width;canvas.height=frame.height}
      context.globalCompositeOperation='copy';
      context.drawImage(frame,0,0);
      canvas.style.transform=offset?'translateX('+offset+'%)':'';
    }finally{frame.close?.()}
  }
  function render(ms){
    if(closed)return;
    requestAnimationFrame(render);
    if(document.hidden||locked||inFrame||!renderer)return;
    const time=ms/1000,blink=time%4.7>4.32||time%4.7<.08;
    const active=member(draft.data.model).sex==='f'||pan||path||turnAt||play!=='idle'||blink||ms<animateUntil;
    if(!redraw&&(!active||time-last<1/30))return;
    const args=params(Math.min(.055,time-last),time),id=version;
    last=time;redraw=false;inFrame=true;
    renderer.call('render',args).then(result=>present(result,id===version)).catch(error=>{
      console.warn(error);renderer?.stop();renderer=null;lastKey='';
      $('loading').hidden=false;$('loading').textContent='Preview paused. Choose an item to retry.';
    }).finally(()=>{inFrame=false;if(pending)void flush()});
  }
  function busy(value){
    locked=value;
    $('loading').hidden=!value;$('loading').textContent='Fitting your selection…';
    refresh();
  }
  // Update controls immediately. Only one GPU operation and one latest request
  // can exist at once, even if the user clicks rapidly while a VRM is decoding.
  function fit(next){
    try{validate(next)}catch(error){note('Check your selection',error.message);return false}
    draft.change(next);path=null;play='idle';wake();
    const patch=item(next),key=JSON.stringify(patch.look);
    pending={patch,key,id:++version};busy(true);
    if(!running&&!inFrame)requestAnimationFrame(flush);
    return true;
  }
  async function flush(){
    if(running||inFrame||closed||!pending)return;
    running=true;
    try{
      if(!renderer)renderer=await connect({model:models[0],chosen:base,attempt:0});
      if(closed){renderer.stop();return}
      while(pending&&!closed){
        const {patch,key,id}=pending;pending=null;
        try{
          const args=params(0);
          const result=key===lastKey?await renderer.call('render',args):await renderer.call('wear',{item:patch,params:args});
          lastKey=key;present(result,id===version);
        }catch(error){if(!pending)throw error}
      }
      busy(false);wake();
    }catch(error){
      console.warn(error);pending=null;lastKey='';busy(false);
      $('loading').hidden=false;$('loading').textContent='Preview unavailable. Check that all parts are extracted and choose an item to retry.';
      if(room.open)$('roomHint').textContent='Your draft is selected, but the 3D preview could not be verified.';
    }finally{running=false}
  }
  const canKeepModel=d=>member(d.model).sex===member(factory.model).sex;
  function restoreOne(key){
    let next=pick(draft.data,key,factory[key]);
    if(key==='model'&&canKeepModel(draft.data))next={...draft.data,model:factory.model};
    if(key==='model'||key==='outfit')sex=member(next.model).sex;
    return fit(next);
  }
  function change(key,value){
    wake();
    draft.change({...draft.data,[key]:value});
    if(key==='rotation'){angle=0;turnAt=0}
    if(key==='autoAction'&&value==='off')play='idle';
    if(key==='autoMove'&&value==='off')path=null;
    refresh();
  }
  function populate(select,values,active){
    select.replaceChildren();
    for(const [id,label] of values)select.add(new Option(label,id,false,id===active));
    return select;
  }
  function restore(parent,key,fn){
    const b=btn(parent,'Restore default',fn,'restore');
    b.setAttribute('aria-label','Restore default for '+fieldName(key));return b;
  }
  function row(k){
    const [title,init,values]=specs.get(k),value=draft.data[k];
    const line=el('div',form,null,'row'),label=el('label',line,title);
    label.htmlFor='f-'+k;
    let field;
    if(values.length===2&&values[0][0]==='on'){
      field=el('input',line,null,'switch');field.type='checkbox';field.setAttribute('role','switch');
      field.checked=value==='on';field.onchange=()=>change(k,field.checked?'on':'off');
    }else if(values.length>25&&k!=='action'){
      const wrap=el('div',line,null,'range');
      field=el('input',wrap);field.type='range';if(k==='turnLimit')field.step='60';field.min=values[0][0];field.max=values.at(-1)[0];field.value=value;
      const out=el('output',wrap,name(k,value));
      field.oninput=()=>{change(k,field.value);out.textContent=name(k,field.value)};
    }else{
      field=populate(el('select',line),values,value);
      field.onchange=()=>change(k,field.value);
    }
    field.id=label.htmlFor;
    restore(line,k,()=>{change(k,init);draw()});
  }
  function group(label,...keys){el('h3',form,label);keys.forEach(row)}
  function dates([key,title,desc,first]){
    const card=el('div',form,null,'date'),bar=el('div',card,null,'choose');
    el('b',bar,title);
    const a=key+'From',b=key+'To';
    const reset=btn(bar,'Restore default',()=>{change(a,'auto');change(b,'auto');draw()},'restore');
    reset.setAttribute('aria-label','Restore default dates for '+title);
    el('small',card,desc);
    const custom=draft.data[a]!=='auto';
    if(!custom){
      btn(card,'Set custom dates',()=>{
        let start=first;
        if(key==='thanks'){
          const d=new Date(new Date().getFullYear(),10,22);
          start='11-'+(22+(11-d.getDay())%7);
        }
        change(a,start);change(b,start);draw();
      });return;
    }
    const area=el('div',card,null,'dates');
    for(const k of [a,b]){
      const label=el('label',area,k===a?'From':'Through');
      const [m,d]=draft.data[k].split('-');
      const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
      const month=populate(el('select',label),months.map((name,i)=>[String(i+1).padStart(2,'0'),name]),m);
      const day=el('select',label);
      for(const [control,unit] of [[month,'month'],[day,'day']])control.setAttribute('aria-label',title+(k===a?' start ':' end ')+unit);
      const setDays=val=>{
        const max=new Date(2000,+month.value,0).getDate();
        populate(day,Array.from({length:max},(_,i)=>[String(i+1).padStart(2,'0'),i+1]),String(Math.min(+val,max)).padStart(2,'0'));
      };
      setDays(d);day.onchange=()=>change(k,month.value+'-'+day.value);
      month.onchange=()=>{setDays(day.value);day.onchange()};
    }
  }
  function draw(){
    const scroll=form.parentElement.scrollTop;
    form.replaceChildren();$('heading').textContent=page;$('help').textContent=pages[page];
    for(const b of $('tabs').children)b.setAttribute('aria-pressed',String(b.textContent===page));
    if(page==='Appearance'){
      const enter=btn(form,'Open Wardrobe Room',enterRoom,'open');el('span',enter,'→');
      el('p',form,'Try on individual pieces and rotate the avatar before choosing a look.');
      el('h3',form,'Current look');
      const selected=item(draft.data).look;
      for(const k of clothing){
        if(selected.uniform&&tailoredParts.includes(k)&&!piecesByTab[k]&&sex==='f')continue;
        const v=(piecesByTab[k]&&selected.uniform?(selected[piecesByTab[k]]||selected.uniform):selected[k])||(k==='hair'?'original':draft.data[k]),line=el('div',form,null,'row');
        el('label',line,fieldName(k));
        btn(line,v==='original'?'Original':v==='auto'||v==='none'?'None':name(k,v),()=>enterRoom(k));
        restore(line,k,async()=>{restoreOne(k);draw()});
      }
    }else if(page==='Motion'){
      group('Behavior','autoAction','expressions','mouseFollow','autoMove','walkSteps','interval');
      btn(el('div',form,null,'extra'),'Preview walk',previewWalk);
      group('Gestures and scenes','action');
      const actions=el('div',form,null,'extra');btn(actions,'Play preview',()=>{
        if(draft.data.autoAction==='off'){note('Auto Action is off','Turn on Auto Action to preview gestures.');return}
        path=null;play=draft.data.action;start=performance.now()/1000;
      });
      group('Teleportation','magic','effect');
    }else if(page==='Campus'){
      group('Atmosphere','weather','season','daylight','climate');
      group('Sound','music','musicMode');el('p',form,'Music uses your site’s audio library. Playback may require a visitor interaction.');
    }else if(page==='Holidays'){
      row('holiday');el('h3',form,'Annual schedule');
      el('p',form,'Auto uses the visitor’s local date. Both dates are included. A range can continue into January. Shorter ranges take priority.');
      holidays.forEach(dates);
    }else if(page==='View'){
      group('Camera','turnLimit','rotation','tilt','roll','size');
      group('Rendering','light','quality');
    }else{
      const switcher=el('div',form,null,'extra');
      for(const [os,label] of [['mac','macOS'],['win','Windows']]){
        const b=btn(switcher,label,()=>{profile=os;draw()});
        b.setAttribute('aria-pressed',String(profile===os));
      }
      group('Clothing · '+(profile==='mac'?'macOS':'Windows'),...[ 'Brightness','Saturation','Warmth'].map(k=>profile+k));
      el('p',form,'Each profile starts at neutral sRGB. Adjust it against a reference on the target display. The website selects the profile automatically.');
    }
    form.parentElement.scrollTop=scroll;refresh();
  }
  for(const label of Object.keys(pages))btn($('tabs'),label,()=>{page=label;draw();form.parentElement.scrollTop=0});
  async function enterRoom(k){
    sex=collection(item(draft.data).look);
    path=null;category=typeof k==='string'?k:'outfit';

    draft.open();angle=0;turnAt=0;play='idle';
    $('mirror').append($('preview'));$('search').value='';room.showModal();drawTiles();
  }
  async function leaveRoom(keep){
    if(keep&&locked)return;
    const old=draft.data;draft.close(keep);room.close();$('home').append($('preview'));angle=0;turnAt=0;
    sex=member(draft.data.model).sex;if(!keep&&old!==draft.data)await fit(draft.data);
    draw();
  }
  const model=$('model');
  populate(model,specs.get('model')[2],draft.data.model);
  const memory={m:'graduate-student',f:firstWoman};
  function setModel(id){
    const next=pick(draft.data,'model',id);
    if(member(id).sex==='m'&&category==='legwear')category='outfit';
    sex=member(id).sex;memory[sex]=id;$('search').value='';
    fit(next);drawTiles();
  }
  model.onchange=()=>setModel(model.value);
  $('resetModel').onclick=()=>{restoreOne('model');sex='m';drawTiles()};
  const selectSex=selector($('roomTitle'),value=>{
    memory[sex]=draft.data.model;sex=value;$('search').value='';
    if(value!==member(draft.data.model).sex)setModel(memory[value]);
    else drawTiles();
  });
  for(const [k,title] of Object.entries({model:'Avatars',...categories})){
    const id=k==='set'?'outfit':k;
    const button=btn($('categories'),title,()=>{category=id;$('search').value='';drawTiles();$('tiles').scrollTop=0});
    button.dataset.key=id;
  }
  function drawTiles(){
    const tiles=$('tiles'),offset=tiles.scrollTop;tiles.replaceChildren();model.replaceChildren();populate(model,specs.get('model')[2].filter(([id])=>member(id).sex===sex),draft.data.model);model.value=draft.data.model;
    const q=$('search').value.trim().toLowerCase(),key=category;
    const selected=piecesByTab[key]&&native(draft.data.outfit)&&draft.data[key]==='auto'&&available(draft.data.outfit,key)?draft.data.outfit:draft.data[key];
    selectSex(sex);
    for(const b of $('categories').children){
      b.hidden=sex==='m'&&b.dataset.key==='legwear'||sex==='f'&&tailoredParts.includes(b.dataset.key)&&!piecesByTab[b.dataset.key]&&key!==b.dataset.key;
      b.setAttribute('aria-pressed',String(key===b.dataset.key));
    }
    for(const [id,title] of specs.get(key)[2]){
      if(['model','outfit'].includes(key)&&id!=='auto'&&member(id).sex!==sex)continue;
      if(tailoredParts.includes(key)&&!['auto','none'].includes(id)&&member(id).sex!==sex)continue;
      if(sex==='f'&&tailoredParts.includes(key)&&id==='none')continue;
      if(key==='hair'&&id!=='auto'&&(member(id).sex!==sex||id===draft.data.model))continue;
      if(q&&!title.toLowerCase().includes(q))continue;
      const button=btn(tiles,null,async()=>{
        $('roomHint').textContent='Save brings this look back to the main window.';
        if(key!==category)return;
        if(key==='model'){setModel(id);return}
        if(fit(pick(draft.data,key,id))){
          tiles.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
          button.setAttribute('aria-pressed','true');
        }
      });
      button.setAttribute('aria-pressed',String(id===selected));button.title=title;
      if(key==='hair'||!['none','auto'].includes(id)){
        const thumb=key==='outfit'&&native(id)&&!member(id).outfitOnly?'source-'+id:key==='model'?'portrait-'+id:key==='hair'?(id==='auto'?'portrait-'+draft.data.model:native(id)?'portrait-'+id:id+'-hair'):piecesByTab[key]&&native(id)?partName(id,key):extras[key]?.[id]?'detail-'+id:id==='classic'?'seminar-classic':id+'-'+(key==='outfit'?'set':key);
        const img=el('img',button);img.alt='';img.loading='lazy';img.decoding='async';img.src='../atelier/items/'+thumb+'.webp';
      }
      el('span',button,title);
    }
    if(!tiles.childElementCount)el('p',tiles,'No matching items in this category.','empty');
    tiles.scrollTop=offset;
  }
  $('search').oninput=drawTiles;
  $('resetPart').onclick=async()=>{if(category==='outfit')sex='m';restoreOne(category);drawTiles()};
  $('resetLook').onclick=async()=>{
    $('search').value='';angle=0;turnAt=0;
    sex='m';fit({...draft.data,...Object.fromEntries(clothing.map(k=>[k,factory[k]]))});drawTiles();
  };
  $('cancelLook').onclick=()=>leaveRoom(false);
  $('applyLook').onclick=()=>leaveRoom(true);
  room.oncancel=e=>{e.preventDefault();void leaveRoom(false)};
  canvas.onpointerdown=e=>{turnAt=0;pan=[e.clientX,e.timeStamp-10];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    const b=canvas.getBoundingClientRect();
    if(pan){const cap=+draft.data.turnLimit>0?Math.max(0,e.timeStamp-pan[1])*Number(draft.data.turnLimit)/1000:Infinity;angle+=Math.max(-cap,Math.min(cap,(e.clientX-pan[0])*230/b.width));pan=[e.clientX,e.timeStamp]}
    gaze[0]=2*(e.clientX-b.left)/b.width-1;gaze[1]=1-2*(e.clientY-b.top)/b.height;
  };
  canvas.onpointerleave=()=>gaze.fill(0);canvas.onlostpointercapture=()=>pan=null;
  $('spin').onclick=()=>{turnAt=performance.now()/1000;turn=angle};
  $('left').onclick=()=>{angle-=45;turnAt=0};$('right').onclick=()=>{angle+=45;turnAt=0};
  $('reset').onclick=async()=>{
    angle=0;turnAt=0;play='idle';
    if(!await fit({...factory}))draft.change({...factory});
    draw();
  };
  const post=(route,body='')=>fetch('./'+route,{method:'POST',headers:{'X-Studio-Revision':revision,'Content-Type':'application/json'},body});
  $('save').onclick=async()=>{
    if(!online||saving||locked||draft.editing)return;
    saving=true;refresh();
    try{
      note('Saving settings','Checking your selections…',10);await tick();
      validate(draft.data);
      const current=await read('./defaults.json');
      const conflict='The settings changed in another window. Reopen Studio to load the latest version.';
      if(current.revision!==revision)throw Error(conflict);
      const next={...draft.data,revision:Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36)};
      note('Saving settings','Updating the shared website settings…',45);await tick();
      const r=await post('save',JSON.stringify(next,null,2)+'\n');
      if(r.status===409)throw Error(conflict);
      if(!r.ok)throw Error('Studio could not update defaults.json. Check that the extracted folder is writable.');
      note('Saving settings','Reading the changes back from disk…',80);await tick();
      const result=await read('./defaults.json');
      if(!Object.entries(next).every(([k,v])=>result[k]===v))throw Error('Could not verify the saved file. Reopen Studio before making more changes.');
      revision=result.revision;draft.saved(draft.data);saving=false;
      note('Settings saved','Your website defaults have been updated and verified. You can close Studio now. Reload any open pages to see the changes.',100);
    }catch(e){saving=false;note('Save not confirmed',e.message)}
    finally{refresh()}
  };
  async function exit(){
    closed=true;clearInterval(pulse);renderer?.stop();
    if(online)await post('exit').catch(()=>{});
    document.body.replaceChildren();el('h2',document.body,'Studio closed').style.margin='40px';
    window.close();
  }
  $('exit').onclick=()=>draft.dirty?note('Discard changes?','Changes in this window have not been saved.',null,exit):exit();
  window.addEventListener('beforeunload',e=>{if(!closed&&(draft.dirty||draft.editing||saving)){e.preventDefault();e.returnValue=''}});
  draw();requestAnimationFrame(render);fit(draft.data);
}
open().catch(e=>{note('Studio could not open',e.message);$('state').textContent='Setup required'});
