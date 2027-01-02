import * as T from '../character/core/vendor/three/build/three.module.js';

// The OLD play area uses the original 60 cm relief grid. The new pools have
// openings in the mesh down to their tiled floor instead of overlapping terrain.
export function mainland(parent,mat,land){
 const chunks=[];
 for(let i=-2;i<2;i++)for(let j=-2;j<=2;j++){
  const a=i*72,b=j*72;
  // Match the shared edges exactly, including the old 60 cm grid.
  const axis=(c,n)=>{const count=c===-1||c===0?120:72;return Array.from({length:count+1},(_,j)=>n+72*j/count)};
  const X=axis(i,a),Z=axis(j-1,b),L=X.length;
  let g=new T.PlaneGeometry(72,72,L-1,Z.length-1);
  g.rotateX(-Math.PI/2);g.translate(a+36,0,b+36);
  let p=g.attributes.position,tri=[];
  for(let h=0;h<p.count;h++){
   let u=h%L,v=Math.floor(h/L),x=X[u],z=Z[v];
   p.setXYZ(h,x,land(x,z),z);
   if(u<L-1&&v<Z.length-1){
    tri.push(h,h+L,h+1,h+L,h+L+1,h+1)
   }
  }
  g.setIndex(tri);g.computeVertexNormals();
  let o=new T.Mesh(g,mat);o.name='Coast '+i+','+j;parent.add(o);chunks.push(o)
 }
 return chunks
}
