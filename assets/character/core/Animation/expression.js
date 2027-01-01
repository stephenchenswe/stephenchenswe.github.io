// All shapes are additive on the existing face. The VRM manager owns eyelid closure.
export function expressionTrack(vrm,sourceMeshes=[]){
  const channels=[];
  const keys=['BRW_Joy','BRW_Fun','BRW_Surprised','EYE_Joy','EYE_Fun','EYE_Surprised',
    'MTH_Fun','MTH_Joy','MTH_Surprised','MTH_A','MTH_O','MTH_U','MTH_I','MTH_E'];
  vrm.scene.traverse(o=>{
    if(!o.morphTargetDictionary||!o.morphTargetInfluences)return;
    const labels=sourceMeshes.map(m=>m.extras?.targetNames||m.primitives?.[0]?.extras?.targetNames).find(n=>n?.length===o.morphTargetInfluences.length&&n.some(s=>s.endsWith('Fcl_MTH_A')));
    keys.forEach((key,j)=>{
      const k=o.morphTargetDictionary['Fcl_'+key]??labels?.findIndex(n=>n.endsWith('Fcl_'+key));
      if(Number.isInteger(k)&&k>=0)channels.push([o.morphTargetInfluences,k,j]);
    });
  });
  const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
  return ({action,t,duration,mood,track,source=false,expressions=true,lid=0,state})=>{
    const blink=Math.max(lid,state?.eyes||0);
    vrm.expressionManager?.setValue('blink',blink);
    vrm.expressionManager?.setValue('relaxed',0);
    vrm.expressionManager?.update();
    const moving=expressions&&action!=='idle'&&action!=='straighten'&&duration>0;
    const u=moving?t/duration:0,amount=ease(u*6)*ease((1-u)*6);
    const seed=[...action||''].reduce((n,c)=>n+c.charCodeAt(0),0);
    const surprise=action==='insight'||action==='spell'||seed%6===1;
    const laugh=action==='wave'||action==='thanks'||seed%5===3;
    const quiet=/^(paper|review|read|lab-)/.test(action);
    const pulse=(v,s)=>Math.exp(-(((u-v)/s)**2));
    const joy=amount*(quiet?.13:((laugh?.88:.52)*pulse(.59,.22)+.24*pulse(.85,.115)));
    const awe=amount*(surprise?.84:quiet?.06:.22)*pulse(.32,.131);
    const speak=amount*(quiet?.035:.53)*(.53+.47*Math.sin(t*14.2+seed+Math.sin(t*7.3)));
    const smile=source&&!moving?0:expressions?.57:.38,open=1-blink;
    const arc=Math.sin(t*5.2+seed),round=Math.max(0,arc),wide=Math.max(0,-arc);
    const weights=[.6*joy,.17*amount,.76*awe,
      .58*joy*open,.17*amount*open,.78*awe*open,
      smile*(1-.29*joy-.85*awe-.4*speak),.27*joy,.25*awe,
      .45*joy+speak*.61*wide,.61*awe+speak*.57*round,.27*speak*round,.2*speak*wide,.21*speak];
    if(expressions&&track)weights[9]=Math.min(.92,weights[9]+track.k*track.mouth*.72);
    if(expressions&&mood){
      if(mood==='delight'){weights[0]=.67;weights[3]=.68*open;weights[7]=.54}
      if(mood==='smile'){weights[1]=.37;weights[4]=.23*open;weights[6]=.88}
      if(mood==='wonder'){weights[2]=.63;weights[5]=.61*open;weights[8]=.47;weights[10]+=.13}
      if(mood==='calm'){weights[6]=.23;weights[4]=.08*open}
    }
    weights[3]=0;
    if(!channels.length&&vrm.expressionManager){
      // Non-VRoid exports keep their own expression bindings and lip shapes.
      for(const [name,value] of [['happy',weights[3]],['relaxed',weights[6]*.52],['surprised',weights[2]],
        ['aa',weights[9]],['oh',weights[10]],['ou',weights[11]],['ih',weights[12]],['ee',weights[13]]]){
        if(vrm.expressionManager.getExpression(name))vrm.expressionManager.setValue(name,value);
      }
      vrm.expressionManager.update();
    }
    for(const [values,i,j] of channels)values[i]=Math.max(0,weights[j]);
  };
}
