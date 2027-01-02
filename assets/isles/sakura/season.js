import {T,v,mesh,group,Kit,seed} from '../craft.js';
import {H,S,TAU,river,indoors,local,toWorld} from './plan.js';
import {ground,changed} from '../land.js';
import {beam,white,red,brass} from './house.js';
const {PI,sin,cos,hypot,abs,min,max,sqrt}=Math;
function sprites(parent,ctx,source,fragment,data,extra={},additive=false){
 const g=new T.InstancedBufferGeometry(),flat=new T.PlaneGeometry();
 g.index=flat.index;g.setAttribute('position',flat.attributes.position);g.setAttribute('uv',flat.attributes.uv);
 g.setAttribute('birth',new T.InstancedBufferAttribute(new Float32Array(data),4));
 g.instanceCount=data.length/4;
 const m=new T.ShaderMaterial({
  uniforms:{...ctx.U,...extra},side:T.DoubleSide,depthWrite:false,transparent:true,
  blending:additive?T.AdditiveBlending:T.NormalBlending,
  vertexShader:'attribute vec4 birth; uniform float t,day,season;varying vec4 rgba;varying vec2 q;\n'+source,
  fragmentShader:'varying vec4 rgba; varying vec2 q;void main(){'+fragment+'}'});
 let o=mesh(parent,g,m);o.frustumCulled=false;o.renderOrder=9;return o
}
function flowers(ctx){
 // Use real tree crowns as emitters, including the isolated trees on the mountain.
 const data=[],r=seed(377),maples=[],mat=new T.Matrix4();
 ctx.parent.updateMatrixWorld(true);
 const inv=ctx.parent.matrixWorld.clone().invert();
 ctx.parent.traverse(o=>{
  if(!o.isInstancedMesh||o.material!==ctx.m.sakura&&o.material!==ctx.m.maple)return;
  let xf=inv.clone().multiply(o.matrixWorld),dst=o.material===ctx.m.maple?maples:data;
  for(let i=0;i<o.count;i+=2){
   o.getMatrixAt(i,mat);let p=v().setFromMatrixPosition(mat).applyMatrix4(xf);
   if(indoors(p.x,p.z))continue;
   dst.push(p.x,p.y,p.z,r())
  }
 });
 // Spring blossoms remain in bloom through summer, fall and winter.
 for(let [points,fall]of [[data,0],[maples,1]]){
  let o=sprites(ctx.zone(0,0,267).parent,ctx,`
  uniform float mapleMode;
  void main(){
   float f=birth.w*421.,phase=fract(t*(.098+.081*birth.w)+f),a=t*2.7+f;
   vec3 p=birth.xyz+vec3(1.78*phase+sin(f+t*1.64)*.71,-phase*8.8,.49*cos(a*.54)+.31*sin(f+t));
   vec4 mv=modelViewMatrix*vec4(p,1.);
   q=uv*2.-1.;
   float w=.051+.081*birth.w;
   vec2 u=position.xy*w*vec2(.80,.62+.53*cos(a));
   mv.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*u;
   vec3 tint=mix(vec3(1.,.52,.68),vec3(1.,.947,.94),birth.w);
   if(mapleMode>.5)tint=mix(vec3(.94,.18,.034),vec3(1.,.71,.04),birth.w);
   float fade=(1.-smoothstep(32.,66.,-mv.z))*smoothstep(.29,1.13,-mv.z);
   rgba=vec4(tint*(.69+.31*day),fade*smoothstep(0.,.12,phase));
   gl_Position=projectionMatrix*mv;
  }`,`float d=length(q*vec2(1.,.77))+max(0.,.29-abs(q.x))*.9*step(.3,q.y);
  gl_FragColor=vec4(rgba.rgb,rgba.a*(1.-smoothstep(.77,.99,d)));`,points,{mapleMode:{value:fall}});
  if(fall)ctx.ticks.push(w=>o.visible=w.season===3)
 }
 const riverBed=[];
 for(let j=0;j<2300;j++){
  let b=-34+r()*157;
  riverBed.push(river(b)+(r()-.5)*11.12,S+.078,b,r())
 }
 sprites(ctx.zone(0,50,156).parent,ctx,`void main(){
  vec3 p=birth.xyz;
  p.z+=.67*sin(.27*t+birth.w*94.);p.x+=.143*cos(t+p.z*.42);
  p.y+=.048*sin(p.x*.96+p.z*.72+t*1.56);
  p.xz+=position.xy*vec2(.11,.164)*(.57+birth.w);
  q=uv*2.-1.;rgba=vec4(1.,.59+.36*birth.w,.78,.9);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,'gl_FragColor=vec4(rgba.rgb,rgba.a*(1.-smoothstep(.78,1.,length(q))));',riverBed)
}
export function hanabi(ctx,offset=null){
 // Three launches in each 12-second score followed by a dark interval. Each spark has an independent ballistic tail.
 let k=ctx.zone(50,131,offset?Infinity:292),r=seed(829),fire=[];
 for(let j=0;j<3;j++)for(let i=0;i<168;i++){
   let u=1-2*(i+.5)/168,az=i*2.399963;
   for(let q=0;q<11;q++)fire.push(j,u,az,q)
 }
 const show=sprites(k.parent,ctx,`
 void main(){
   float groupId=birth.x,clock4=t-groupId*2.17,cycle=floor(clock4/12.);
   float elapsed=mod(clock4,12.),tail=birth.w;
   float height=32.+groupId*5.+sin(cycle*6.17+groupId)*6.;
   vec3 p=vec3(34.+groupId*21.+sin(cycle*2.4+groupId*5.)*7.,-14.25,155.+groupId*5.);
   vec3 hue=.55+.45*cos(6.283*(vec3(.08,.41,.66)+.211*groupId+cycle*.37));
   if(groupId==1.)hue=vec3(1.,.61,.13);
   float radius=.22,fade=1.;
   if(elapsed<1.05){
     float age=clamp((elapsed-.019*tail)/1.05,0.,1.);
     p.y+=height*age*(1.38-.38*age);
     fade=birth.z<1.?1.-tail/11.:0.;hue=vec3(1.,.59,.17);
   }else{
     float a=max(0.,elapsed-1.05-.022*tail);
     float c=sqrt(1.-birth.y*birth.y);
     vec3 direction=vec3(c*cos(birth.z),birth.y,c*sin(birth.z));
     float size=14.+3.*groupId;
     size*=.89+.137*sin(birth.z*11.);
     p+=vec3(.91*a,height-2.718*a*a,0.)+direction*size*(1.-exp(-1.7*a));
     hue=mix(hue,vec3(1.,.74,.41),.66*smoothstep(.51,1.92,a));
     fade=(1.-smoothstep(1.12,2.13+sin(birth.z*3.)*.23,a))*(1.-tail/11.);
     radius=(.35+1.08*exp(-a*22.))*(1.-tail*.056);
   }
   q=uv*2.-1.;
   vec4 mv=modelViewMatrix*vec4(p,1.);
   mv.xy+=position.xy*radius*3.32;
   rgba=vec4(hue*1.99,fade*(1.-smoothstep(.16,.48,day)));
   gl_Position=projectionMatrix*mv;
   if(fade<.002)gl_Position=vec4(2.,2.,2.,1.);
 }`,`float a=dot(q,q);
 gl_FragColor=vec4(rgba.rgb+exp(-44.*a),rgba.a*(exp(-14.*a)+.38*exp(-3.8*a)));`,fire,{},true);
 ctx.ticks.push(w=>{show.visible=w.hour>=18.18||w.hour<5.83});
 if(offset){show.position.set(...offset);return show}
 // Small floating lights occupy only the outer edges of the fairway.
 let floats=ctx.zone(0,105,195),f=floats.parent;
 for(let i=0;i<96;i++){
   let z=i<40?50+88*r():145+r()*16,x=i<40?river(z)+(i%2?1:-1)*(3.56+r()*1.15):13+62*r();
   if(abs(z-65)<3||abs(z-116)<4)continue;
   floats.box(beam,x,S+.103,z,.541,.082,.541,'wood');
   floats.box(0xffc465,x,S+.351,z,.384,.405,.384,'warm');
   floats.box(0x923718,x,S+.564,z,.403,.043,.403)
 }
 floats.finish();ctx.ticks.push(w=>{f.position.y=.052*sin(w.time*1.94);if(ctx.U.day.value>.71)f.visible=false})
}
function weather(ctx){
 let dots=[],r=seed(562);
 for(let i=0;i<1700;i++)dots.push(r()-.5,r(),r()-.5,r());
 const fx=sprites(ctx.zone(0,0,245).parent,ctx,`
 uniform vec3 eye;
 void main(){
  float f=birth.w*831.,a=fract(.086*t+birth.y),summer=1.-step(2.5,season);
  vec3 p=vec3(birth.x*41.+sin(.92*t+f),-a*14.+11.,birth.z*41.+cos(1.31*t+f))+eye;
  if(summer>.5)p.y=eye.y+1.13+sin(t+f);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  mv.xy+=position.xy*(.029+.058*birth.w+summer*.19);
  float fade=smoothstep(.18,2.,-mv.z)*(1.-smoothstep(13.,21.,-mv.z));
  q=2.*uv-1.;
  rgba=summer>.5?vec4(1.,1.,.27,fade*max(0.,sin(t*1.7+f))):vec4(.93,.98,1.,fade*(1.-a*.5));
  gl_Position=projectionMatrix*mv;
 }`,'gl_FragColor=vec4(rgba.rgb,rgba.a*exp(-4.6*dot(q,q)));',dots,{eye:{value:v()}});
 const root=ctx.zone(0,0,237).parent,foot=new T.InstancedMesh(new T.CircleGeometry(1,10),new T.MeshBasicMaterial({color:0x6f7d94,transparent:true,opacity:.55,depthWrite:false}),38);
 root.add(foot);foot.frustumCulled=false;foot.count=0;
 let next=0,last=[1000,1000],shoe=new T.Object3D();
 ctx.ticks.push((w,a,b)=>{
  let inside=indoors(a,b)||!changed(w.x,w.z);
  fx.visible=!inside&&(w.season===4||w.season===2&&ctx.U.day.value<.32);
  fx.geometry.instanceCount=w.season===4?1700:173;
  fx.material.uniforms.eye.value.set(a,w.y,b);
  if(w.season!==4){foot.count=0;next=0;return}
  if(inside||w.rest||w.mode!=='walk'||w.jump||hypot(a-last[0],b-last[1])<.42)return;
  let q=w.face-PI*.5,step=next%2?.115:-.115;
  shoe.position.set(a+step*cos(q),w.y+.049,b-step*sin(q));shoe.rotation.set(-PI/2,q,0,'YXZ');shoe.scale.set(.059,.137,1);shoe.updateMatrix();
  foot.setMatrixAt(next,shoe.matrix);foot.count=min(38,foot.count+1);next=(next+1)%38;
  foot.instanceMatrix.needsUpdate=true;last=[a,b]
 });
 const charms=[];
 for(let [a,b]of [[-45.6,5.126],[-50.4,5.126],[-20,32.5],[-28,32.5],[98,-65.57],[106,-65.57]]){
  let unit=group(ctx.parent,a,H+2.81,b),k=new Kit(unit,ctx.m);
  k.rod(beam,0,-.08,0,.008,.176);k.ball(0x89b2c3,0,-.217,0,.092,'solid',.073,.091);
  k.ball(brass,0,-.289,0,.032);k.rod(beam,0,-.38,0,.009,.191);
  k.box(0xc62628,0,-.56,0,.069,.231,.01);
  k.finish();charms.push(unit)
 }
 ctx.ticks.push(w=>{for(let [j,c]of charms.entries()){c.visible=w.season===2;c.rotation.z=.34*sin(w.time*2+j)*cos(w.time*.68)}})
}
export function seasonal(ctx){flowers(ctx);weather(ctx);hanabi(ctx)}
