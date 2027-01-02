import {towelEffect} from './towel.js';
import {T,v,seed,mesh,group} from '../craft.js';
import {splashCycle} from './motion.js';
import {H,local} from './plan.js';
// Wrist points come from the posed avatar. Freeze each ejection point on release.
export function splashes(parent,coords=local,level=H){
 const root=group(parent),rng=seed(426),shape=new T.SphereGeometry(1,7,5),mat=new T.MeshBasicMaterial({color:0xc7f9ff,transparent:true,opacity:.86,depthWrite:false});
 const drops=new T.InstancedMesh(shape,mat,132),o=new T.Object3D(),birth=[null,null];drops.name="Hand spray";root.add(drops);root.visible=false;drops.frustumCulled=false;drops.renderOrder=9;
 const rings=[-1,1].map(()=>{let r=mesh(root,new T.RingGeometry(.957,1,48),mat.clone());r.rotation.x=-Math.PI/2;r.renderOrder=8;return r});
 const rnd=Array.from({length:drops.count},()=>[rng(),rng(),rng(),rng()]);
 const stick=group(parent);stick.visible=false;
 mesh(stick,new T.CylinderGeometry(.006,.006,.206,8),new T.MeshStandardMaterial({color:0x995531}),0,.07,0);
 [0x93b754,0xffebc8,0xff8a97].forEach((c,i)=>mesh(stick,new T.SphereGeometry(.028,12,9),new T.MeshStandardMaterial({color:c}),0,.066+i*.052,0));
 const point=v(),dip=rinseKit(parent,coords,level),push=wavefront(parent),towel=towelEffect(parent,coords,level!==H);let last=-1;
 return (w,actor,body)=>{
  dip(w,actor,body.joints);push(w,level,coords);towel(w,actor,body.joints);
  stick.visible=!w.map&&w.rest==='sample'&&!w.approach4;
  if(stick.visible){point.copy(body.joints[-1].wrist).applyQuaternion(actor.quaternion).add(actor.position);
   const [x,z]=coords(point.x,point.z);stick.position.set(x,point.y,z);stick.rotation.x=.42;}
  const bath=w.rest==='bath',rinse=w.rest==='wash'&&!w.approach4;
  root.visible=!w.map&&((bath&&w.bathMotion?.ready&&!w.bathStyle)||rinse);
  if(!root.visible){last=-1;return}
  const t=(w.time-w.started)%(bath?splashCycle:1.63),water=bath?level+.14:w.y+.895;
  if(t<last||last===-1)birth.fill(null);last=t;
  let n=0;
  for(let side=0;side<2;side++){
   const s=side?1:-1,J=body.joints[s];if(!J?.wrist)continue;
   point.copy(J.wrist).applyQuaternion(actor.quaternion).add(actor.position);
   const [x,z]=coords(point.x,point.z),p=v(x,Math.max(water,point.y+.019),z-.038);
   const q=t-(bath?1.255:side*.67+.181);
   if(q>=0&&!birth[side])birth[side]=p.clone();
   const start=birth[side]||p;
   for(let [i,[a,b,c,d]]of rnd.entries()){
    if(i%2!==side)continue;
    const carry=i<30,age=carry?(t*3.4+a)%1:q-a*.154;
    if(carry){
     if(bath&&(t<.65||t>1.7))continue;
     o.position.copy(p);o.position.x+=.081*(b-.5);o.position.y-=age*age*Math.max(0,p.y-water);o.position.z-=.06*c
    }else{
     if(age<0||age>.76)continue;
     o.position.copy(start);o.position.x+=s*age*(.19+1.22*b);o.position.z+=age*(bath?-1.33-2.09*c:.14+.57*c-.48*b);
     o.position.y+=age*((bath?1.41:.22)+1.16*d-4.91*age);
    }
    if(o.position.y<water-.006)continue;
    const r=(carry?.013:.009)+c*.015;o.scale.set(r,r*(carry?1.82:1.43),r);o.updateMatrix();drops.setMatrixAt(n++,o.matrix);
   }
   let k=rings[side],f=(q+.025)/1.29;k.visible=f>.21&&f<1;
   k.position.set(start.x+s*.231,water+.01,start.z+(bath?-.91-.92*f:.061));k.scale.setScalar(.09+f*.55);k.material.opacity=.77*(1-f)
  }
  drops.count=n;drops.instanceMatrix.needsUpdate=true;
 }
}
// Render on the actual hand, in the island frame. The wrist is resolved after VRM retargeting.
function rinseKit(parent,coords,level){
 const cup=group(parent),water=new T.MeshBasicMaterial({color:0xa7eaff,transparent:true,opacity:.84,depthWrite:false});
 const cedar=new T.MeshStandardMaterial({color:0xe8b77a,side:T.DoubleSide}),band=new T.MeshStandardMaterial({color:0x99612a});
 const x=level===H?102:12,z=level===H?-43:-70,deck=level===H?.19:0;
 cup.name='Hinoki dipper';
 mesh(cup,new T.CylinderGeometry(.014,.016,.31,12),band,0,0,-.064).rotation.x=1.571;
 mesh(cup,new T.CylinderGeometry(.096,.083,.11,26,1,true),cedar,0,0,-.202);
 mesh(cup,new T.CylinderGeometry(.083,.083,.011,24),cedar,0,-.051,-.202);
 for(let i of [-1,1])mesh(cup,new T.TorusGeometry(.089+.005*i,.006,5,26),band,0,i*.043,-.202).rotation.x=1.571;
 const full=mesh(cup,new T.CylinderGeometry(.085,.085,.008,24),water,0,.034,-.202);
 const stream=new T.InstancedMesh(new T.SphereGeometry(.011,6,6),water,86);stream.name='Shoulder rinse';stream.frustumCulled=false;parent.add(stream);
 const rest=v(x+.275,level+deck+.45,z+.815),o=new T.Object3D(),random=seed(151),salt=Array.from({length:86},()=>random());
 const point=v();
 // Two fine ripples on first toe contact, independent of the later hand spray.
 const toes=[0,1].map(i=>{
   const ring=mesh(parent,new T.RingGeometry(.94,1,48),water.clone());
   ring.name='Toe ripple '+i;ring.renderOrder=9;ring.rotation.x=-Math.PI/2;
   ring.position.set(x+.064,level+.129,z-.396);ring.visible=false;return ring
 });
 return (w,actor,J)=>{
  let m=w.bathMotion;
  for(const [i,r] of toes.entries()){
   const u=((m?.toeContact??-1)-i*.505)/.94;
   r.visible=!!(!w.map&&m&&!m.exit&&m.alpine===(level!==H)&&u>0&&u<1);
   if(r.visible){r.scale.setScalar(.021+.234*(1-(1-u)**2));r.material.opacity=.87*(1-u)}
  }
  stream.visible=false;cup.visible=!w.map;cup.position.copy(rest);cup.rotation.set(0,0,0);full.visible=false;
  if(!m||!J?.[-1]?.wrist||m.alpine!==(level!==H)||!cup.visible)return;
  const loc=src=>{
   point.copy(src).applyQuaternion(actor.quaternion).add(actor.position);
   const [a,b]=coords(point.x,point.z);return v(a,point.y,b)
  };
  const right=J[-1],p=loc(right.wrist).add(v(.013,-.019,-.049));
  let follow=Math.min(1,Math.max(0,(m.take-.81)/.19));
  cup.position.lerp(p,follow);cup.rotation.set(.116*m.fill-.58*m.pour,-.334*m.raise,-1.36*m.pour,'YXZ');
  full.visible=m.r>=2.21&&m.r<4.03&&!m.exit;
  if(m.pour>.04){
   stream.visible=true;const spout=v(-.084,.044,-.202).applyQuaternion(cup.quaternion).add(cup.position);
   const shoulder=loc(right.shoulder);
   for(let [i,s] of salt.entries()){
    let q=(i/86+w.time*1.61)%1,u=Math.min(1,q*1.56);
    o.position.copy(spout).lerp(shoulder,u);
    o.position.y+=.049*Math.sin(u*3.142)-.43*Math.max(0,q-.57)*2.1;
    o.position.x+=(s-.54)*(.03+.083*q)+.041*u;
    o.position.z-=.038*u+.107*q*q;
    o.scale.setScalar((.54+.57*s)*m.pour);o.scale.y*=2.7;o.updateMatrix();stream.setMatrixAt(i,o.matrix)
   }
   stream.instanceMatrix.needsUpdate=true
  }
 }
}
function wavefront(parent){
 const root=group(parent),crests=[];root.name='Forward splash';root.visible=false;
 for(let i=0;i<3;i++){
  const g=new T.PlaneGeometry(1,1,46,5),uv=g.attributes.uv,pos=g.attributes.position;
  for(let j=0;j<uv.count;j++){
   const a=uv.getX(j)-.5,t=uv.getY(j),r=1+.17*t;
   pos.setXYZ(j,Math.sin(a*1.96)*r,Math.sin(Math.PI*t)*(.9+.1*Math.cos(a*37)),1-r*Math.cos(a*1.96))
  }
  const m=new T.MeshBasicMaterial({color:i?0xd2faff:0x8fe6ef,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false});
  let arc=mesh(root,g,m);arc.renderOrder=8;crests.push(arc)
 }
 return (w,level,coords)=>{
  const m=w.bathMotion;
  root.visible=!!(m&&m.ready&&m.alpine===(level!==H)&&!w.bathStyle&&!w.map);
  if(!root.visible)return;
  const [x,z]=coords(w.x,w.z);root.position.set(x,level+.141,z);
  for(let [j,o]of crests.entries()){
   const q=(m.clock%splashCycle-1.204-.129*j)/1.67;
   o.visible=q>0&&q<1;if(!o.visible)continue;
   const distance=1-(1-q)**2;
   o.position.z=-.415-2.29*distance;
   o.scale.set(.326+distance*1.53,(.032+.119*Math.sin(Math.PI*Math.sqrt(q)))*(1-q)/(j+1),.386+1.28*distance);
   o.material.opacity=.73*(1-q)**1.3
  }
 }
}
