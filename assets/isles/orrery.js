import {T,v,mesh,group,Kit,C,seed,spire,cupola,column,arch,lamp} from './craft.js';
import {sea,site,soil,changed,ground,chart,clamp,TAU} from './land.js';
const {PI,cos,sin,hypot,abs,max,min}=Math;
function palace(k,scale,tint,kind){
 let s=scale,c=C.ivory,g=C.brass;
 k.rod(0xefe0cd,0,-3,0,15*s,6.1,'stone');k.rod(g,0,.1,0,15.17*s,.24,'metal');
 for(let i=-2;i<=2;i++){
  let h=(i===0?15:abs(i)===1?9:12)*s,x=i*4.9*s,z=abs(i)*-1*s,b=4.93*s;
  k.box(c,x,h/2,z,b,h,7*s,'stone');
  for(let j=0;j<h-3*s;j+=4.4*s)for(let a of [-1,1]){
   k.plate(kind%2,x,2.44*s+j,z+a*3.51*s,b*.9,4.2*s,a===1?0:PI);
   k.box(g,x,j+.26*s,z,5*s,.23*s,7.25*s,'metal')
  }
  k.add('roof','roof',tint,x,h+s*1.75,z,2.7*s,3.5*s,3.92*s);
  if(!i||abs(i)===2){
   let r=(i?2.1:4.2)*s,y=h+2*s;
   k.rod(c,x,y,z,r*.94,5*s,'stone');cupola(k,x,y+2.5*s,z,r,r*1.23,tint);
   for(let j=0;j<12;j++){let a=j*PI/6;k.rod(g,x+r*cos(a),y,z+r*sin(a),.1*s,4.5*s,'metal')}
  }
 }
 for(let a of [-1,1]){
  for(let i of [-1,1])spire(k,a*10.9*s,0,i*4.55*s,1.57*s,(i>0?19:23)*s,tint);
  for(let i of [-1,1])spire(k,a*3.05*s,0,i*3.6*s,1.25*s,19*s,tint);
  for(let j=-4;j<=4;j++){
   column(k,j*2.5*s,0,a*6*s,.26*s,4*s);if(j<4)arch(k,(j+.5)*2.5*s,4*s,a*6*s,1.25*s,.155*s,c,'stone',8);
   if(j%2===0)lamp(k,j*2.5*s,0,a*6.86*s,1.32*s)
  }
  k.box(c,0,5.4*s,a*5*s,21.5*s,.49*s,3.6*s,'stone')
 }
}

export function orrery(parent,m){
 let k=new Kit(parent,m);k.at(82,4.4,1070,Math.PI);palace(k,1.34,0x31669b,0);k.finish();
 const dial=group(parent,82,40.85,1070);
 for(let i=0;i<3;i++){
   const o=mesh(dial,new T.TorusGeometry(3.24+i*.48,.086,10,80),new T.MeshStandardMaterial({color:0xd7a54c,emissive:0x533215,metalness:.65}));
   o.rotation.set(.26+i*.71,.82*i,1.12*i)
 }
 mesh(dial,new T.SphereGeometry(1.395,32,22),new T.MeshBasicMaterial({color:0xffcc73}));
 return t=>{dial.rotation.y=t*.152;dial.rotation.z=.25*Math.sin(t*.08)}
}
