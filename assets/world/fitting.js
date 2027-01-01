import * as T from '../character/core/vendor/three/build/three.module.js';
// All parts share the same physical centre and the same depth buffer as the avatar.
export function fitting(root){
 const space=new T.Group();root.add(space);
 const gold=new T.MeshStandardMaterial({color:0xc29b58,metalness:.5,roughness:.28});
 const pearl=new T.MeshStandardMaterial({color:0xeadac6,roughness:.74});
 const silk=new T.MeshStandardMaterial({color:0xfff6ee,roughness:.51,metalness:.065,side:T.DoubleSide});
 const objects=[];
 const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);space.add(o);o.position.set(x,y,z);objects.push(o);return o};
 const rail=add(new T.TorusGeometry(.82,.021,12,128),gold,0,2.049,0);rail.rotation.x=Math.PI/2;
 for(const a of [-2.42,2.42,Math.PI]){
  const x=Math.sin(a)*.82,z=Math.cos(a)*.82;
  add(new T.CylinderGeometry(.017,.021,2.07,12),gold,x,1.01,z);
  add(new T.SphereGeometry(.044,16,10),gold,x,2.061,z)
 }
 add(new T.CylinderGeometry(.893,.916,.069,96),gold,0,-.049,0);
 add(new T.CylinderGeometry(.866,.894,.027,96),pearl,0,-.008,0);
 const sides=[];
 for(const s of [-1,1]){
  const g=new T.PlaneGeometry(1,1,164,28),cloth=add(g,silk,0,0,0);
  cloth.frustumCulled=false;
  sides.push({g,s,rings:Array.from({length:20},()=>add(new T.TorusGeometry(.047,.006,6,14),gold,0,2.031,0))})
 }
 let last=-1;
 return {space,update(w){
  space.position.set(-3.35,.027,44.42);
  space.visible=!w.panorama||(Math.abs(w.x)<7&&w.z>37.65&&w.z<48.91);
  if(!space.visible)return;
  const draw=w.draw||0;if(last===draw)return;last=draw;
  for(const {g,s,rings} of sides){
   const pos=g.attributes.position;
   for(let k=0;k<pos.count;k++){
    const u=k%165/164,v=Math.floor(k/165)/28;
    const drape=Math.sin(v*Math.PI)*.092*(1-draw);
    const open=1.25*(1-draw)-draw*.05+v*(1-draw)*.076;
    const a=s*(open+(Math.PI+.02-open)*u+drape*(1-u));
    const t=u*20*Math.PI*2+.29*Math.sin(v*4+u*19);
    const r=.812+(.027+.015*v)*Math.sin(t)+.012*Math.cos(2*t)+.04*v*v*v;
    const y=2.011-v*1.99+.008*Math.cos(t)*(.7+v*v);
    pos.setXYZ(k,r*Math.sin(a),y,r*Math.cos(a));
   }
   pos.needsUpdate=true;g.computeVertexNormals();
   rings.forEach((obj,i)=>{const a=s*(1.25-1.3*draw+(Math.PI-1.25+1.3*draw)*i/19);obj.rotation.y=a+Math.PI/2;obj.position.x=.82*Math.sin(a);obj.position.z=.82*Math.cos(a)})
  }
 },dispose(){for(const o of objects)o.geometry.dispose();for(const m of [pearl,silk,gold])m.dispose();space.removeFromParent()}}
}
