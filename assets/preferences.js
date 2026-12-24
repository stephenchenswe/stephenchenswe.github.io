// The desktop programs replace only studio/defaults.json. No drive or origin is fixed.
const original={model:'graduate-student',expressions:'on',music:'off',musicMode:'0',walkSteps:'auto',outfit:'quartz',turnLimit:'0',weather:'on',season:'auto',daylight:'auto',climate:'season',holiday:'auto',autoAction:'on',autoMove:'off',mouseFollow:'off',magic:'on',effect:'random',quality:'auto',light:'100',size:'90',rotation:'0',tilt:'0',roll:'0',interval:'34',action:'idle'};
const config=await (async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
  try{
    const r=await fetch(new URL('./studio/defaults.json',import.meta.url),{cache:'no-store',signal:controller.signal});
    if(!r.ok)throw Error('Studio preset unavailable');
    const values=await r.json();
    return Object.fromEntries(Object.entries(values).filter(([k,v])=>typeof v==='string'&&/^[a-zA-Z0-9_.-]{1,64}$/.test(v)));
  }catch{return {}}finally{clearTimeout(timer)}
})();
export const defaults=Object.freeze({...original,...config});
export const prefix='stephen.v193.'+defaults.revision+'.';
export function recall(key,fallback){
  try{return localStorage.getItem(prefix+key)??fallback}catch{return fallback}
}
export function remember(key,value){
  try{localStorage.setItem(prefix+key,value);return true}catch{return false}
}
