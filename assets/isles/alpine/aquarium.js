import {T,group,mesh,v,Kit,seed,arch,column,spire,cupola} from '../craft.js';
import {base as H,TAU,height} from './plan.js';
import {wood,brass,ivory,navy,gold,coral,aqua,chair,table,sign,basin8,pipe,lamp8} from './build.js';
const {PI,sin,cos,abs,hypot}=Math;
const aquaGold=0xebd392;
function exterior(ctx){
 let k=ctx.zone(190,81,Infinity);
 k.at(190,H,75);
 for(let s of [-1,1]){
  k.box(ivory,s*13.75,8,0,15.61,16,14,'stone');
  k.box(navy,s*13.5,16.2,0,15.6,.631,14.35,'metal');
  spire(k,s*21.5,0,5,5.05,37,0x125785);spire(k,s*7.73,0,6.1,3.24,30,0x2a7297);
  for(let j=0;j<3;j++){
   let x=s*(10.14+3.49*j);column(k,x,0,7.53,.458,15.3);
   k.box(0x24bdcf,x+s*1.62,7.14,7.11,2.22,10.94,.24,'glass');arch(k,x+s*1.62,11.53,7.31,1.52,.28,aquaGold,'metal');
   for(let i=0;i<18;i++)k.add('lightbulb','gem',i%2?aqua:ivory,x,.7+.735*i,8.028,.184,.278,.184)
  }
  for(let i=0;i<30;i++){
   let t=TAU*i/30;k.add('lightbulb','gem',i%2?ivory:0x55f5ff,s*21.5+4.66*cos(t),19.9,5+4.66*sin(t),.244,.411,.244)
  }
  column(k,s*5.91,0,7.66,.362,7.36);
  for(let i=0;i<=6;i++)lamp8(k,s*6.86,0,11+i*3.11)
 }
 k.box(navy,0,16.4,0,13,7.094,14.28,'metal');
 arch(k,0,7.05,7.38,5.91,.59,brass,'metal',36);arch(k,0,7.05,-6.93,5.91,.51,gold,'metal',36);
 for(let i=0;i<46;i++){
  let a=i*PI/45;k.ball(i%3?0xffedbc:0x7cfbff,5.94*cos(a),7.05+5.94*sin(a),7.78,.163,'gem')
 }
 cupola(k,0,20,0,7.9,9.4,0x14496d);spire(k,0,27.4,0,1.08,8.4,0x1d926f);
 k.at(0,0,0);k.box(0xdeece8,190,H+.012,87,11,.092,29,'stone');
 sign(k.parent,'Aquarium',190,H+16.61,82.38,14,2.99);
 for(let j=0;j<2;j++){
  const fan=group(ctx.parent,190+(j?19:-19),H+.54,85),beam=mesh(fan,new T.ConeGeometry(3.14,38,32,1,true),new T.MeshBasicMaterial({color:j?0x7ecfff:0xffcf94,blending:T.AdditiveBlending,transparent:true,opacity:.106,side:T.DoubleSide,depthWrite:false}),0,19,0);
  beam.rotation.z=PI;
  ctx.ticks.push(w=>{fan.visible=ctx.U.day.value<.2;fan.rotation.z=.53*sin(.46*w.time+j*PI);fan.rotation.x=.29*sin(.67*w.time)})
 }
 basin8(ctx,k,177,112,15,8,H);
 for(let s of [-1,1]){
  k.box(0x57efff,177,H+.205,112+s*7.91,30,.44,.082,'glass');k.box(navy,177,H+.437,112+s*7.91,30,.059,.11,'metal')
 }
 const fin=animal(ctx,ctx.parent,'shark');fin.scale.setScalar(1.14);
 ctx.ticks.push(w=>{let a=w.time*.32;fin.position.set(177+10*sin(a),H-.32,112+4.67*cos(a));fin.rotation.y=Math.atan2(4.67*sin(a),10*cos(a))});
 sign(k.parent,'SHARK  LAGOON',177,H+1.42,103.88,4.96,.88,PI);
 k.finish()
}
// A skin of tapered rings, not a flat billboard. Local +X points toward the snout.
function body(parent,stations,color){
 let P=[],I=[],C=[],n=22,base=new T.Color(color),cream=new T.Color(0xf3ead3);
 for(let [j,[x,h,d]] of stations.entries())for(let i=0;i<n;i++){
  let a=i*TAU/n,y=sin(a),c=base.clone().lerp(cream,Math.max(0,-y)*.93);
  P.push(x,y*h,d*cos(a));C.push(c.r,c.g,c.b);let z=n*j+i,b=j*n+(i+1)%n;
  if(j)I.push(z-n,b-n,z,z,b-n,b)
 }
 let g=new T.BufferGeometry();g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();
 return mesh(parent,g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.52}))
}
function fin(parent,verts,color){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));g.setIndex(verts.length===3?[0,1,2]:[0,1,2,0,2,3]);g.computeVertexNormals();
 return mesh(parent,g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.45}))
}
function animal(ctx,parent,kind){
 let root=group(parent),k=new Kit(root,ctx.m),fins=[],col=0x486576,shark=kind==='shark',ray=kind==='manta',phase=ctx.fauna.length;
 if(shark){
  body(root,[[-2.96,.045,.04],[-2.1,.129,.103],[-1.36,.242,.247],[-.32,.428,.37],[.53,.47,.418],[1.28,.386,.416],[1.82,.235,.285],[2.25,.04,.049]],col);
  fin(root,[[.34,.399,0],[-.52,1.108,0],[-.42,.378,0]],col);
  let tail=group(root,-2.264,0,0);
  fin(tail,[[.11,0,0],[-1.02,1.02,0],[-.685,0,0],[-1,-.59,0]],col);
  for(let s of [-1,1]){
   fin(root,[[.615,-.154,.284*s],[-.916,-.423,1.573*s],[-.43,-.112,.25*s]],col);
   k.ball(0x051219,1.42,.079,.376*s,.046);
   for(let j=0;j<5;j++)k.span(0x22394f,[.481+j*.091,.136,s*.391],[.54+j*.091,-.129,.387*s],.014)
  }
  ctx.fauna.push(t=>tail.rotation.y=.393*sin(t*2.54+phase))
 }else if(ray){
  body(root,[[-1.32,.054,.119],[-.7,.181,.696],[.26,.283,.889],[1,.175,.76],[1.23,.018,.42]],0x204963);
  for(let s of [-1,1]){
   let wing=group(root,0,0,s*.46);
   fin(wing,[[1.04,.048,0],[.54,0,s*.81],[-.89,.104,s*2.7],[-1.08,0,0]],0x346382);fins.push(wing);
   k.ball(0x1c3944,1.18,.079,s*.643,.374,'solid',.083,.13);
   k.ball(0x031420,.907,.125,s*.76,.046)
  }
  k.span(0x17263c,[-1.12,0,0],[-3.3,.127,0],.034)
 }else if(kind==='turtle'){
  k.ball(0x627e46,0,0,0,1.03,'solid',.374,.853);k.ball(0xd2b879,0,-.105,0,1.03,'solid',.207,.87);
  k.ball(0x8caa4f,1,.026,0,.419,'solid',.206,.224);
  for(let i=0;i<7;i++){let a=i*TAU/7;k.ball(0x3e6049,.565*cos(a),.271,.461*sin(a),.271,'solid',.084,.211)}
  for(let s of [-1,1]){
   let o=group(root,.39,0,s*.61);fin(o,[[.318,0,0],[-.141,.095,s*.91],[-.772,.07,s*1.063],[-.264,0,0]],0x86a457);
   fins.push(o);k.ball(0x0d262a,1.23,.102,s*.157,.041);k.ball(0x788740,-.637,-.045,s*.675,.3,'solid',.071,.177)
  }
 }else{
  let jelly=group(root);
  mesh(jelly,ctx.m.geo.dome,new T.MeshBasicMaterial({color:phase%2?0xc786ff:0x46deff,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false})).scale.set(.73,.61,.73);
  for(let j=0;j<8;j++){
   let a=j*TAU/8;let p=Array.from({length:8},(_,l)=>[.33*cos(a)+.103*sin(l+a),-.17*l-.026*l*cos(a),.31*sin(a)+.074*cos(l+a)]);
   pipe(jelly,p,.016,new T.MeshBasicMaterial({color:phase%2?0xd7a7ff:0x63c9ff,transparent:true,opacity:.78}),false,12,4)
  }
  ctx.fauna.push(t=>{jelly.scale.y=.91+.23*sin(2.18*t+phase);jelly.rotation.z=.21*sin(1.94*t+phase)})
 }
 if(fins.length)ctx.fauna.push(t=>fins.forEach((f,j)=>f.rotation.x=(j?1:-1)*(.23+.46*sin(t*1.74+phase))));
 k.finish();return root
}
function tunnel(ctx,k,a,b,n,east){
 const o=group(k.parent,a,0,b);if(east)o.rotation.y=PI/2;
 let p=new Kit(o,ctx.m);
 p.box(0x86b7c5,0,-.303,0,10.23,.6,n,'stone');p.box(navy,0,-.016,0,6.52,.112,n,'metal');
 for(let s of [-1,1]){
  p.box(0x71eeff,4.18*s,.136,0,.108,.066,n,'warm');p.box(aqua,4.85*s,.635,0,.066,1.31,n,'glass');
  p.box(gold,4.8*s,1.09,0,.072,.085,n,'metal')
 }
 for(let x=-n/2;x<=n/2;x+=7.45)arch(p,0,1.06,x,4.83,.145,0x284756,'metal',20);
 const g=new T.CylinderGeometry(4.86,4.86,n,48,1,true,0,PI).rotateX(-PI/2).rotateZ(PI/2);
 const shell=mesh(o,g,ctx.m.glass,0,1.06,0);shell.renderOrder=3;
 p.finish()
}
function reef(ctx,k,x,z,r,rng){
 let y=-5;
 for(let j=0;j<11;j++){
  let a=x+(rng()-.5)*r,b=z+(rng()-.5)*r,h=1+rng()*6;
  k.add('leaf','stone',rng()>.6?0x3c8691:0x456f7a,a,y,b,1.9+rng()*2,h,2.2,rng()*4);
  for(let i=0;i<4;i++){
   let q=a+1.86*cos(i*1.571),u=b+1.86*sin(i*1.571),color=[0xff945e,0xf686cf,0x83c490,0xff7b62,0x72b9e7][Math.floor(5*rng())];
   for(let d of [-1,0,1])k.span(color,[q,y+h-.94,u],[q+.471*d,y+h+.17+rng(),u+.36*cos(d)],.088);
   k.ball(color,q,y+h-.491,u,.538,'solid',.143,.52)
  }
 }
}
function shoal(ctx,parent){
 let rng=seed(9821),o=new T.Object3D(),n=491;
 const g=new T.BufferGeometry(),P=[],I=[];
 for(let [j,[d,r]] of [[-1.35,1.12],[-.82,.15],[-.37,.76],[.02,1],[.61,.77],[1,.12]].entries()){
  for(let i=0;i<9;i++){
   let angle=TAU*i/9;P.push((j===0?.09:1)*r*cos(angle),r*sin(angle),d);
   let a=j*9+i,b=j*9+(i+1)%9;
   if(j)I.push(a-9,b-9,a,a,b-9,b)
  }
 }
 P.push(0,.8,.37,0,1.52,-.48,0,.74,-.52,0,-.6,.28,0,-1.38,-.39,0,-.75,-.36);
 I.push(54,55,56,57,58,59);
 g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();
 const fish=new T.InstancedMesh(g,ctx.m.solid,n);fish.frustumCulled=false;
 let rows=[];
 for(let i=0;i<n;i++){
  let side=i%2?1:-1;rows.push([rng()*TAU,side*(8+22*rng()),3+rng()*11,rng()*1.51+.4]);fish.setColorAt(i,new T.Color([0xdbdfce,0xffa62e,0x63cce7,0x388faf,0xf07435][i%5]))
 }
 parent.add(fish);ctx.fauna.push((t,x,z)=>{
  rows.forEach(([a,d,h,s],i)=>{
   let u=t*.21+a,p=24*sin(u),b=d+2.53*cos(t*.58+a);
   let dx=i%3?b:p,dz=i%3?p:b,nearGallery=hypot(x+dx,z+dz)<26||hypot(x+dx,z-152+dz)<24||hypot(x+dx,z+155+dz)<26||[112,244].some(x0=>hypot(abs(x+dx)-x0,z+dz)<24);
   o.position.set(x+dx,(nearGallery?15.4+h*.373:h)+sin(u*2),z+dz);
   o.rotation.y=(i%3?0:PI/2)+.22*sin(t*5+a)+(cos(u)<0?PI:0);o.scale.set(.082*s,.153*s,.356*s);
   o.updateMatrix();fish.setMatrixAt(i,o.matrix)
  });fish.instanceMatrix.needsUpdate=true
 })
}
function gallery(ctx,under){
 const k=new Kit(under,ctx.m),rng=seed(90233),map=[];
 k.box(0x184654,0,-7.1,0,806,.46,584,'stone');
 const ocean=mesh(under,new T.PlaneGeometry(810,598).rotateX(PI/2),new T.ShaderMaterial({uniforms:ctx.U,side:T.DoubleSide,vertexShader:`varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`varying vec3 P;uniform float t,depth8;void main(){
 vec2 p=P.xz*.179;
 float q=sin(p.x+sin(p.y+t*.51)*1.4+t*.27)+cos(2.1*p.y+sin(p.x*.61-t*.55));
 float f=pow(1.-.5*abs(q),6.);
 vec3 c=mix(vec3(.026,.31,.44),vec3(.378,.89,.96),f);
 gl_FragColor=vec4(c*(1.41-.36*depth8),1.);
 #include <colorspace_fragment>
 }`}),0,23,0);
 for(let s of [-1,1]){
  tunnel(ctx,k,0,76*s,106,false);tunnel(ctx,k,58*s,0,71,true);tunnel(ctx,k,177*s,0,94,true)
 }
 for(let [x,z,r]of [[0,0,26],[0,-155,26],[0,152,24],[-112,0,20],[112,0,20],[244,0,25],[-244,0,23]]){
  k.rod(0xb8d6d8,x,-.35,z,r,.71,'stone');k.rod(0x25576b,x,-.029,z,r*.73,.147,'metal');
  for(let t of [.31,.66,.953])k.hoop(aquaGold,x,.08,z,r*t,'warm');
  const dome=mesh(under,ctx.m.geo.dome,ctx.m.glass,x,5.4,z);dome.scale.set(r,9.36,r);
  for(let j=0;j<56;j++){
   let u=TAU*j/56,dx=r*sin(u),dz=r*cos(u);
   if(abs(dx)<5.62&&x===0||abs(dz)<5.62&&z===0)continue;
   k.box(0x9beeff,x+dx,2.68,z+dz,r*.113,5.37,.053,'glass',u);
   if(j%4===0)k.rod(navy,x+dx,2.71,z+dz,.094,5.52,'metal')
  }
  for(let v of [1,5.4])k.hoop(0x486777,x,v,z,r,'metal');
  for(let j of [0,1,2,3,4,5,6]){
   let a=j*TAU/7+.27,p=animal(ctx,under,x===-112?'jelly':x===112?'manta':z<0?'turtle':['turtle','manta','shark'][j%3]);
   let scale=.68+rng()*.91;p.scale.setScalar(scale);
   ctx.fauna.push((t,a0,b0,l)=>{
    p.visible=hypot(a0-x,b0-z)<80;
    let u=a+t*(.055+.042*scale),rr=j<3?10:r+5;
    p.position.set(x+rr*sin(u),(j<3?16.5:4.95)+1.84*sin(3*u+j),z+rr*cos(u));p.rotation.y=u;p.rotation.z=.095*sin(u*4)
   })
  }
  if(abs(x)===244){
   for(let i=0;i<24;i++){
    const a=i*TAU/24,dx=sin(a),dz=cos(a);
    for(let j=0;j<12;j++){
     const p=j*PI/24,q=p+PI/24;
     k.span(0x876245,[x+dx*r*cos(p),5.47+9.37*sin(p),z+dz*r*cos(p)],[x+dx*r*cos(q),5.47+9.37*sin(q),z+dz*r*cos(q)],.091,'metal')
    }
    if(abs(dz)<.272)continue;
    for(let h of [-1,1]){
     const count=h<0?6:3,px=x+dx*(r+7.6+h*2),pz=dz*(r+7.6+h*2);
     for(let j=0;j<count;j++){
      const b=TAU*j/count,d=4*sin(b),f=4*cos(b);
      k.add('rock','stone',0x124960,px+d,-1.84,pz+f,3.62,2.9+1.16*sin(j),2.94,b);
      for(let u of [-1,1]){
       let col=[0x43a9c1,0xd67993,0xf38942,0x8e91f2,0xf3bfa4][(i+j)%5];
       k.span(col,[px+d,.21,pz+f],[px+d+u*.603,2.19+.55*sin(i*j),pz+f+u*.16],.091);
       k.add('leaf','solid',col,px+d+u*.54,2.07+.55*sin(i*j),pz+f,.733,.162,.675,b)
      }
     }
    }
   }
   for(let h of [5.3,5.49,5.96])k.hoop(gold,x,h,z,r*.99,h===5.49?'warm':'metal');
  }
  if(x===244){
   for(let j=0;j<24;j++){
    let t=j*TAU/24,a=x+6*cos(t),b=6*sin(t);
    k.rod(gold,a,9.02,b,.031,10.15,'metal');k.rod(0xffdb89,a,3.86,b,.093,1.23,'warm');
    k.ball(gold,a,3.24,b,.089,'metal')
   }
   for(let i=0;i<12;i++){let u=TAU*i/12;table(k,x+12*cos(u),.054,12*sin(u));chair(k,x+12*cos(u),.054,12*sin(u)+1.16)}
   table(k,x,.108,.017,.85);chair(k,x,.024,1.28);
   for(let i=0;i<6;i++){k.hoop(gold,x,7+i*.36,z,6+i*1.35,'warm')}
  }
  if(x===-244){
   // Continuous curved lounge with a daybed looking straight up through the ceiling.
   for(let i=1;i<=21;i++){
    let u=i*PI/22;
    k.box(ivory,x+6.7*cos(u),.433,6.7*sin(u),1.66,.754,1.071,'solid',-u);
    k.box(0xe2c8a6,x+7.39*cos(u),.93,7.39*sin(u),.541,.691,1.146,'solid',-u);
    if(i%2===0)k.box(i%4===0?0x35869e:0xd97752,x+6.85*cos(u),1.008,6.85*sin(u),.46,.593,.603,'solid',-u,0,.23)
   }
   for(let i=0;i<=4;i++){
    const z=-5-i*3.52;arch(k,x,1.84,z,6.61,.167,0x9d7047,'metal',33);
    arch(k,x,1.84,z,6.32,.058,gold,'warm',36);
    for(let s of [-1,1]){
     k.rod(0x907756,x+6.61*s,.96,z,.193,1.95,'metal');
     k.rod(ivory,x+5.82*s,.402,z,.473,.766);
     for(let j=-1;j<=1;j++)k.add('leaf','solid',j?0x348770:0x226946,x+5.82*s,.861,z+j*.213,.255,.636,.221,0,j*.514)
    }
   }
   k.box(ivory,x,.256,1.485,2.12,.428,2.31);k.box(0x61a8bd,x,.551,2.42,2.05,.35,.66);
   k.rod(wood,x,.262,-1.54,.94,.47,'wood')
  }
  if(x===0&&z===0){
   sign(under,'OCEAN  LIFT',0,3.4,0,4.67,.861);for(let j=0;j<3;j++)k.hoop(aqua,0,.087,0,3+j*.21,'warm')
  }
  if(z===152)for(let j=0;j<10;j++)k.box(aqua,0,6.6,140+j*2.38,11,.175,.46,'warm')
 }
 for(let i=0;i<29;i++){
  const jelly=i%4===1,x=jelly?-112:0,z=jelly?0:i%2?78:-78;
  const o=animal(ctx,under,jelly?'jelly':['shark','manta','turtle'][i%3]);o.scale.setScalar(.86+rng()*1.028);
  ctx.fauna.push((t,a,b,l)=>{
   o.visible=hypot(a-x,b-z)<85;
   const u=t*(.17+.029*(i%4))+i*2.417;o.position.set(x+(jelly?21:16)*sin(u),jelly?4+3.11*cos(3*u):8+1.36*sin(u*2),z+(jelly?10:42)*cos(u));o.rotation.y=Math.atan2(2*sin(u),cos(u))
  })
 }
 for(let i=-8;i<=8;i++)for(let s of [-1,1]){
  let d=(Math.abs(i)%4===0?37:23)*s;
  reef(ctx,k,i*31,d,13,rng);if(abs(i)<6)reef(ctx,k,d,i*28,13,rng)
 }
 // Different populations and galleries on the three decks.
 let floors=[];
 for(let l=1;l<=3;l++){
  const part=group(under),b=new Kit(part,ctx.m);floors.push(part);
  for(let j=0;j<24;j++){
   let t=TAU*j/24,x=17.7*sin(t),z=17.7*cos(t);
   if(l===1){if(j%3!==0)continue;column(b,x,0,z,.416,8.2,ivory);b.ball(aqua,x,8.2,z,.77,'warm')}
   if(l===2){
    let turtle=animal(ctx,part,'turtle');ctx.fauna.push(time=>{let u=t+time*.12;turtle.position.set(23*sin(u),7.56+1.38*sin(t*4+time*.7),23*cos(u));turtle.rotation.y=u})
   }
   if(l===3){
    const jelly=animal(ctx,part,'jelly');ctx.fauna.push(time=>{jelly.position.set(x,8+3.48*sin(t*4+time*.58),z)})
   }
  }
  b.finish()
 }
 ctx.fauna.push((t,x,z,l)=>floors.forEach((o,i)=>o.visible=i===l-1));
 shoal(ctx,under);k.finish();
 const shafts=group(under);for(let i=0;i<19;i++){
  let m=new T.MeshBasicMaterial({color:0x75ecff,transparent:true,opacity:.029,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false});
  let o=mesh(shafts,new T.CylinderGeometry(.71,3.1,32,8,1,true),m,56*rng()-28,9,56*rng()-28);o.rotation.z=-.31
 }
 ctx.fauna.push((t,x,z,l)=>{shafts.position.set(x,0,z);shafts.rotation.y=.37*sin(t*.16)})
}
export function aquarium(ctx,container){
 exterior(ctx);
 const under=group(container,300,0,600);under.rotation.y=-PI/2;under.visible=false;
 let built=false;
 return (w,a,b)=>{
  under.visible=!!(w.deep&&w.panorama&&!w.map);
  if(under.visible){
   if(!built){gallery(ctx,under);built=true}
   under.position.y=height(w.deep);
   for(let f of ctx.fauna)f(w.time,a,b,w.deep)
  }else if(!w.deep){for(let f of ctx.fauna.slice(0,1))f(w.time,a,b,0)}
 }
}
