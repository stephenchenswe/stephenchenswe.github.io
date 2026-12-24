// Direct file launch. Read the assets in the selected copy and write only its defaults.json.
(async()=>{
 if(location.protocol!=='file:'){await import('./studio.js');return}
 const landing=document.createElement('dialog');
 landing.className='folder-prompt';
 landing.innerHTML='<div class="eyebrow">Portfolio Studio</div><h2>Open your website folder</h2><p>Choose the extracted portfolio folder that contains <b>assets</b>. Studio reads your wardrobe locally. Save updates only <b>assets/studio/defaults.json</b> in that folder.</p><p role="status"></p><button type="button" class="primary">Choose folder</button>';
 document.body.append(landing);landing.showModal();
 const button=landing.querySelector('button'),message=landing.querySelector('[role=status]');
 if(!window.showDirectoryPicker){
  button.hidden=true;message.textContent='For direct saving, open studio.html in desktop Chrome or Edge. You can also open Portfolio Studio.app on Mac or Portfolio-Studio.exe on Windows.';return;
 }
 const base=new URL('../',location.href);
 const parts=u=>decodeURIComponent(u.pathname.slice(base.pathname.length)).split('/').filter(Boolean);
 const original=window.fetch.bind(window);
 landing.oncancel=e=>e.preventDefault();
 let assets,settings;
 async function file(path){
  if(!path.length||path.some(p=>!p||p==='..'||p==='.'||/[\\/]/.test(p)))throw Error('Invalid file path');
  let d=assets;
  for(const k of path.slice(0,-1))d=await d.getDirectoryHandle(k);
  return d.getFileHandle(path.at(-1));
 }
 async function localFetch(input,options={}){
  const u=new URL(input.url||input,location.href);
  if(u.protocol!=='file:')return original(input,options);
  if(!u.href.startsWith(base.href))return new Response('',{status:403});
  const path=parts(u),name=path.join('/');
  try{
   if(name==='studio/session'||name==='studio/exit')return new Response('OK');
   if(options.method==='POST'){
    if(name!=='studio/save')return new Response('',{status:403});
    const content=String(options.body||''),next=JSON.parse(content);
    if(!next.revision||content.length>8192||!Object.values(next).every(v=>typeof v==='string'&&/^[a-zA-Z0-9_.-]{1,64}$/.test(v)))throw Error('Invalid settings');
    const rev=JSON.parse(await (await settings.getFile()).text()).revision;
    if(options.headers['X-Studio-Revision']!==rev)return new Response('',{status:409});
    const out=await settings.createWritable();
    try{await out.write(content);await out.close()}catch(e){await out.abort().catch(()=>{});throw e}
    return new Response('OK');
   }
   const f=await (name==='studio/defaults.json'?settings:await file(path)).getFile();
   return new Response(f,{headers:{'Content-Type':f.type||'application/octet-stream'}});
  }catch(e){return new Response(e.message,{status:options.method==='POST'?500:404})}
 }
 button.onclick=async()=>{
  try{
   const chosen=await showDirectoryPicker({mode:'readwrite',id:'portfolio-studio'});
   button.disabled=true;
   assets=await chosen.getDirectoryHandle('assets').catch(()=>chosen);
   settings=await file(['studio','defaults.json']);
   const data=JSON.parse(await (await settings.getFile()).text());if(!data.revision||!data.model)throw Error('Incorrect folder');
   await file(['character','core','Model','models.json']);
   message.textContent='Opening '+chosen.name+'…';
   // The module bundle is generated alongside this page. Never execute code from the directory picker.
   const map={},sources=window.portfolioModules;
   if(!sources)throw Error('Missing browser package');
   for(const [path,src] of Object.entries(sources)){
    const url=new URL(path,base).href;
    const code=src.replaceAll('import.meta.url',JSON.stringify(url)).replace(/(\bfrom\s*|\bimport\s*(?:\(\s*)?)(['"])(\.{1,2}\/[^'"\s]+)\2/g,
      (_,head,q,p)=>head+q+new URL(p,url).href.split('?')[0]+q);
    map[url]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
   }
   const im=document.createElement('script');im.type='importmap';im.textContent=JSON.stringify({imports:map});document.head.append(im);
   window.portfolioModules=null;window.fetch=localFetch;window.localStudio=true;
   document.title='Portfolio Studio · '+chosen.name;
   document.querySelector('main header .eyebrow').textContent=chosen.name;
   await import(new URL('studio/studio.js',base).href);landing.close();
  }catch(e){
   message.textContent=e.name==='AbortError'?'Choose a folder when you are ready.':e.name==='NotFoundError'?'Choose the extracted website folder with all ZIP parts merged.':e.message;
   button.disabled=false;
  }
 };
})();
