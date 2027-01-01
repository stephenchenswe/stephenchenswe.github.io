import * as T from './vendor/three/build/three.module.js';
// Project architecture and foliage onto the terrain. Only the environment
// samples this map, so no shadow-pass variants are installed on VRM materials.
export function blockers(){
 const size=1536,step=size/156;
 const canvas=()=>{const a=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(size,size):document.createElement('canvas');a.width=a.height=size;return a};
 const mask=canvas(),layer=canvas(),ctx=mask.getContext('2d'),soft=layer.getContext('2d');
 const map=new T.CanvasTexture(layer);map.flipY=false;map.generateMipmaps=false;map.minFilter=map.magFilter=T.LinearFilter;
 const matrix=new T.Matrix4(),center=new T.Vector3(),ext=new T.Vector3();
 let prev=0,last=-20,forms=[];
 function collect(world){
  forms=[];world.updateMatrixWorld(true);
  world.traverseVisible(o=>{
    if(!o.isInstancedMesh)return;
    const g=o.geometry;
    if(g.type==='TorusGeometry')return;
    const box=g.type==='BoxGeometry';
    if(!g.boundingBox)g.computeBoundingBox();
    for(let n=0;n<o.count;n++){
      o.getMatrixAt(n,matrix);matrix.premultiply(o.matrixWorld);
      g.boundingBox.getCenter(center).applyMatrix4(matrix);
      g.boundingBox.getSize(ext).multiplyScalar(.5);
      const e=matrix.elements,q=j=>Math.abs(e[j])*ext.x+Math.abs(e[j+4])*ext.y+Math.abs(e[j+8])*ext.z;
      const h=q(1),rx=Math.max(.07,q(0)),rz=Math.max(.07,q(2));
      if(center.y+h<.21||center.y<-.1||rx+rz<.29||Math.abs(center.x)>76||center.z< -43)continue;
      const inside=(center.z>64.7&&Math.abs(center.x)<8.15||Math.abs(center.x)>17.8&&Math.abs(center.z-49)<10.13);
      if(inside&&center.y>4.3)continue;
      forms.push([center.x+78,center.z+55,Math.max(0,center.y-h),center.y+h,rx,rz,box]);
    }
  })
 }
 function update(world,season,sun,t){
  if(season===prev&&Math.abs(t-last)<.92)return;
  if(season!==prev){collect(world);prev=season}
  last=t;
  ctx.setTransform(step,0,0,step,0,0);ctx.fillStyle='black';ctx.fillRect(0,0,156,156);
  const sy=Math.max(.63,sun.y*4.12),dx=-sun.x/sy,dz=-sun.z/sy;
  ctx.fillStyle='white';ctx.strokeStyle='white';ctx.lineCap='round';
  for(const [x,z,base,top,rx,rz,square] of forms){
   const a=x+dx*base,b=z+dz*base,c=x+dx*top,d=z+dz*top;
   if(square){
    const side=dx>0?1:-1;
    ctx.beginPath();ctx.moveTo(a-rx*side,b-rz);ctx.lineTo(a+rx*side,b-rz);
    ctx.lineTo(c+rx*side,d-rz);ctx.lineTo(c+rx*side,d+rz);
    ctx.lineTo(c-rx*side,d+rz);ctx.lineTo(a-rx*side,b+rz);ctx.closePath();ctx.fill();
   }else{
    ctx.beginPath();ctx.ellipse((a+c)*.5,(b+d)*.5,rx,rz,0,0,Math.PI*2);ctx.fill();
    if(top-base>Math.min(rx,rz)){ctx.lineWidth=Math.min(rx,rz)*1.86;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()}
   }
  }
  soft.fillStyle='black';soft.fillRect(0,0,size,size);soft.filter='blur(1.35px)';soft.drawImage(mask,0,0);soft.filter='none';map.needsUpdate=true
 }
 return {map,update}
}
