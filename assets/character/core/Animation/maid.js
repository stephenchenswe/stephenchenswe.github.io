import * as T from '../vendor/three/build/three.module.js';
import {clips,maidClips,walkClip,runClip} from './maid-catalog.js?v=777';
let pending,values;
const clamp=T.MathUtils.clamp, v=(...a)=>new T.Vector3(...a),q=()=>new T.Quaternion();
export function loadMaid(){
 return pending??=(async()=>{
  const r=await fetch(new URL('./maid.bin?v=777',import.meta.url));
  if(!r.ok)throw Error('Maid clips unavailable');
  values=new Float32Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  if(values.length!==clips.at(-1).offset+130*clips.at(-1).frames)throw Error('Incomplete motion library');
 })().catch(e=>{pending=null;throw e});
}
export function sampleMaid(action,time,duration,walk){
 const clip=walk?(walk.running?runClip:walkClip):maidClips.get(action);
 if(!clip||!values)return null;
 const sec=walk?(walk.maidTime??walk.cycle*clip.seconds/(Math.PI*2))%clip.seconds:time;
 const p=clamp(sec*clip.hz,0,clip.frames-1),f=p-Math.floor(p),from=clip.offset+Math.floor(p)*130-7,to=clip.offset+Math.ceil(p)*130-7;
 const a=new Float32Array(137);
 for(let j=7;j<137;j++)a[j]=values[from+j]*(1-f)+values[to+j]*f;
 for(let i=10;i<=38;i+=7)q().fromArray(values,from+i).normalize().slerp(q().fromArray(values,to+i).normalize(),f).toArray(a,i);
 const k=walk?clamp(walk.stride,0,1):T.MathUtils.smoothstep(Math.min(time,duration-time),0,Math.min(.22,duration*.2));
 return {a,k,walking:!!walk};
}
// Humanoid goals are relative to the source pelvis. Solve them against the
// measured V670 segment lengths, without changing bone positions or rest size.
const shoeQ=new T.Quaternion(.5,.5,-.5,.5);
export function retarget({a,k,walking},bone,position,orient,root,book,gear,poseArm,pos){
 if(!k)return 0;
 const quat=i=>new T.Quaternion(a[i],-a[i+1],-a[i+2],a[i+3]).normalize();
 const vec=i=>v(-a[i],a[i+1],a[i+2]);
 const old=new Map(),remember=n=>{const j=bone(n);if(j)old.set(j,j.quaternion.clone())};
 for(const n of ['hips','spine','chest','upperChest','neck','head'])remember(n);
 const hip=position('hips'),scale=hip.y/.98,pelvis=quat(10);
 for(const side of ['left','right'])for(const part of ['UpperLeg','LowerLeg','Foot','Toes','Shoulder','UpperArm','LowerArm','Hand'])remember(side+part);
 orient('hips',pelvis.clone());
 for(const [n,i,r] of [['spine',42,.38],['chest',45,.36],['upperChest',48,.28],['neck',51,.44],['head',54,.55]]){
  const j=bone(n);if(j)j.rotation.set(a[i]*r,-a[i+2]*r,-a[i+1]*r,'YXZ')
 }
 root.updateWorldMatrix(true,true);
 let low=Infinity;
 for(const [s,side,i,h] of [[1,'left',14,28],[-1,'right',21,35]]){
  const joint=side+'UpperLeg',shin=side+'LowerLeg',foot=side+'Foot';
  const start=position(joint),L=start.distanceTo(position(shin)),M=position(shin).distanceTo(position(foot));
  const goal=vec(i).applyQuaternion(pelvis).multiplyScalar(scale).add(hip);
  goal.y+=.075*scale;
  const axis=goal.sub(start),d=clamp(axis.length(),Math.abs(L-M)+.015,L+M-.0004);
  axis.normalize();
  const pole=v(.085*s,0,1).applyQuaternion(pelvis);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const along=(L*L-M*M+d*d)/(2*d),knee=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,L*L-along*along)));
  const down=v(0,-1,0);
  orient(joint,q().setFromUnitVectors(down,knee.clone().normalize()));
  orient(shin,q().setFromUnitVectors(down,axis.multiplyScalar(d).sub(knee).normalize()));
  orient(foot,pelvis.clone().multiply(quat(i+3)).multiply(shoeQ));
  low=Math.min(low,position(foot).y);
  if(gear||(s===1&&book))continue;
  const target=vec(h).applyQuaternion(pelvis).multiplyScalar(scale).add(hip);
  const hand=pelvis.clone().multiply(quat(h+3));
  if(s===1)hand.multiply(new T.Quaternion(0,0,1,0));
  pos[s]=poseArm(s,target,v(.48*s,-.79,-.64).applyQuaternion(pelvis),hand,.17);
  for(const [n,finger] of ['Thumb','Index','Middle','Ring','Little'].entries()){
   const at=(s===1?97:117)+4*n;
   const parts=n?['Proximal','Intermediate','Distal']:['Metacarpal','Proximal','Distal'];
   parts.forEach((segment,t)=>{
    const node=bone(side+finger+segment);if(!node)return;
    const flex=clamp(.34-.88*a[at+[0,2,3][t]],-.2,1.23);
    node.rotation.z=T.MathUtils.lerp(node.rotation.z,s*flex*(n?1:.56),k);
    if(!t)node.rotation.y+=s*k*a[at+1]*.27;
   });
  }
 }
 if(k<1)for(const [j,prev]of old)j.quaternion.copy(prev.slerp(j.quaternion,k));
 root.updateWorldMatrix(true,true);
 if(!book&&!gear)for(const [s,side] of [[1,'left'],[-1,'right']])pos[s].wrist=position(side+'Hand');
 const lift=(a[8]-.98)*scale;
 return k*(walking?clamp(.079*scale-low,-.09,.16):Math.max(.071*scale-low,lift,-.86*scale));
}
