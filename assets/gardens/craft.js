import * as T from '../character/core/vendor/three/build/three.module.js';
export {T};
export const v=(...a)=>new T.Vector3(...a);
export const C={ivory:0xffedc4,stone:0xd9c4a0,brass:0xeab361,gold:0xffd280,ink:0x254055,slate:0x334760,wood:0x613e30,green:0x1a6a69,white:0xfffaf2,light:0xffe3a4,leaf:0x678442,rose:0xcb7698};
export const seed=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
const {sin,cos,PI,max}=Math;
export const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
export function mesh(parent,geo,mat,x=0,y=0,z=0){
 const s=new T.Mesh(geo,mat);s.position.set(x,y,z);parent.add(s);s.receiveShadow=true;return s
}
export function materials(cs){const m={cs,glass:new T.MeshPhongMaterial({color:0xb5e9f4,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide})};
 const geo=m.geo={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,10),taper:new T.CylinderGeometry(.67,1,1,8),
  roof:new T.ConeGeometry(1,1,4).rotateY(PI/4).scale(Math.SQRT2,1,Math.SQRT2),
  cone:new T.ConeGeometry(1,1,12),orb:new T.SphereGeometry(1,14,10),rock:new T.IcosahedronGeometry(1,0),leaf:new T.IcosahedronGeometry(1,1),ring:new T.TorusGeometry(1,.037,6,44),tile:new T.PlaneGeometry(),
  dome:new T.SphereGeometry(1,32,13,0,2*PI,0,PI/2)};
 const roof=new T.BufferGeometry(),A=[-.5,0,.5],B=[.5,0,.5],D=[-.5,0,-.5],E=[.5,0,-.5],P=[-.5,1,0],Q=[.5,1,0];
 roof.setAttribute('position',new T.Float32BufferAttribute([A,B,Q,A,Q,P,D,P,Q,D,Q,E,A,P,D,B,E,Q].flat(),3));roof.computeVertexNormals();geo.gable=roof;
 for(let i=0;i<4;i++){
  let g=new T.PlaneGeometry(),u=g.attributes.uv;
  for(let j=0;j<u.count;j++)u.setXY(j,(i%2)*.5+.006+u.getX(j)*.488,(i<2?.5:0)+.006+u.getY(j)*.488);
  geo['tile'+i]=g;
 }
 geo.lightbulb=geo.rock;geo.irimoya=roofShape(false);geo.spireRoof=roofShape(true);return m
}
// The same kit serves individual vehicles and static, culled districts.
export class Kit{
 constructor(parent,m){this.parent=parent;this.m=m;this.stacks=new Map();this.identity=new T.Matrix4();this.scratch=new T.Object3D()}
 at(x,y,z,ang=0){this.identity.makeRotationY(ang).setPosition(x,y,z);return this}
 add(kind,mat,col,x,y,z,w,h,d,ang=0,pitch=0,roll=0){
  const key=kind+':'+mat;
  if(!this.stacks.has(key))this.stacks.set(key,{kind,mat,entries:[]});
  const q=this.scratch;q.position.set(x,y,z);q.scale.set(w,h,d);
  if(ang?.isQuaternion)q.quaternion.copy(ang);else q.rotation.set(pitch,ang,roll,'YXZ');
  q.updateMatrix();this.stacks.get(key).entries.push([new T.Matrix4().multiplyMatrices(this.identity,q.matrix),col])
 }
 box(c,x,y,z,w,h,d,mat='solid',yaw=0,p=0,r=0){this.add('box',mat,c,x,y,z,w,h,d,yaw,p,r)}
 rod(c,x,y,z,r,h,mat='solid'){this.add('rod',mat,c,x,y,z,r,h,r)}
 ball(c,x,y,z,r,mat='solid',b=r,a=r){this.add('orb',mat,c,x,y,z,r,b,a)}
 cone(c,x,y,z,r,h,mat='roof'){this.add('cone',mat,c,x,y,z,r,h,r)}
 hoop(c,x,y,z,r,mat='metal',pitch=PI/2,yaw=0){this.add('ring',mat,c,x,y,z,r,r,r,yaw,pitch)}
 span(c,a,b,r,mat='solid',wide=false){
  const u=v(...a),d=v(...b).sub(u),len=d.length();if(len<.0001)return;
  u.addScaledVector(d,.5);
  this.add(wide?'box':'rod',mat,c,u.x,u.y,u.z,r,len,r,new T.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()))
 }
 plate(n,x,y,z,w,h,ang=0,leaf=false,c=0xffffff,pitch=0){this.add('tile'+n,leaf?'leaf':'masonry',c,x,y,z,w,h,1,ang,pitch)}
 finish(){
 for(let {kind,mat,entries} of this.stacks.values()){
  if(!this.m.geo[kind])throw Error('Unknown geometry '+kind);
  let g=this.m.geo[kind].clone(),a=new T.InstancedBufferAttribute(new Float32Array(entries.length*4),4),o=new T.InstancedMesh(g,mat==='glass'?this.m.glass:this.m.cs.solid,entries.length),type=({metal:4,tile:2,roof:2,stone:1,wood:10,warm:16,fest:16,paper:16,grass:18,rock:11,path:12,marble:13})[mat]??14;
  entries.forEach(([matrix,col],i)=>{o.setMatrixAt(i,matrix);a.setXYZW(i,(col>>16&255)/255,(col>>8&255)/255,(col&255)/255,type)});
  g.setAttribute('coat',a);o.computeBoundingSphere();this.parent.add(o)
 }this.stacks.clear();return this.parent}}
