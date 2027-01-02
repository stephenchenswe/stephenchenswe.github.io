import {v} from '../craft.js';
import {cap,ease} from './plan.js';
const {PI,sin,cos,abs,acos,atan2}=Math;
const mix=(a,b,q)=>a+(b-a)*q;
// Stance foot stays on its tread while the other clears the riser and lands toes first.
function feet(step,side,A,B){
 const {step:p,n,rise,run}=step,i=Math.floor(p),f=p-i;
 const moving=(i%2===0)===(side>0),u=moving?ease(f):0;
 const index=moving?mix(Math.max(i-1,0),i+1,u):i;
 const edge=ease(p)*ease(n-p),raise=moving?sin(PI*f):0;
 const dz=(index-p)*run+.031*edge;
 const dy=A+B-.015-.206*edge-(index-p)*rise-.128*raise;
 const knee=-acos(cap((dz*dz+dy*dy-A*A-B*B)/(2*A*B),-.998,.998));
 const thigh=atan2(dz,dy)+atan2(-B*sin(knee),A+B*cos(knee));
 return [thigh,knee,-thigh-knee-.125*raise]
}
export function alpinePose(w,bone,position,root,poseArm,pos,look){
 const k=w.activity,t=w.seconds,fly=w.flight,ski=k==='ski',floating=k==='slide'||k==='drift',rest=k==='lounge',
 riding=k==='horse',sitting=riding||floating||rest||['eat','dine','spa','wheel'].includes(k),sway=sin(2.4*t),bend=w.lean||0;
 const {i=-1,f=0}=w.trick||{},air=sin(PI*f),cross=[1,3,5,7].includes(i)?air:0;
 const seated=w.seated??1,lie=rest?w.recline*seated:0,mount=w.mount||0,entry=w.entry||0;
 const steps=w.tread,beat=steps?cos(PI*steps.step):0,load=steps?ease(steps.step)*ease(steps.n-steps.step):0;
 const {s:u=0,style=0,prep=0,bend:dip=0,entry:emerge=0}=fly||{};
 const folding=ease((u-.12)/.24)*(1-ease((u-.59)/.235)),fold=style===1?1.6*folding:style===2?1.97*folding:0;
 const lift=ease(prep*2.8)*(1-dip)+dip*.16,stream=ease((u-.53)/.32),fan=sin(PI*cap(u/.88));
 const trunk=bone('spine'),head=bone('head'),chest=bone('chest')||trunk;
 trunk.rotation.set(ski?(-.398+.17*air-.116*abs(bend))*seated:fly?-.24*dip-.232*fold+.084*fan:steps?-.19*load:floating?.289*seated:riding?-.13*seated-.23*mount:.017*sway,
   ski?.26*bend:steps?.102*beat*load:mount*.25,ski?bend*.24:steps?.048*beat*load:floating?.042*sway:mount*.128);
 if(chest!==trunk)chest.rotation.set(ski?-.144:steps?-.057*load:fly?-.12*fold:.015*sway,steps?beat*.074:0,0);
 if(steps)bone('hips').rotation.set(0,-.067*beat*load,.032*beat*load);
 head.rotation.set(ski?.32:fly?-.12*fold+.34*emerge:steps?.12*load:floating?-.187*seated:.035*sway,ski?-bend*.5:rest?.34*cos(t*.56):steps||fly?0:.136*sin(t*.79),0);
 root.updateWorldMatrix(true,true);const hip=position('hips');
 for(const [s,side]of [[1,'left'],[-1,'right']]){
  const thigh=side+'UpperLeg',shin=side+'LowerLeg',foot=side+'Foot',wave=sin(3*t+s);
  let a=0,b=0,c=0,spread=.013,twist=.013;
  const relaxed=v(.235*s,hip.y-.053,.074);
  let target=relaxed.clone(),curl=.205,hand=look(s,v(0,-1,.2),v(-s,0,0));
  if(steps){
   [a,b,c]=feet(steps,s,position(thigh).distanceTo(position(shin)),position(shin).distanceTo(position(foot)));
   const q=sin(PI*steps.step+s*PI/2)*load;
   target=v(.247*s,hip.y+.072+.155*q,.088+.26*q);
   curl=.255+.102*q;hand=look(s,v(-.05*s,-.78,.39+.36*q),v(-s,0,0))
  }else if(ski){
   const carve=.78+.22*abs(bend)+s*bend*.139,grab=[0,4,6].includes(i)&&s===(i===4?-1:1)?air:0;
   a=(carve+.76*air+.07*wave)*seated;b=(-1.61*carve-.712*air)*seated;c=-a-b;
   spread=.083-.32*cross;twist=-.363*cross;
   target=v(s*(.35+.19*air),hip.y+.097+s*bend*.29+.22*air+.072*wave,.297+.143*cos(3*t+s));
   target.lerp(v(s*.245,hip.y-.31,.155),grab);
   hand=look(s,v(.03,.22,.92),v(-s,0,0));curl=.79
  }else if(fly){
   a=.57*dip+fold;b=-.912*dip-(style===2?2.2:style===1?.09:0)*folding;c=-.53*ease(2.9*prep)+.12*emerge;
   let sweep=fan*(style===0?1:style===3?.56:.23);
   target=v(s*mix(.242,.063,lift)+s*sweep*.73,hip.y+mix(-.043,1.019,lift)-.59*sweep,.1+.31*dip);
   if(style===1||style===2)target.lerp(v(s*.171,hip.y-.038,.54),folding);
   if(style===3)target.lerp(v(.174*s,hip.y+.44,.26),folding);
   target.lerp(v(.046*s,hip.y+1.18,.037),stream);
   hand.slerp(look(s,v(0,1,.025),v(-s,0,0)),cap(lift+stream));curl=.037;spread=.005+.024*sweep
  }else if(sitting){
   a=riding?1.12:floating?1.82:rest?1.526-1.004*lie:1.538;
   b=riding?-1.59:floating?-.345+.039*wave:rest?-1.49+1.388*lie:-1.51;
   spread=riding?-.69:floating?-.037:.009;c=riding?.36:floating?-.37+.065*wave:-.033;
   if(riding){
    target=v(.128*s,hip.y+.191,.462);curl=.75;
    if(s<0){a+=mount*.65;spread-=.584*mount}
   }else if(floating){
    target=v(.522*s,hip.y-.08+.031*wave,.214);curl=.285;
    hand=look(s,v(-s*.21,-.28,.85),v(0,-1,-.22))
   }else target=v(.242*s,hip.y+.092+.014*wave,.288);
   a*=seated;b*=seated;c*=seated;spread*=seated;target.lerp(relaxed,1-seated)
  }else if(entry){
   a=.34*sin(PI*entry);b=-.68*sin(PI*entry);c=-.26*entry;
   target.lerp(v(s*.109,hip.y+1.11,.15),entry);curl=.1
  }
  bone(thigh).rotation.set(a,s*twist,s*spread,'ZXY');bone(shin).rotation.set(b,0,0);bone(foot).rotation.set(c,s*.027,0);
  pos[s]=poseArm(s,target,v(s*.87,-.75,-.46),hand,curl,0,false,steps?.41:0)
 }
 root.updateWorldMatrix(true,true);pos.campusHip=position('hips');pos.strideLegs=['left','right'].map(side=>['UpperLeg','LowerLeg','Foot'].map(n=>position(side+n)));
 return 0
}
