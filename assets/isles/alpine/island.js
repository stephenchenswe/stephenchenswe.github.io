import {T,mesh,group,v,seed,Kit} from '../craft.js';
import {splashes} from '../sakura/splashes.js';
import {soil} from '../land.js';
import {depthMap} from '../weather.js';
import {spur,here8,local,world,peak,base,height,TAU,cap,slide,flumeAt} from './plan.js';
import {paints,aqua,navy,gold,brass,ivory,coral,wood} from './build.js';
import {mountain} from './summit.js';
import {park} from './park.js';
import {coastal} from './coast.js';
import {aquarium} from './aquarium.js';
const {cos,sin,PI,hypot,abs,max,min}=Math;
function climate(ctx){
 const r=seed(1532),g=new T.BufferGeometry(),A=[];
 for(let i=0;i<2350;i++)A.push(r()*2-1,r()*2-1,r()*2-1);
 g.setAttribute('position',new T.Float32BufferAttribute(A,3));
 let flakes=new T.Points(g,new T.ShaderMaterial({uniforms:ctx.U,transparent:true,depthWrite:false,
 vertexShader:`uniform float t;
 void main(){vec3 p=position*vec3(22.,14.,22.);p.y=mod(p.y-t*(1.21+.74*sin(19.*p.x)),28.)-14.;
 p.x+=1.54*sin(t*.81+p.z*.2)+.43*cos(p.y*1.6);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(36./max(-q.z,1.),1.2,6.);}`,
 fragmentShader:`void main(){gl_FragColor=vec4(.94,.98,1.,.81*(1.-smoothstep(.15,.49,length(gl_PointCoord-.5))));}`}));
 ctx.parent.add(flakes);flakes.frustumCulled=false;
 let fog=group(ctx.parent);
 for(let i=0;i<16;i++){
  let o=mesh(fog,new T.PlaneGeometry(84,19),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:ctx.U,
  vertexShader:`varying vec2 q;void main(){q=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}`,
  fragmentShader:`varying vec2 q;uniform float t,day;void main(){float a=1.-smoothstep(.035,.51,length(q-.5));gl_FragColor=vec4(vec3(.89,.946,1.)*(.42+.58*day),a*.27*(.83+.17*sin(q.x*21.+t)));}`}),0,peak-6-i%5*6,-61-spur+i%5*3);
  o.renderOrder=9;ctx.ticks.push(w=>o.position.x=150*sin(w.time*.041+i*1.12))
 }
 const plumes=new T.InstancedMesh(ctx.m.geo.rock,new T.MeshBasicMaterial({color:0xf4fcff,transparent:true,opacity:.77,depthWrite:false}),144);
 plumes.frustumCulled=false;ctx.parent.add(plumes);let q=new T.Object3D();
 const glint=mesh(ctx.parent,new T.RingGeometry(.96,1,72).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xd5fbff,transparent:true,depthWrite:false}));glint.visible=false;
 let burst=0;
 ctx.ticks.push((w,x,z)=>{
  flakes.visible=here8(w)&&w.y>19&&!w.map&&!w.penthouse&&!(abs(x)<23&&z< -82)&&w.ride!=='up'&&w.ride!=='down';
  flakes.position.set(x,w.y,z);fog.visible=!w.map&&w.y>17;
  let t=w.time-(w.impact??-20),sk=w.ride==='ski',water=['slide','drift'].includes(w.ride)||w.pool8;
  plumes.visible=sk&&w.air<.24||!!water||t<1.2;glint.visible=t>=0&&t<1.2;
  if(glint.visible){
   if(burst!==w.impact){glint.position.set(x,w.surface+.034,z);burst=w.impact}
   glint.scale.setScalar(.25+t*3.73);glint.material.opacity=.88*(1-t/1.2)
  }
  if(!plumes.visible)return;
  let n=sk||glint.visible?144:46;
  plumes.count=n;plumes.position.set(x,w.y,z);plumes.rotation.y=w.face+PI/2;
  for(let i=0;i<n;i++){
   let a=(w.time*(sk?1.65:2.75)+i*.618)%1,b=sk?.114+abs(w.lean)*.84:.21;
   if(glint.visible){
    let age=Math.max(0,t-(i%15)*.021);q.position.set(cos(i*2.399)*age*2.77,.33+age*(5.61+.69*sin(i)-6.12*age),sin(i*2.399)*age*2.77)
   }else q.position.set((i%2?1:-1)*(.29+a*(b+sin(i)*.208)),(sk?.014:.184)+a*(1-a)*b*(3.41+sin(i*1.5)),a*(sk?3.08:1.21));
   let r=(sk?.064:.024)*(1-a)*(.7+sin(i*4)*.396)*(glint.visible?3.14:1);
   q.scale.set(r,r*1.53,r);q.updateMatrix();plumes.setMatrixAt(i,q.matrix)
  }plumes.instanceMatrix.needsUpdate=true
 })
}
function props(ctx,container){
 const ring=group(ctx.parent),seat=new Kit(ring,ctx.m);
 ring.name='Lagoon tube';
 seat.add('tube','solid',0x1598d5,0,0,0,1,1,1,0,PI/2);
 for(let i=0;i<8;i++){
  let t=i*TAU/8;seat.ball(i%2?ivory:gold,.602*cos(t),.14,.602*sin(t),.085,'solid',.048,.078)
 }
 seat.finish();
 let boards=[],poles=[],meal=group(container,300,0,600),m=new Kit(meal,ctx.m);
 m.span(gold,[0,0,0],[0,.105,.12],.012);m.ball(ivory,0,.099,.14,.039,'metal',.018,.033);m.ball(coral,0,.112,.138,.029);m.finish();
 for(let s of [-1,1]){
  let o=group(ctx.parent),p=group(ctx.parent),k=new Kit(o,ctx.m),j=new Kit(p,ctx.m);
  k.box(0x174b68,0,0,0,.119,.044,1.79,'metal');k.box(0x3cc2d8,0,.029,0,.098,.018,1.82);
  for(let d of [-1,1]){
   k.box(gold,0,.059,d*.952,.119,.053,.22,'metal',0,-d*.316);
   k.box(navy,0,.061,d*.131,.139,.078,.117)
  }
  j.rod(navy,0,-.573,0,.017,1.31,'metal');j.rod(coral,0,-.046,0,.033,.22);
  j.rod(0x3e7399,0,-1.145,0,.087,.026);
  k.finish();j.finish();boards.push(o);poles.push(p)
 }
 function point(target,actor,joint){
  const p=joint.clone().applyQuaternion(actor.quaternion).add(actor.position);target.position.set(p.z-600,p.y,300-p.x)
 }
 return (w,actor,J)=>{
  const [a,b]=local(w.x,w.z),ski=w.ride==='ski',fit=ski||w.gear&&b< -65-spur&&abs(a+25)<6;
  ring.visible=(w.ride==='drift'||w.ride==='slide')&&w.ring8>.01;ring.scale.setScalar(w.ring8||.01);
  if(ring.visible){ring.position.set(a,w.y+.044,b);ring.rotation.set(0,w.face+PI/2,w.bank,'YXZ')}
  meal.visible=(w.ride==='eat'||w.ride==='dine')&&w.seated>.996&&!w.map;
  meal.parent.rotation.y=-PI/2;
  if(meal.visible){point(meal,actor,J[-1].wrist);meal.rotation.y=w.face+PI/2}
  for(let i=0;i<2;i++){
   let s=i?-1:1,o=boards[i],p=poles[i];o.visible=p.visible=!!fit;
   if(!fit)continue;
   const yaw=w.face+PI/2+(w.spin||0);
   if(ski&&J.strideLegs){
    point(o,actor,J.strideLegs[i][2]);o.position.y-=.064;if(w.air<=.12)o.position.y=Math.max(o.position.y,soil(...world(o.position.x,o.position.z))+.06);o.rotation.set(w.air>.12?w.tilt:w.grade||0,yaw-.37*s*sin(PI*w.trick.f),w.bank,'YXZ')
   }else{
    let dx=.146*s*cos(yaw),dz=-.146*s*sin(yaw);
    o.position.set(a+dx,soil(...world(a+dx,b+dz))+.083+(ski?w.air:0),b+dz);
    o.rotation.set(ski?(w.grade||0):0,yaw,w.lean*.36,'YXZ')
   }
   if(J[s]?.wrist)point(p,actor,J[s].wrist);else p.position.set(a+.35*s,w.y+.96,b);
   p.rotation.set(ski?1.06:.456,yaw,w.bank+s*.23,'YXZ')
  }
 }
}
export function buildNorth(root,container,m,U){
 let parent=group(root,300,0,600);parent.name="Snow Mountains · Ocean Adventure";parent.rotation.y=-PI/2;
 const depth=depthMap(1536,54,.15,430),us={...U,depth8:{value:0},sCast:{value:0},sDepth:{value:null},sVP:{value:new T.Matrix4()}};
 const paint=paints(m,us),zones=[],ctx={parent,m:paint,U:us,ticks:[],fauna:[],
  zone(a,b,d,root=parent){let o=group(root);zones.push([o,a,b,d]);return new Kit(o,paint)}};
 mountain(ctx);park(ctx);coastal(ctx);climate(ctx);
 const hotDrops=splashes(parent,local,peak),water=aquarium(ctx,container),accessories=props(ctx,group(container,300,0,600));
 let beams=[],colors=[0x38cafa,0xf5bcff,0xffcd79];
 for(let i=0;i<3;i++){
  const lamp=new T.SpotLight(colors[i],124,41,.458,.79,1.55);parent.add(lamp,lamp.target);beams.push(lamp)
 }
 let otherVP=new T.Matrix4(),borrowed=false,last=v(990,0,0),sun=v(),tick=-1;
 return {
  update(w){
   if(borrowed){U.sVP.value.copy(otherVP);borrowed=false}
   const [a,b]=local(w.x,w.z);us.depth8.value=w.map?0:w.deep||0;water(w,a,b);
   const active=here8(w)&&!w.deep&&!w.map;
   for(let [o,x,z,r] of zones)o.visible=r===Infinity||active&&hypot(a-x,b-z)<r;
   for(let [i,L]of beams.entries()){
    L.visible=active&&U.day.value<.32&&w.y<38;
    if(!L.visible)continue;let x=a< -212?-252:a< -31?-149:190,z=x===190?85:x===-149?104:78;
    L.position.set(x+12*(i-1),11,z+7);L.target.position.set(x+19*sin(.71*w.time+i),-7,z+13*cos(.86*w.time+i))
   }
   if(!active)us.sCast.value=0;
   if(w.deep&&!w.map||!w.panorama)return;
   for(let fn of ctx.ticks)fn(w,a,b)
  },
  place(w,obj,J){
   accessories(w,obj,J);
   hotDrops({x:w.x,z:w.z,y:w.y,wardrobeGlimmer:w.wardrobeGlimmer,map:w.map,bathMotion:w.ride==='spa'?w.bathMotion:null,rest:w.ride==='spa'?'bath':null,time:w.time,started:w.started,bathStyle:w.bathStyle},obj,{joints:J})
  },
  shade(w,renderer,scene){
   if(!here8(w)||w.deep||w.map||!w.panorama){us.sCast.value=0;return}
   let p=v(w.x,w.y,w.z);
   if(p.distanceTo(last)>6||sun.distanceTo(U.sun.value)>.00008||w.time-tick>.033){
    let dest=renderer.getRenderTarget(),hide=[],depthOnly=[];
    parent.traverseVisible(o=>{
     if(o.material?.transparent||o.isPoints)hide.push(o);
     else if(o.isMesh){depthOnly.push([o,o.material]);o.material=shadowMat}
    });
    hide.forEach(o=>o.visible=false);
    let was=scene.overrideMaterial;
    scene.overrideMaterial=shadowMat;depth.aim(p,U.sun.value,212,us.sVP);
    us.sDepth.value=null;us.sCast.value=0;
    try{renderer.setRenderTarget(depth.tex);renderer.render(parent,depth.cam)}
    finally{renderer.setRenderTarget(dest);scene.overrideMaterial=was;hide.forEach(o=>o.visible=true);for(let [o,m]of depthOnly)o.material=m}
    sun.copy(U.sun.value);last.copy(p);tick=w.time;
   }
   us.sDepth.value=depth.tex.depthTexture;us.sCast.value=1;
   otherVP.copy(U.sVP.value);borrowed=true;U.sDepth.value=us.sDepth.value;U.sCast.value=1;U.sVP.value.copy(us.sVP.value)
  },
  dispose(){depth.tex.dispose()}
 }
}
const shadowMat=new T.MeshDepthMaterial({side:T.DoubleSide});
