import {T,Kit,v,mesh,group} from './craft.js'
import {rockAt,ports,portEdge,pierY,sea,pi} from './plan.js'
import {sign} from './details.js'
import {soil} from '../isles/land.js'
import {depths,poolsJapan} from '../voyage/layout.js';
import {pools,channelPoint} from '../isles/alpine/plan.js'
const {min,max,abs}=Math;
export function piers(parent,m){
 const k=new Kit(parent,m);
 for(let [i,p]of ports.entries()){
  const x=portEdge(p),z=p.z,n=Math.ceil((p.shore-x)*2),step=(p.shore-x)/n;
  for(let j=0;j<n;j++){
   const a=x+j*step,u=a+.5*step,y=pierY(p,u),h=pierY(p,a+step)-pierY(p,a),w=j*step<7.12?6.26:4.4;
   k.box([0xaa6746,0xb2734e,0xc58861,0xb67b5a][j%4],u,y-.128,z,step+.004,.255,w,'solid',0,0,Math.atan(h/step));
   for(let t of [-1,1]){
    const b=z+t*(w/2-.096);
    if(j%5===1)k.rod(0x5b382b,u,y-6.61,b,.121,15.18,'wood');
    k.span(0xcf9a53,[a,pierY(p,a)+.911,b],[a+step,pierY(p,a+step)+.911,b],.042,'metal');
    if(j%23===1){k.rod(0x123145,u,y+.77,b,.061,1.54,'metal');k.ball(0xffdf9a,u,y+1.61,b,.132,'warm')}
   }
  }
  sign(parent,p.name+' Pier',x+5.1,pierY(p,x)+1.46,z-2.92,3.44,.64);
  k.rod(0x1f3547,x+5.1,pierY(p,x)+.557,z-2.92,.062,1.166);
 }
 for(let [x,y,z,label] of [[-54,-12.58,144.6,'Cruise  ←'],[-36,-13,64,'Rowboat  →'],[-395,-10.6,612,'Harbor  ←'],[169,-9,568,'Harbor  ←'],[196,-9,482,'Park    •    Pools'],[227,-9,754,'Aquarium  →']]){
  k.rod(0x563c30,x,y+.61,z,.071,1.422);for(let d of [-1,1])sign(parent,label,x,y+1.571,z+d*.061,2.72,.5,d===1?0:pi)
 }
 k.finish()
}
// Surface and skirt are built from the same 1.5 m survey coordinates as the controllers.
export function offshore(parent,mat){
 for(let [x0,z0,n,d]of [[-463.5,450.5,239,279],[132,276.5,1180,462],[4,992,104,104]]){
  const g=new T.BufferGeometry(),a=[],idx=[],uv=[];
  for(let j=0;j<=d;j++)for(let i=0;i<=n;i++){
   const x=x0+1.5*i,z=z0+j*1.5,q=j*(n+1)+i;
   const edge=min(i,n-i,j,d-j),y=x0===4?rockAt(x,z):soil(x,z);
   let h=(-26+(y+26)*min(1,edge/6));
   if(x<0&&x>-178&&z<506)h=Math.min(h,-22+max(z-493,-x-159,0));
   if(x>0)for(let [s,[u,b,w,l,p]]of pools.entries())if(abs(z-600-u)<w+.1&&abs(300-x-b)<l+.1)h=min(h,p-depths[s]-.23);
   if(x<0)for(const [u,b,w,l,p,d] of poolsJapan){
    const A=abs(z-650.5-u),B=abs(-282-x-b);
    if(u===102?A<10.05&&B<7.05:(A/w)**2+(B/l)**2<.99)h=min(h,p-d-.16)
   }
   if(x>0&&abs(z-777)<15.26&&abs(188-x)<8.26)h=min(h,-13.25);
   if(x>145&&x<272&&z>590&&z<746){
    const arc=channelPoint(z-600,300-x);
    if(arc&&arc.d<3.78)h=min(h,-13.25)
   }
   a.push(x,h,z);uv.push(i/n,j/d);
   if(j&&i)idx.push(q-n-2,q-1,q,q-n-2,q,q-n-1)
  }
  const rim=[];for(let i=0;i<n;i++)rim.push(i);
  for(let j=0;j<d;j++)rim.push(n+j*(n+1));
  for(let i=n;i>0;i--)rim.push(d*(n+1)+i);
  for(let j=d;j>0;j--)rim.push(j*(n+1));
  let bottom=a.length/3;
  for(let i of rim){a.push(a[3*i],-38,a[3*i+2]);uv.push(0,0)}
  let center=a.length/3;a.push(x0+.75*n,-38,z0+.75*d);uv.push(0,0);
  rim.forEach((v,i)=>{let j=(i+1)%rim.length;idx.push(v,rim[j],bottom+j,v,bottom+j,bottom+i,bottom+i,bottom+j,center)});
  g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();const o=mesh(parent,g,mat);o.name=x0===4?'Meridian Rock':x0<0?'Sakura relief':'Alpine relief'
 }
}
