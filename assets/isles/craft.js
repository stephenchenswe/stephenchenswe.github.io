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
export async function materials(renderer){
 const textures={},anis=Math.min(renderer.capabilities.getMaxAnisotropy?.()||4,8);
 await Promise.all(['path','bark','limestone'].map(async name=>{
   const r=await fetch(new URL('materials/'+name+'.webp',import.meta.url));
   if(!r.ok)throw Error('Could not open '+name);
   const im=await createImageBitmap(await r.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});
   const t=textures[name]=new T.Texture(im);t.name=name;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=anis;t.needsUpdate=true
 }));
 textures.grass=textures.masonry=textures.canopy=textures.path;
 const st=params=>new T.MeshStandardMaterial(params);
 const m={textures,solid:st({roughness:.76}),metal:st({roughness:.28,metalness:.54}),roof:st({roughness:.47,metalness:.28}),
  warm:st({emissive:0xffb84e,emissiveIntensity:.6}),light:new T.MeshBasicMaterial({color:0xfff1bd}),
  glass:st({color:0x9cb6c8,metalness:.32,roughness:.19,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}),
  waterGlass:st({color:0x75d9df,roughness:.26,transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false}),
  leaf:st({map:textures.canopy,side:T.DoubleSide,alphaTest:.42,roughness:1}),
  masonry:st({map:textures.masonry,emissive:0xffad4b,emissiveMap:textures.masonry,emissiveIntensity:.12,roughness:.41,metalness:.09}),
  stone:st({map:textures.limestone,roughness:.8,bumpMap:textures.limestone,bumpScale:.075}),
  wood:st({map:textures.bark,roughness:.94}),path:st({map:textures.path,roughness:.81,bumpMap:textures.path,bumpScale:.045}),
  grass:st({map:textures.grass,roughness:1,vertexColors:true}),
  sand:st({map:textures.path,vertexColors:true}),
  sign:new T.MeshBasicMaterial({side:T.DoubleSide}),
  bloom:new T.MeshBasicMaterial({transparent:true,opacity:.56,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})};
 for(let key of ['stone','wood','path']){
  let a=m[key],ratio=key==='stone'?4:key==='wood'?1.4:3;
  a.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  #ifdef USE_INSTANCING
   vec3 sca=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vec2 uvFactor=abs(normal.y)>0.85?sca.xz:(abs(normal.x)>.8?sca.zy:sca.xy);
   vMapUv=uv*max(vec2(.25),uvFactor/float(${ratio.toFixed(2)}));
   #ifdef USE_BUMPMAP
    vBumpMapUv=vMapUv;
   #endif
  #endif`)};
  a.customProgramCacheKey=()=>key+'uv1';
 }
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
 return m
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
 finish(cast=true){
  const m=this.m;for(let {kind,mat,entries} of this.stacks.values()){
   let obj=new T.InstancedMesh(m.geo[kind],m[mat],entries.length),color=new T.Color();
   for(let j=0;j<entries.length;j++){obj.setMatrixAt(j,entries[j][0]);obj.setColorAt(j,color.set(entries[j][1]))}
   obj.castShadow=cast&&!['glass','warm','bloom','light','waterGlass'].includes(mat);obj.receiveShadow=true;obj.computeBoundingSphere();this.parent.add(obj)
  }
  this.stacks.clear();return this.parent
 }
}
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
// Make the RGBA upload identical on the desktop client and offscreen renderer.
export function fromCanvas(el){
 const w=el.width,h=el.height,pix=el.getContext('2d').getImageData(0,0,w,h).data;
 const data=new Uint8Array(pix.length);
 for(let y=0;y<h;y++)data.set(pix.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4);
 let map=new T.DataTexture(data,w,h,T.RGBAFormat);map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map
}
