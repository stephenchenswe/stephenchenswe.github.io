import {fade} from '../Animation/pose.js';
export function styleHair(meshes){
  const buffers=new Map();
  for(const obj of meshes.values()){
    const p=obj.geometry.attributes.position;
    if(!buffers.has(p))buffers.set(p,p.array.slice());
  }
  const headHeight=1.5424006,depthCenter=0.02713825-0.003;
  let last='';
  return ({hair,hat})=>{
    const key=(hair||'base')+(hat==='doctoral'?'cap':'');
    if(key===last)return;
    last=key;
    for(const [position,base] of buffers){
      const original=position.array;
      original.set(base);
      if(hair)for(let i=0;i<base.length;i+=3){
        const x=base[i],y=base[i+1],z=base[i+2],ax=Math.abs(x);
        const fringe=fade(-z,.029,.085)*(1-fade(y,1.65,1.752));
        const temple=fade(ax,.076,.127)*(1-fade(y,1.64,1.746));
        const crown=fade(y,1.652,1.775),back=fade(z,.041,.125);
        const low=1-fade(y,1.52,1.665);
        if(hair==='crop'){
          original[i]=x*(1-.088*temple-.033*crown);
          original[i+1]=y+low*(.051+.025*back)+.018*fringe-.016*crown;
          original[i+2]=z-.015*back*low+.005*fringe;
        }else if(hair==='part'){
          const sweep=Math.tanh((x-.05)*48);
          original[i]=x*(1-.075*temple)+fringe*(.022*sweep-.011)-.013*crown;
          original[i+1]=y+.019*low+fringe*(.013+.036*(1-sweep*sweep))+.008*crown;
          original[i+2]=z-.006*fringe-.009*low*back;
        }else if(hair==='curtains'){
          const split=Math.tanh(x*47);
          original[i]=x+.034*fringe*split;
          original[i+1]=y+fringe*(.052*(1-split*split)-.008)+.01*crown-.016*low*back;
          original[i+2]=z+.008*fringe*(1-split*split)+.009*back*low;
        }else if(hair==='sweep'){
          const f=fade(-z,.012,.085);
          original[i]=x*(1-.076*temple+.036*crown);
          original[i+1]=y+.043*low+.064*fringe+.017*crown;
          original[i+2]=z+f*(.032*low+.017*crown)+.018*crown-.007*back*low;
        }else if(hair==='quiff'){
          const front=fade(-z,.008,.089);
          original[i]=x*(1-.093*temple)+.016*front*fade(y,1.609,1.715);
          original[i+1]=y+.043*low+.051*fringe+front*.029*fade(y,1.60,1.736)+.009*crown;
          original[i+2]=z+.032*fringe*low-.015*front*crown-.014*back*low;
        }
      }
      const tucked=original;
      if(hat==='doctoral')for(let i=0;i<original.length;i+=3){
      const y = original[i + 1] - headHeight;
      if (y < 0.085) continue;
      const weight = fade(y, 0.085, 0.139);
      const depth = original[i + 2] - depthCenter;
      const radius = Math.hypot(original[i] / 0.114, depth / 0.126);
      const scale = 1 - weight * (1 - Math.min(0.968, 1 / Math.max(radius, 0.001)));
      tucked[i] = original[i] * scale;
      tucked[i + 2] = depthCenter + depth * scale;
      if (y > 0.162) tucked[i + 1] = headHeight + 0.162 + 0.05 * Math.tanh((y - 0.162) / 0.05);
    }
      position.needsUpdate=true;
    }
  };
}
