import {T,v,seed,mesh} from '../craft.js';
// A loose cotton towel held between two moving hands. The top corners follow the wrists.
export function towelEffect(parent,coords,alpine){
 const fabric=new T.PlaneGeometry(1,1,32,22),pos=fabric.attributes.position,uv=fabric.attributes.uv;
 const colors=[];
 for(let i=0;i<pos.count;i++){
  const t=1-uv.getY(i),u=uv.getX(i),edge=t>.91&&t<.98||u<.04||u>.96;
  colors.push(...(edge?[.72,.838,.91]:[.986,.989,1]));
 }
 fabric.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.94,vertexColors:true,emissive:0x26252b});
 const cloth=mesh(parent,fabric,mat);cloth.visible=false;cloth.frustumCulled=false;cloth.name='White cotton towel';
 const verts=[];
 for(let i=0;i<8;i++){
  const p=a=>[Math.cos(a*Math.PI/4)*(a%2?.24:1),Math.sin(a*Math.PI/4)*(a%2?.24:1),0];
  verts.push(0,0,0,...p(i),...p(i+1))
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
 const stars=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xffeaba,side:T.DoubleSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending}),86);
 stars.name='Dressing starlight';parent.add(stars);stars.frustumCulled=false;stars.visible=false;stars.renderOrder=11;
 const o=new T.Object3D(),rng=seed(108),dots=Array.from({length:86},()=>[rng(),rng(),rng(),rng()]);
 const wrist=(actor,J,s)=>{
  const p=J[s].wrist.clone().applyQuaternion(actor.quaternion).add(actor.position),[x,z]=coords(p.x,p.z);
  return v(x,p.y,z+.021)
 };
 return (w,actor,J)=>{
  cloth.visible=stars.visible=false;if(w.map||!J?.[1]?.wrist)return;
  const m=w.bathMotion,exiting=m?.alpine===alpine&&m.exit!=null;
  const end=w.wardrobeGlimmer,after=end?.alpine===alpine?w.time-end.start:Infinity;
  const [x,z]=coords(w.x,w.z);
  if(exiting&&m.towel>.0001){
   cloth.visible=true;
   const L=wrist(actor,J,1),R=wrist(actor,J,-1),f=m.towel;
   const mid=v().lerpVectors(L,R,.5),q=v();
   for(let j=0;j<pos.count;j++){
    const u=uv.getX(j),a=2*u-1,t=1-uv.getY(j),r=Math.sin(Math.PI*u);
    q.lerpVectors(R,L,u);
    q.x+=a*t*.074+m.wipe*t*.052*Math.sin(4.45*m.t-t);
    q.y-=(.392+.024*Math.sin(11*u+t+m.t*3))*t+.056*r;
    q.z+=.021*Math.sin(u*28+1.93*t+m.t*2)*(.25+t)+.039*r+.037*t+.029*t*Math.cos(m.t*4-t*2);
    q.lerp(mid,1-f);pos.setXYZ(j,q.x,q.y,q.z)
   }
   pos.needsUpdate=true;fabric.computeVertexNormals()
  }
  const burst=exiting?Math.max(0,1-Math.abs(m.t-14.86)/.85,1-Math.abs(m.t-20.31)/.84,
     1-Math.abs(m.t-20.78-m.approach)/.62):Math.max(0,1-after/.89);
  if(!burst)return;
  const dress=!exiting||m.t>20.96;
  stars.visible=true;stars.material.opacity=burst;
  for(const [i,[a,b,c,d]] of dots.entries()){
   const u=(c+w.time*.71)%1,A=a*6.283+w.time*3.51,r=dress?.28+.25*b:.114+.195*b;
   o.position.set(x+r*Math.cos(A),w.y+(dress?.093+u*1.83:m.y+.039+.64*u),z+(dress?0:.24)+r*Math.sin(A));
   o.rotation.set(c*3+w.time,6.28*b+w.time*2.1,d*3.14+w.time*1.8);
   o.scale.setScalar((.012+.036*d)*Math.sin(Math.PI*u)*burst);o.updateMatrix();stars.setMatrixAt(i,o.matrix)
  }
  stars.instanceMatrix.needsUpdate=true
 }
}
