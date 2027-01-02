import {gallery} from '../../voyage/gallery.js';
import {avenues} from './avenues.js';
import {T,v,mesh,group,seed,Kit,spire,column,arch,cupola} from '../craft.js';
import {base as H,TAU,slide,river,pools,chutes,flumeAt,boards,runs} from './plan.js';
import {brass,ivory,aqua,coral,gold,navy,wood,chair,cord,palm,table,trim,lamp8,pipe,sign,basin8,surface} from './build.js';
import {cascade} from '../sakura/garden.js';
import {mist} from '../sakura/onsen.js';
import {hanabi} from '../sakura/season.js';
const {PI,cos,sin,abs}=Math;
function royal(ctx){
 const k=ctx.zone(-252,64,Infinity);
 k.at(-252,H,56);
 for(let s of [-1,1]){
  k.box(ivory,21.58*s,7,0,.72,14,38,'stone');k.box(ivory,12.55*s,7,18.59,18.72,14,.74,'stone');
  for(let j of [-1,1])spire(k,21.57*s,0,18*j,5.27,37+j*4,0x28547c);
  for(let j=0;j<3;j++){
   let x=s*(6+j*6.23);spire(k,x,11,-7,3.44,40-j*8,0x255b85);
   column(k,x,0,19.43,.57,13);arch(k,s*(x*s-3.1),6,19.79,2.89,.243,gold,'metal',19);
   for(let y of [4,10])k.box(0xffbd6b,x-s*2.87,y,19.09,2.12,3.06,.111,'fest')
  }
  for(let z=-14;z<18;z+=5){
   column(k,s*12,0,z,.604,13,ivory);k.ball(gold,s*12,4.02,z,.47,'fest');
   k.box(0x3682ad,s*21.12,6,z,.12,9,3.51,'glass');
   for(let j=0;j<8;j++)k.ball(j%2?gold:aqua,s*20.95,2+j,z,.137,'gem')
  }
  k.box(gold,s*3.04,.113,0,.16,.05,37,'metal')
 }
 k.box(ivory,0,7,-18.62,44,14,.81,'stone');k.box(0x31577c,0,13.65,0,45,.8,40);
 k.box(0x9b272f,0,.07,0,6.1,.09,37);
 for(let j=0;j<7;j++)k.box(ivory,0,j*.124,-15-j*.36,16-j,.31,5.56);
 k.box(gold,0,3,-17,5,5.1,.74,'metal');k.box(coral,0,2,-15.87,4,2,2.14);
 k.box(ivory,0,11.47,18.59,6.76,5.51,.74,'stone');arch(k,0,6.07,19.2,3.24,.537,gold);
 spire(k,0,13,0,8.54,50,navy);cupola(k,0,17,11,5.8,8.9,0x2277a1);
 for(let i=0;i<3;i++){
  k.hoop(gold,0,7.33+i,0,i+3);
  for(let j=0;j<48;j++)k.ball(0xffde82,(i+3)*cos(j*TAU/48),7.11+i,(i+3)*sin(j*TAU/48),.171,'gem')
 }
 gallery(k,0);k.at(0,0,0);k.rod(0xd7ab89,-252,H+.01,93,18.13,.084,'stone');
 for(let j=0;j<48;j++){
  let t=TAU*j/48;
  if(abs(sin(t))>.27){k.rod(ivory,-252+16*cos(t),H+.27,93+16*sin(t),.24,.524);k.ball(gold,-252+16*cos(t),H+.69,93+16*sin(t),.208,'fest')}
 }
 for(let s of [-1,1])for(let j=0;j<5;j++){
  let a=-252+s*(23+.64*j),z=75+j*7.44;
  lamp8(k,a,H,z);palm(k,a+s*5,H,z,6.32);cord(k,[a,H+3.64,z],[a+.64*s,H+3.64,z+7.44])
 }
 sign(k.parent,'ROYAL  PAVILION',-252,H+10.59,75.51,10.21,1.71);
 k.finish();hanabi(ctx,[-302,15,-26])
}
function divingTower(ctx,k){
 // Each run ends at a separate board, with a clear exit and clear water below.
 for(let o of boards){
  const {x,z,n,rise,run,h,spring,end,label}=o,deck=H+.125+h;
  for(let i=1;i<=n;i++){
   const a=x+run*(i-.5),y=H+i*rise;
   k.box(0xe3e0d4,a,y-.079,z,run+.003,.156,1.92,'stone');
   k.box(0x449bad,a-run*.42,y+.002,z,.044,.012,1.87);
   if(i===1||i===n||i%5===0)for(let s of [-1,1])k.rod(navy,a,y+.508,z+s*.91,.02,1.02,'metal')
  }
  for(let s of [-1,1]){
   const b=z+s*.91;
   k.span(ivory,[x,H-.066,b],[38,deck-.089,b],.204,'stone',true);
   for(let q of [.54,1.09]){
    k.span(navy,[x,H+q,b],[38,deck+q,b],.024,'metal');
    k.span(navy,[38,deck+q,b],[spring?40.4:end-1.7,deck+q,b],.024,'metal')
   }
   for(let a=38;a<=(spring?40.4:end-1.7);a+=1.07)k.rod(navy,a,deck+.516,b,.022,1.14,'metal');
   k.span(0xd8e2df,[38.69,H+.12,z+s*.6],[39.21,deck-.12,z+s*.6],.36,'stone',true);
   if(h>=3)k.span(ivory,[39,deck-1.79,z+s*.599],[spring?40.36:42.55,deck-.205,z+s*.599],.236,'stone',true);
   if(h>=5)k.span(ivory,[35,H,z+s*.64],[37.78,deck-.28,z+s*.64],.29,'stone',true)
  }
  const stop=spring?40.52:end;
  k.box(ivory,(stop+38)*.5,deck-.144,z,stop-38,.282,2.32,'stone');
  k.box(spring?0x19b6cb:0x38bbce,(end+40)*.5,deck-.019,z,end-40,.046,spring?.89:2.23);
  k.box(0xe4f8f8,end-.12,deck+.007,z,.085,.012,spring?.84:2.214);
  for(let i=0;i<11;i++)k.box(0x5fd5d5,end-.35-i*.08,deck+.006,z,.014,.01,spring?.81:2.19);
  k.rod(navy,x-.35,H+.63,z+1.45,.043,1.286);
  sign(k.parent,label.toUpperCase(),x-.35,H+1.51,z+1.45,2.15,.474,-PI/2)
 }
 for(let j=0;j<2;j++){
  let z=82.06+32*j;
  for(let a of [40.54,41.36]){
   k.rod(ivory,a,H-.5,z,.041,2.67,'metal');
   k.span(ivory,[a,H+.83,z],[a,H+.83,z-.57],.047,'metal')
  }
  for(let i=0;i<=6;i++)k.box(ivory,40.95,H+.01-i*.267,z,.86,.051,.164,'metal')
 }
 for(let i=0;i<3;i++)for(let j=0;j<84;j++)k.ball(j%8<4?ivory:0x176795,44+.68*j,H+.17,109+3.17*i,.089);
 for(let j=0;j<4;j++){
  let a=47+j*5.73;
  k.rod(ivory,a,H+1.39,77,.058,2.78);
  k.cone(0x177cc9,a,H+3.09,77,2.12,.722);
  for(let s of [-1,1])k.box(ivory,a+s*.78,H+.36,77,.814,.137,1.89)
 }
 for(let s of [-1,1])k.rod(navy,18.41,H+1.411,95.4+s*2.1,.061,2.823);
 sign(k.parent,'DIVING   /   1  ·  3  ·  5  ·  7.5  ·  10 m',18.41,H+3.26,95.4,5.54,.872,-PI/2)
}

