import {cadence as poses} from './cadence.js';
import {v} from '../gardens/craft.js';
const tau=Math.PI*2,limit=(x,a,b)=>Math.min(b,Math.max(a,x));
// Periodic Catmull-Rom sampling keeps the hands moving continuously at the loop boundary.
function sample(angle){
 const n=poses.length,f=((angle/tau%1)+1)%1*n,i=Math.floor(f),u=f-i;
 const a=poses[(i+n-1)%n],b=poses[i],c=poses[(i+1)%n],d=poses[(i+2)%n];
 return k=>.001*(b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*b[k]-3*c[k]+d[k]-a[k]))))
}
export function swimming(w,bone,position,root,poseArm,pos,look){
 const f=w.cycle??(w.seconds||0)*tau*90/269,weight=w.weight??1,offset=w.alternate??Number(!!w.stroke);
 const m=sample(f), twist=.09*Math.sin(f)*offset;
 bone('hips').rotation.set(weight*(.2-m(0))*.59,twist*.48,0);
 bone('spine').rotation.set(weight*(-.24-.71*m(1)),twist,.018*Math.sin(f));
 if(bone('chest'))bone('chest').rotation.set(-m(2)*.69*weight,twist*.6,0);
 if(bone('upperChest'))bone('upperChest').rotation.x=(.11-m(3))*.54*weight;
 if(bone('neck'))bone('neck').rotation.x=-m(4)*.56*weight;
 bone('head').rotation.set(-(.095+.75*m(5))*weight,-twist,0);
 const sides=[[1,'left',sample(f+Math.PI*offset),6],[-1,'right',m,37]];
 for(const [s,side,q,j] of sides){
  const shoulder=bone(side+'Shoulder');
  if(shoulder)shoulder.rotation.set(0,s*weight*(q(j+2)+.43)*.34,-s*weight*q(j+1)*.46)
 }
 root.updateWorldMatrix(true,true);
 const hip=position('hips'),k=hip.y/.92;
 for(const [s,side,q,j] of sides){
  const vector=i=>v(q(j+i),q(j+i+1),q(j+i+2)).normalize();
  // Use the measured upper-arm and forearm frames directly. This avoids
  // inverse-kinematics roll discontinuities where the elbow straightens.
  const upper=vector(3),fore=vector(6),palm=vector(9),normal=vector(12).negate();
  // Keep crossed wrists clear of the face as the arms come through.
  const reach=limit((upper.y+fore.y+.28)/1.2,0,1),narrow=limit((.32-s*(upper.x+fore.x))/.51,0,1);
  const tuck=reach*narrow;
  upper.x+=s*.153*tuck;fore.x+=s*.164*tuck;
  upper.z+=.18*tuck;fore.z+=.148*tuck;
  const u=look(s,upper,vector(25).negate()),l=look(s,fore,vector(28).negate());
  const hand=look(s,palm,normal);
  if(weight<1){
   const relaxed=look(s,v(s*.11,-1,.07),v(-s,0,.04));
   for(const rotation of [u,l,hand])rotation.slerp(relaxed,1-weight)
  }
  pos[s]=poseArm(s,null,null,hand,q(j+20)*.48,0,false,.75,[u,l]);
  for(const [i,name] of ['Index','Middle','Ring','Little'].entries()){
   const bend=q(j+21+i);
   for(const [a,seg] of ['Proximal','Intermediate','Distal'].entries()){
    const node=bone(side+name+seg);
    if(node)node.rotation.set(0,a?0:s*(i-1.5)*.021,s*(.03+bend*[.93,.64,.35][a]))
   }
  }
  const thigh=vector(15),knee=q(j+18),ankle=q(j+19),flair=limit(-ankle,0,1.28);
  bone(side+'UpperLeg').rotation.set(weight*Math.asin(limit(thigh.z,-.96,.96))*.91,-s*flair*.22*weight,-s*weight*(.024+Math.abs(thigh.x)*.94));
  bone(side+'LowerLeg').rotation.set(-knee*.84*weight,0,0);
  bone(side+'Foot').rotation.set(weight*(-.41-.68*ankle),s*weight*(.035+.44*flair),-.121*s*flair*weight);
  const toes=bone(side+'Toes');if(toes)toes.rotation.x=weight*(.13*flair-.096)
 }
 root.updateWorldMatrix(true,true);pos.campusHip=position('hips');
 pos.strideLegs=sides.map(([,side])=>['UpperLeg','LowerLeg','Foot'].map(n=>position(side+n)));
 pos.seatPad=.138*hip.y;return 0
}