export function lamp(k,x,y,z,s=1){
 k.rod(0x263d46,x,y+1.64*s,z,.064*s,s*3.26,'metal');k.rod(C.ink,x,y+.21*s,z,.18*s,.42*s);
 k.rod(C.brass,x,y+2.97*s,z,.18*s,.13*s,'metal');k.add('taper','warm',C.light,x,y+3.26*s,z,.22*s,.51*s,.22*s);
 k.cone(C.ink,x,y+3.67*s,z,.36*s,.31*s);k.ball(C.gold,x,y+3.86*s,z,.061*s,'metal');
}
export function column(k,x,y,z,r,h,c=C.ivory){
 k.add('taper','stone',c,x,y+h/2,z,r,h,r);
 for(let d of [0,.06,.91,.97])k.rod(d===.91?C.brass:c,x,y+h*d+.16,z,r*(d===0||d===.97?1.44:1.17),max(.13,h*.045),d===.91?'metal':'solid');
}
export function spire(k,x,y,z,r,h,c=C.slate){
 k.rod(C.ivory,x,y+h*.3,z,r*.76,h*.6,'stone');
 for(let f of [.15,.45,.55,.59])k.rod(f===.55?C.brass:C.stone,x,y+h*f,z,r*.94,h*.027,'metal');
 k.cone(c,x,y+h*.8,z,r,h*.44);
 k.rod(C.brass,x,y+h*1.035,z,.055,h*.12,'metal');k.ball(C.light,x,y+h*1.09,z,.14*r,'warm')
}
export function arch(k,x,y,z,r,thick,c=C.ivory,mat='stone',n=11){
 for(let j=0;j<n;j++){let a=j*PI/n,b=a+PI/n;k.span(c,[x+r*cos(a),y+r*sin(a),z],[x+r*cos(b),y+r*sin(b),z],thick,mat,true)}
}
export function cupola(k,x,y,z,r,h,c){
 k.rod(C.brass,x,y,z,r*1.08,.21*r,'metal');
 k.add('dome','roof',c,x,y,z,r,h,r);
 for(let j=0;j<10;j++){
  let t=2*PI*j/10,pos=a=>[x+r*1.014*cos(t)*cos(a),y+h*1.01*sin(a),z+r*1.014*sin(t)*cos(a)];
  for(let u=0;u<8;u++)k.span(C.brass,pos(u*PI/16),pos((u+1)*PI/16),max(.035,r*.009),'metal')
 }
 k.rod(C.gold,x,y+h*1.1,z,r*.04,h*.29,'metal');k.ball(C.light,x,y+h*1.25,z,r*.062,'warm')
}
function roofShape(hip){
 // Shape by horizontal rings. The crown narrows toward a high ridge, with lifted eave ends.
 let p=[],uv=[],idx=[];
 for(let side=0;side<4;side++){
  let n=side%2?14:28,start=p.length/3;
  for(let j=0;j<=9;j++)for(let i=0;i<=n;i++){
   let t=j/9,u=i/n,v=u*2-1,l=.5*(1-(hip?.98:.44)*t),d=.5*(1-.991*t);
   let x=[v*l,l,-v*l,-l][side],z=[d,-v*d,-d,v*d][side];
   let y=.68*t*t+.32*t+(.13*(2*x)**4+.06*(2*z)**4)*(1-t);
   p.push(x,y,z);uv.push(u,t);
   let h=start+j*(n+1)+i;
   if(i&&j)idx.push(h-n-2,h-n-1,h,h-n-2,h,h-1)
  }
 }
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
}