function slides(ctx){
 const k=ctx.zone(135,72,Infinity),rnd=seed(9104);
 for(let i of [0,3,4,5]){let [x,z,w,d,h]=pools[i];basin8(ctx,k,x,z,w,d,h)}
 // A separate centerline for the shell places the tube floor, rather than its center, on the launch deck.
 const rail=new T.MeshStandardMaterial({color:ivory,metalness:.36,roughness:.236});
 for(let i=0;i<=chutes.length;i++){
  const sample=t=>flumeAt({flume:i},t),n=i===0?420:i>2?82:246,points=[];
  for(let j=0;j<=n;j++){
   const [a,y,b]=sample(j/n);if(j>0&&y<H+.71)break;
   points.push([a,y+1.032,b])
  }
  const ring=new T.MeshPhongMaterial({color:[0x91eafa,0xee9146,0x54c8ee,0x55dfee,0xffb52a,0xed7558][i],
    opacity:i?.235:.168,transparent:true,shininess:150,specular:0xe1fbff,side:T.DoubleSide,depthWrite:false});
  const path=new T.CatmullRomCurve3(points.map(p=>v(...p)));
  let outerTube=pipe(k.parent,points,1.315,ring,false,points.length,32);outerTube.renderOrder=7;outerTube.name='Crystal flume '+i;
  const water=new T.MeshPhongMaterial({color:0x67e3f5,transparent:true,opacity:.39,depthWrite:false,shininess:90});
  pipe(k.parent,points.map(([a,y,b])=>[a,y-1.234,b]),.183,water,false,points.length,14);
  const ends=[[],[]];
  for(let j=0;j<points.length;j++){
   const [a,y,b]=points[j],d=path.getTangent(j/(points.length-1)).normalize();
   const right=v(d.z,0,-d.x).normalize(),q=new T.Quaternion().setFromUnitVectors(v(0,0,1),d);
   for(let s of [-1,1])ends[+(s>0)].push([a+right.x*s*1.22,y-.47,b+right.z*s*1.22]);
   const step=i>2?22:i?21:17;
   if(j%step&&j!==points.length-1)continue;
   k.add('ring','metal',j?ivory:gold,a,y,b,1.324,1.324,1.324,q);
   if(j===0){
    // A faceted transparent mouth with a wide lip, facing each actual approach.
    const collar=mesh(k.parent,new T.CylinderGeometry(1.426,1.315,.59,40,1,true),ring.clone(),a-.24*d.x,y-.24*d.y,b-.24*d.z);
    collar.name='Glass launch '+i;collar.material.opacity=.42;collar.renderOrder=7;
    collar.quaternion.setFromUnitVectors(v(0,1,0),d.clone().negate());
    for(let u=0;u<24;u++){
     const lamp=v(1.362*cos(u*TAU/24),1.362*sin(u*TAU/24),0).applyQuaternion(q);
     k.ball(u%2?ivory:aqua,a+lamp.x,y+lamp.y,b+lamp.z,.066,'gem')
    }
    k.add('ring','glass',aqua,a-d.x*.235,y,b-d.z*.235,1.359,1.359,1.359,q);
    k.add('ring','metal',ivory,a-d.x*.295,y,b-d.z*.295,1.385,1.385,1.385,q)
   }
   // Do not drop a support through another turn, the staircase, or a pool.
   if(j%(step*2)===0&&y>H+3&&!(a>39&&a<105&&b>79)&&!(a>240&&a<312&&b>32)&&!(a>134&&a<172&&b>32)
    &&!(abs(a-121)<2.11&&b>60)&&!points.some(([x,h,z])=>h<y-1.86&&Math.hypot(x-a,z-b)<2.03)){
    k.rod(ivory,a,(y+H-1.25)/2,b,.113,y-H-1.25,'metal');k.rod(brass,a,y-1.271,b,.222,.145,'metal')
   }
  }
  for(let p of ends)pipe(k.parent,p,.03,rail,false,p.length,8)
 }
 divingTower(ctx,k);

 for(let [a,b,count,run,s]of runs){
  const rise=.2,y=count*rise;
  for(let j=1;j<=count;j++){
   let x=a+(s?0:run*(j-.5)),z=b-(s?run*(j-.5):0),q=H+rise*j;
   k.box(j%4?ivory:0xd5eef7,x,q-.112,z,s?3.4:run+.017,.219,s?run+.017:2.71,'stone');
   if(j%4===0)for(let h of [-1,1]){
    let dx=s?1.57*h:0,dz=s?0:h*1.235;
    k.rod(brass,x+dx,q+.56,z+dz,.037,1.179,'metal');
    k.span(ivory,[x+dx,q+1.103,z+dz],[x+dx-(s?0:4*run),q+1.103-4*rise,z+dz+(s?4*run:0)],.054,'metal');
    if(j%12===0&&!(a===121&&z>=66&&z<=81))k.rod(navy,x+dx,q-rise*j/2,z+dz,.113,rise*j)
   }
  }
  if(s){
   const z=b-count*run;k.box(ivory,a,H+y-.15,z-.663,3.79,.312,1.82);
   for(let t of [-1,1])k.rod(ivory,a+t*1.54,H+y*.5,z-.02,.124,y);
   k.rod(navy,a+3.88,H+.93,b-2.3,.062,1.87);
   sign(k.parent,'TUBE  SLIDE',a+3.88,H+2.28,b-2.3,3.76,.83)
  }else{
   k.box(ivory,153.39,H+y-.136,b,19.24,.27,3.12);
   for(let x of [147,154,161])k.rod(navy,x,H+y*.5,b-1.27,.113,y);
  }
 }
 // Twin cascades into the deep lagoon and a raised, open-sided river.
 for(let i=0;i<12;i++){
  const x=253+4*i,y=3.8+rnd()*5.5;
  k.add('rock','stone',0x695d4c,x,H+2,32,3.36,y,2.34,rnd()*5);
  cascade(ctx,k.parent,x,H+.129,34.09,1.66,y+.84);mist(ctx,k.parent,x,H+.168,34.8,3.68,2,5,.47)
 }
 let p=river(0);
 for(let j=1;j<=265;j++){
  const q=river(j/265),x=.5*(p[0]+q[0]),z=.5*(p[2]+q[2]),dx=q[0]-p[0],dz=q[2]-p[2],theta=Math.atan2(dx,dz),length=Math.hypot(dx,dz);
  k.box(0x177e96,x,H-3.945,z,6.67,.206,length+.39,'solid',theta);
  for(let s of [-1,1]){
    k.box(0x246781,x+s*3.296*cos(theta),H-1.89,z-s*3.296*sin(theta),.213,4.19,length+.56,'stone',theta);
    k.box(0xbcaa8a,x+s*4.233*cos(theta),H-.136,z-s*4.233*sin(theta),1.64,.267,length+.91,'stone',theta);
   }
  for(let s of [-1,1])k.box(ivory,x+s*3.377*cos(theta),H+.25,z-s*3.377*sin(theta),.284,.48,length+.42,'stone',theta);
  if(j%5===0&&z>49&&z<125&&abs(x-121)>7){
   let a=x+5.48*cos(theta),b=z-5.48*sin(theta);
   if(abs(b-95)>6&&abs(b-63)>4)palm(k,a,H,b,4.5+rnd()*4)
  }
  p=q
 }
 const riverSkin=new T.MeshPhongMaterial({color:0x86fafa,shininess:88,opacity:.36,transparent:true,depthWrite:false});
 let geometry=new T.BufferGeometry(),P=[],ix=[];
 for(let j=0;j<=280;j++){let [x,y,z]=river(j/280),[a,,b]=river((j+.2)/280),d=Math.atan2(a-x,b-z);
  for(let s of [-1,1])P.push(x+s*3.17*cos(d),y-.061,z-s*3.17*sin(d));
  if(j){let i=2*j;ix.push(i-2,i,i-1,i,i+1,i-1)}
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(P,3));geometry.setIndex(ix);geometry.computeVertexNormals();riverSkin.side=T.DoubleSide;mesh(k.parent,geometry,riverSkin);
 const rings=[];
 for(let j=0;j<10;j++){
  let tube=mesh(ctx.parent,ctx.m.geo.tube,new T.MeshStandardMaterial({color:j%2?0x199ccb:0xffb340}));tube.rotation.x=PI/2;rings.push(tube)
 }
 ctx.ticks.push(w=>rings.forEach((o,i)=>{o.position.set(...river(i/10+w.time/58));o.visible=w.ride!=='drift'&&!w.inRiver}));
 for(let [x,z,n]of [[245,88,15],[242,131,15],[49,74,9],[22,41,7]]){
  for(let j=0;j<n;j++){
   let a=x+j*5.4;if(Math.abs(a-286)<4||Math.abs(a-72)<5)continue;
   k.rod(wood,a,H+1.58,z,.042,3.2);k.cone(j%3?ivory:0xf39145,a,H+3.39,z,2.33,.88);
   for(let i of [-1,1]){
    k.box(ivory,a+i*1.14,H+.32,z+1,.859,.153,2.13);k.box(ivory,a+i*1.14,H+.7,z-.342,.859,.144,1.17,'solid',0,.741)
   }
  }
 }
 for(let i=0;i<18;i++){let a=8+i*4.56;
  k.add('rock','stone',i%2?0x526448:0x685239,a,H+.22,32.8+3*cos(i),2.29,2.47+rnd()*4,2.61,rnd()*5);
  palm(k,a,H,34,5.59+rnd()*7)
 }
 for(let j=0;j<17;j++)palm(k,327+cos(j)*4,H,22+j*6.28,6+rnd()*3);
 for(let j=0;j<8;j++){let a=241+j*11;k.box(ivory,a,H+3.65,17,8.73,7.4,6.54,'stone');k.add('gable','roof',coral,a,H+7.4,17,9.4,3.2,7.43);for(let i=-1;i<=1;i++)k.box(aqua,a+2.5*i,H+3.6,20.36,1.53,4,.15,'glass')}
 k.finish()
}
export function coastal(ctx){royal(ctx);slides(ctx);avenues(ctx)}
