import {rail,railOffset} from './bathing.js';
import {v} from '../craft.js';
const {sin,cos,PI,max,min}=Math;
function step(t,a,b){let q=max(0,min(1,(t-a)/(b-a)));return q*q*(3-2*q)}
export const splashCycle=4.8;
const pulse=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d));
export const prayerDuration=9.4,claps=[5.62,6.26];
export function culturalPose(w,bone,position,root,poseArm,pos,look){
 if(w.activity==='bath'&&w.bath)return bathPose(w,bone,position,root,poseArm,pos,look);
 const t=w.seconds,prayer=w.activity==='pray',rest=w.activity==='bath',dance=w.activity==='dance',wash=w.activity==='wash';
 const offer=prayer?pulse(t,.08,.59,.74,1.33):0,ring=prayer?pulse(t,1.06,1.49,2.71,3.04):0;
 const bow=prayer?pulse(t,2.98,3.41,3.53,3.94)+pulse(t,3.98,4.42,4.58,5.02)+pulse(t,7.95,8.48,8.71,9.34):0;
 const folded=prayer?pulse(t,4.94,5.34,7.65,7.95):0;
 const spread=prayer?pulse(t,5.31,5.48,5.51,5.62)+pulse(t,5.69,5.98,6.075,6.26):0;
 const weight=w.weight??1;
 const active=rest||w.activity==='sit'||w.activity==='meal',relax=rest&&w.style===1;
 const head=bone('head'),back=bone('spine'),chest=bone('chest')||back;
 back.rotation.set(-bow*PI*.5+(wash?-.29:relax?.14:0),dance?.23*cos(3*t):0,dance?.132*sin(3*t):0);
 if(chest!==back)chest.rotation.set(rest?.054*cos(1.64*t):0,0,0);
 head.rotation.set(relax?.244+.06*sin(t*1.83):-.095*folded+.027*sin(t*1.91),rest?.146*sin(.91*t):0,dance?.177*sin(3*t):0);
 for(const node of new Set([back,chest,head])){node.rotation.x*=weight;node.rotation.y*=weight;node.rotation.z*=weight}
 root.updateWorldMatrix(true,true);
 const hip=position('hips'),k=hip.y/.92;
 for(let [s,side]of [[1,'left'],[-1,'right']]){
  const arm=position(side+'UpperArm'),u=bone(side+'UpperLeg'),l=bone(side+'LowerLeg'),ft=bone(side+'Foot');
  const phase=t*3.14+s*1.3,flow=sin(t*1.43+s),reach=sin(t*2+1.25*s);
  const floor=w.floor;
  u.rotation.set(active?(floor?1.39:1.52):dance?.2+.17*sin(phase):0,0,s*(rest?.056:.005));
  l.rotation.set(active?(floor?-.41:-1.53):dance?-.22-.21*sin(phase):0,0,0);
  ft.rotation.set(active&&floor?-.49:0,s*.036,0);
  let target=v(.227*s*k,arm.y-.42*k,arm.z+.067*k),curl=.18;
  let hand=look(s,v(0,-1,.11),v(-s,0,-.09));
  if(prayer){
   target.lerp(v(.24*s*k,hip.y-.021,.31*k),bow);
   if(s===-1)target.lerp(v(-.146,1.192,.391),offer);
   target.lerp(v(.041*s,1.175*k+.049*s,.465+.145*sin((t-1.45)*PI*4.2)*pulse(t,1.45,1.75,2.5,2.87)),ring);
   target.lerp(v((.028+.192*spread)*s,1.219*k-(s<0?.026*(1-step(t,6.29,6.72)):0),.287*k),folded);
   hand.slerp(look(s,v(0,.967,.251),v(-s,0,0)),max(folded,ring));
   if(s===-1)hand.slerp(look(s,v(0,.187,1),v(-s,.05,-.02)),offer);
   curl=.18*(1-folded)+.595*ring
  }else if(rest){
   let scoop=pulse(t%splashCycle,.39,1.61,2.04,3.69),toss=pulse(t%splashCycle,1.21,1.66,1.83,2.25);
   target=relax?v(s*(.44+.022*flow),hip.y+.331+.041*flow,.016+.067*flow):v(s*(.201-.116*scoop+.085*toss),hip.y+.189+.251*scoop+.043*toss+.022*flow,.391-.151*scoop-.116*toss);
   hand=look(s,v(-s*.29,.224,1),v(0,relax?-1:1,-.13));if(!relax)hand.slerp(look(s,v(-s*.32,.76,-.51),v(0,.68,.76)),toss);curl=.32
  }else if(w.activity==='sample'||w.activity==='meal'){
   const bite=pulse(t%3.28,.25,1.34,1.87,2.91);
   if(s===-1){
    target=v(-.215+.166*bite,hip.y+.106+.21*bite,.326-.12*bite);
    hand=look(s,v(.19,.89,.07),v(.9,0,-.09));curl=.74
   }else target=v(.221,hip.y+.104,.287)
  }else if(dance){
   target=v(s*(.272+.112*cos(phase)),hip.y+.425+.345*sin(phase),.24+.152*cos(t*3.14));
   hand=look(s,v(.45*s,.83,.37),v(0,.44,-.93));curl=.049
  }else if(wash){
   target=v(s*.103,hip.y+.111+.11*sin(phase),.445-.046*reach);
   hand=look(s,v(0,0,1),v(-s,.41,0))
  }else if(active){
   let sip=w.drink&&s===-1?pulse(t%5,.78,1.77,2.73,3.76):0;
   target=v(.197*s*k,.976*k,.265*k).lerp(v(-.086,1.397*k,.198*k),sip);
   hand=look(s,v(0,.1,1),v(.1,-1,0));curl=.14+sip*.33
  }
  if(weight<1){
   u.rotation.x*=weight;l.rotation.x*=weight;ft.rotation.x*=weight;
   target.lerp(v(.239*s,hip.y-.044,.085),1-weight)
  }
  pos[s]=poseArm(s,target,v(s*.91,-.88,-.33),hand,curl)
 }
 root.updateWorldMatrix(true,true);pos.campusHip=position('hips');
 pos.strideLegs=['left','right'].map(side=>['UpperLeg','LowerLeg','Foot'].map(n=>position(side+n)));
 return dance?.023*weight*Math.sin(t*6.28):0
}
// The two feet use independent toe-off, clearance and contact phases, including the high timber lip.
export function bathPose(w,bone,position,root,poseArm,pos,look){
 const {point,weight,probe,sweep:arc,firm,squat,take,fill,raise,pour,sit,grip,feet,d,y,stride,carry,phase,clock,ready,relax}=w.bath;
 const {pivot=0,exitPoint=0,arcOut=0,press=0,gripOut=0,spinL=0,spinR=0,towel=0,wipe=0,dab=0}=w.bath;
 const twist=spinL+spinR;
 const cycle=clock%splashCycle,rel=relax*relax*(3-2*relax),breath=sin(1.72*clock);
 const splash=(1-rel)*(ready?1:0);
 const dip=pulse(cycle,.14,.83,1.03,1.46)*splash,sweep=pulse(cycle,.94,1.49,1.67,2.87)*splash;
 const release=pulse(cycle,1.15,1.49,1.8,2.41)*splash;
 const lean=-.131*press-.058*towel*dab-.304*squat-.106*fill+.139*raise-.174*carry-.272*sin(PI*sit)+sit*(.17*rel-.241*dip+.07*sweep+.025*breath);
 const sway=.056*carry*sin(phase*PI)+.018*weight-.039*arc+.065*arcOut+.032*(spinL-spinR);
 bone('hips').rotation.set(0,.046*stride+.03*squat,sway*.5);
 bone('spine').rotation.set(lean,.187*take-.16*raise+.048*stride-.148*twist-.153*wipe,sway-.09*raise);
 const chest=bone('chest');
 if(chest)chest.rotation.set(.33*lean+.086*raise,.078*take-.177*pour,.088*pour);
 bone('head').rotation.set(-.138*arcOut-.09*press-.129*towel-.225*take+.306*raise+.078*carry-.199*point-.029*probe-.107*firm+.162*rel*sit+.081*sweep,-.185*twist+.152*wipe-.38*take+.24*raise-.109*point+.147*arc+.063*breath,-.233*pour-.041*rel);
 for(let [s,side]of [[1,'left'],[-1,'right']]){
  let arm=bone(side+'Shoulder');if(arm)arm.rotation.set(-.055*dip,s*(.124*dip+.138*sweep+(s<0?.088*take:0)),s*(-.113*release-.036*weight-(s<0?.183*raise:0)+.063*rel))
 }
 root.updateWorldMatrix(true,true);
 const hip=position('hips');
 for(const [s,side] of [[1,'left'],[-1,'right']]){
  let [at,level,up]=feet[s>0?0:1];
  const k=bone(side+'LowerLeg'),ft=bone(side+'Foot'),A=k.position.length(),B=ft.position.length();
  const toePoint=s<0?point:exitPoint;
  const dy=y-level-.166+.009*(1-up)*(1-toePoint),dz=(at-d)*cos(PI*pivot)-.021;
  const bend=-Math.acos(min(.99999,max(-.9999,(dy*dy+dz*dz-A*A-B*B)/(2*A*B))));
  const thigh=Math.atan2(dz,dy)+Math.atan2(-B*sin(bend),A+B*cos(bend));
  const sitA=1.723+.148*rel+.043*s+.035*dip,sitB=-1.287+.667*rel-.038*s;
  const mix=(a,b,q)=>a+(b-a)*q;
  const fold=step(sit,.04,.94);
  const a=mix(thigh+.022+.34*s*stride,sitA,fold),b=mix(bend+.035-.49*max(0,s*stride),sitB,fold);
  const wheel=s>0?arc:.77*arcOut;
  bone(side+'UpperLeg').rotation.set(a,-s*(.04*squat+.024*sit)+s*.49*wheel,-s*(.048*squat+.023*carry+.036*sit+.346*wheel),wheel>.0001?'YZX':'ZXY');
  if(wheel)bone(side+'UpperLeg').rotateY(-s*.55*wheel);
  k.rotation.set(b,0,0);ft.rotation.set(mix(-a-b-.26*up+.054-.72*toePoint,-.335-.027*breath,fold),s*.069-.266*(s>0?spinL:spinR),s*.109*wheel);
  let toe=bone(side+'Toes');if(toe)toe.rotation.x=.195*up-.062*carry+.092*squat+.126*toePoint+.037*breath*sit;
  let target=v(s*.238,hip.y-.071+.061*squat,.08-.192*s*stride+.147*squat);
  let hand=look(s,v(-s*.06,-1,.135),v(-s,.07,-.059)),curl=.201,grasp=0;
  if(s<0){
   const p=v(-.331,hip.y-.067-.121*fill,.388-.028*fill).lerp(v(-.324,hip.y+.544,.314),raise);
   target.lerp(p,take);target.x-=.135*weight+.128*arc;target.z+=.09*weight+.063*arc;
   hand.slerp(look(s,v(.04,-.89,.39),v(.84,-.2,.26)),probe);curl-=.079*point;
   hand.slerp(look(s,v(.73,-.188,.34),v(-.27,-1,.15)).slerp(look(s,v(.41,-.14,-.82),v(.83,-.32,.44)),pour),take);
   grasp=step(take,.86,1);curl+=.65*grasp
  }else{
   target.lerp(v(.195,hip.y+.063,.343),squat);
   target.lerp(v(railOffset+.014+.037*firm,hip.y+rail(d+.149)+.052-y,.149),grip);
   hand.slerp(look(s,v(-.22,-.29,1),v(.04,-1,-.15)),max(squat,grip));curl+=(.429+.129*point)*grip;grasp=grip
  }
  const balance=w.bath.exit==null?pulse(w.bath.test,.095,.508,.81,1):0;
  if(balance){
   const q=balance;
   target.lerp(v(s*.495,hip.y+.132,.079),q);
   hand.slerp(look(s,v(s,.259,.13),v(.04,-1,.12)),q);
   grasp*=1-q;curl=mix(curl,.098,q)
  }
  if(s<0&&gripOut){
   target.lerp(v(-railOffset-.021,hip.y+rail(d-.156)+.038-y,.156),gripOut);
   hand.slerp(look(s,v(.117,-.39,1),v(-.024,-1,-.162)),gripOut);
   curl+=.54*gripOut;grasp=gripOut
  }
  if(towel){
   const press=Math.abs(wipe),reach=.25-.049*press+.055*dab*press;
   target.lerp(v(s*(.213-.104*press)+.177*wipe,hip.y+.195+press*(.259-.179*dab)+s*.074*wipe,reach+.033*s*wipe),towel);
   hand.slerp(look(s,v(-s,.238,-.262),v(.078,-.46,-1)),towel);
   curl+=.437*towel;grasp=towel
  }
  const water=v(s*(.23-.151*dip+.105*sweep),hip.y+.159-.079*dip+.305*sweep+.017*breath,.32+.068*dip+.106*sweep+.051*release);
  water.lerp(v(.443*s,hip.y+.185+.022*breath,.032+.035*s),rel);
  const scoop=look(s,v(-s*.46,-.31,.84),v(0,1,.32)).slerp(look(s,v(-s*.23,.692,.81),v(.03,.62,-.71)),sweep);
  scoop.slerp(look(s,v(-s*.35,-.12,.91),v(0,-1,-.09)),rel);
  target.lerp(water,sit);hand.slerp(scoop,sit);curl=mix(curl,.26+.194*dip-.213*release,sit);
  pos[s]=poseArm(s,target,v(s*.86,-.83,-.451),hand,curl,0,false,grasp)
 }
 root.updateWorldMatrix(true,true);pos.campusHip=position('hips');
 pos.strideLegs=['left','right'].map(side=>['UpperLeg','LowerLeg','Foot'].map(n=>position(side+n)));
 return 0
}
