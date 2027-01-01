import {firstLook,fittingRoom} from '../atelier/room.js?v=777';
import {assetJSON} from '../character/core/Algorithms/assets.js?v=777';
import {defaults} from '../preferences.js?v=777';
import {prepareRuntime} from '../character/core/runtime.js?v=777';
const notice=document.querySelector('#notice'),again=document.querySelector('#again');
async function start(){
 const files=path=>assetJSON(new URL('../character/'+path+'?v=193',import.meta.url),0);
 const [models,clothes,extra]=await Promise.all(['core/Model/models.json','core/Clothing/outfits.json','extensions/Clothing/outfits.json'].map(files));
 const chosen=clothes.outfits.find(o=>o.id===clothes.default);
 const catalogIndex=new Map([...clothes.outfits,...extra.outfits].filter(o=>o.rig===chosen.rig&&o.slots&&o.sha256).map(o=>[o.id,o]));
 const initial=firstLook(catalogIndex,chosen);
 const model=models.models.find(m=>m.id===defaults.model&&m.rig===chosen.rig)||models.models[0];
 const canvas=document.querySelector('.scholar-canvas');
 const progress=n=>{document.querySelector('#bar').style.width=n+'%';notice.textContent=n<60?'Loading characters and outfits...':n<95?'Loading 3D environment...':'Entering Wisteria Cloister...'};
 progress(17);
 const runtime=await prepareRuntime(canvas,{chosen:initial,model,attempt:0},progress);
 const room=fittingRoom({button:again,author:false,chosen,initial,catalogIndex,canvas,runtime,reduce:matchMedia('(prefers-reduced-motion: reduce)'),
  before(){runtime.activate(true);return true},after(){runtime.activate(false);again.hidden=false;notice.textContent='Campus exited'},
  load:async()=>extra,change:item=>runtime.wear(item)});
 progress(100);await room.open()
}
start().catch(e=>{console.error(e);notice.textContent='Loading failed. Make sure all game files were extracted. '+e.message;again.textContent='Reload';again.onclick=()=>location.reload();again.hidden=false})
