import {T,mesh,v,group,seed,Kit} from '../craft.js';
import {ground,soil,changed} from '../land.js';
import {H,deck,S,TAU,toWorld,river,bridges} from './plan.js';
import {roof,lantern,toro,pine,beam,red,black,brass,white} from './house.js';
const {PI,cos,sin,hypot,abs,max,min}=Math;
export const land=(a,b)=>soil(...toWorld(a,b));
export function tree(k,x,y,z,s=1,kind='sakura',detail=1){
 const rng=seed((x*19387+z*9831+97)|0),trunk=kind==='sakura'?0x50332b:0x504132;
 let bend=(rng()-.5)*s,p=[x,y-.24,z],q=[x+.41*bend,y+1.48*s,z+.14*s];
 k.span(trunk,p,q,.235*s,'wood');
 k.span(trunk,q,[x+bend,y+2.9*s,z],.16*s,'wood');
 if(detail)for(let j=0;j<5;j++){
  let a=j*1.26;k.span(trunk,[x,y+.27*s,z],[x+cos(a)*s*.49,y-.07,z+sin(a)*s*.49],.103*s,'wood')
 }
 let hue=.12+.85*rng(),tint=new T.Color(.56,hue,.33);
 for(let j=0;j<(detail?9:6);j++){
  let t=j*2.4+rng()*.8,r=s*(.5+1.39*sqrt(j/9)),d=s*(5.24-j*.215+.5*rng());
  let a=[x+bend*.78+r*cos(t),y+d,z+r*sin(t)],mid=[.6*a[0]+.4*x,a[1]-.96*s,.6*a[2]+.4*z];
  k.span(trunk,q,mid,.087*s,'wood');k.span(trunk,mid,a,.055*s,'wood');
  for(let i=0;i<(detail?5:2);i++){
   let b=t+i*2.31,c=.84*s*rng(),u=a[0]+c*cos(b),w=a[2]+c*sin(b),h=a[1]+(rng()-.5)*s;
   k.add('silhouette',kind,kind==='spray'?0x558546:tint,u,h,w,(detail?2.61:3.5)*s,(detail?1.98:2.68)*s,1,b,rng()*1.88-.81,rng()*.65-.31);
   if(detail&&i===2)k.span(trunk,a,[u,h+.5*s,w],.027*s,'wood')
  }
 }
}
function sqrt(x){return Math.sqrt(x)}
export function shrubs(k,x,y,z,s=1){
 for(let i=0;i<6;i++){
  let a=i*2.4,w=x+.43*s*cos(a),q=z+.43*s*sin(a);
  k.add('rubble','solid',[0x486f30,0x769137,0x6a8f42][i%3],w,y+.24*s,q,.55*s,.46*s,.51*s,a);
  for(let j=0;j<2;j++)k.add('silhouette','spray',i%2?0x8eae5b:0x76943c,w,y+.525*s,q,1.31*s,1.03*s,1,a+j*1.57,-.61)
 }
}
export function basin(ctx,p,x,y,z,w,d,hot=false){
 const geo=hot?new T.PlaneGeometry(2*w,2*d,28,22):new T.CircleGeometry(1,72).scale(w,d,1);
 geo.rotateX(-PI/2);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 uniforms:{...ctx.U,hot:{value:hot?1:0}},vertexShader:`
 varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`
 uniform float t,hot,day;varying vec3 P;uniform vec3 sun,skyline;
 void main(){
 vec2 p=P.xz;
 float wave=sin(5.*p.x+cos(p.y*4.+t)*.67+t*.88)+sin(p.x*2.58+p.y*6.6-t*1.3)*.41+sin(p.y*16.3-t*2.+p.x)*.14;
 vec3 v=normalize(cameraPosition-P),n=normalize(vec3(.041*wave,1.,.05*cos(wave+p.y*3.1+t)));
 float glint=pow(max(dot(reflect(-v,n),sun),0.),160.);
 float f=pow(1.-max(n.y*v.y,0.),3.);
 vec3 c=mix(vec3(.035,.254,.226),vec3(.204,.475,.392),hot)*(.68+.18*wave)*(.42+.58*day);
 c=mix(c,skyline,.54*f)+vec3(1.,.77,.36)*glint*1.61;
 c+=hot*(.067+.04*wave)*vec3(1.,.62,.19);
 c+=.045*vec3(.63,.98,.89)*pow(abs(sin(3.*wave)),8.);
 gl_FragColor=vec4(c,.46+.31*f+.13*hot);
 #include <colorspace_fragment>
 }`});
 let water=mesh(p,geo,mat,x,y,z);water.renderOrder=3;return water
}
export function cascade(ctx,p,x,y,z,w,h){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:ctx.U,
 vertexShader:`varying vec2 q;void main(){q=uv;vec3 p=position;p.z+=.27*(1.-uv.y*uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float t,day;varying vec2 q;void main(){
 float u=q.x+.004*cos(q.y*14.+t*3.);
 float k=cos(347.*u+sin(26.*u))*.24+.59+.19*sin(33.*u+sin(27.*q.y+10.*t))+.2*sin(78.*q.y+t*24.+u*100.);
 gl_FragColor=vec4(vec3(.8,.935,.98)*(.5+day*.55),k*smoothstep(0.,.08,min(u,1.-u)));}`});
 mesh(p,new T.PlaneGeometry(w,h,24,12),mat,x,y+.5*h,z).renderOrder=4
}
function pond(ctx,x,z,rx,rz,small=false){
 const k=ctx.zone(x,z,78),p=k.parent,r=seed(471),h=H-.016;
 basin(ctx,p,x,h,z,rx,rz);
 const n=small?33:75;
 for(let i=0;i<n;i++){
  let t=TAU*i/n,u=x+(rx-.18+.25*r())*cos(t),v=z+(rz-.15+.26*r())*sin(t),s=.39+.5*r();
  k.add('rubble','stone',i%2?0x7d8279:0x858477,u,h+.014,v,s,s*(.34+r()*.4),s,t);
  if(i%3===0)k.add('rubble','solid',0x65743a,u,h+.21,v,s*.71,s*.32,s*.78,t);
  if(i%5===0&&sin(t)<.65)shrubs(k,u+cos(t)*.69,h,v+sin(t)*.69,s);
  if(i%4===1)for(let j=0;j<3;j++)k.rod(0x82a539,u-.68*cos(t)+r()*.37,h+.013+j*.003,v-.58*sin(t)+.18*r(),.14*r()+.08,.011)
 }
 let F=small?1:1.85;
 for(let s of [-1,1])for(let j=0;j<6;j++){
  let a=x+s*(.86+r())*F;
  k.add('rubble','stone',0x777c68,a,h+.26*F,z-rz+.46*r(),F*.65,F*(.53+.45*r()),F*.83,j)
 }
 k.add('rubble','stone',0x878464,x,h+.65*F,z-rz-.44,F*1.6,.52*F,F*.68);cascade(ctx,p,x,h,z-rz+.61*F,1.28*F,1.03*F);
 const fish=[];
 for(let j=0;j<(small?7:17);j++){
  let o=group(p),q=new Kit(o,ctx.m),c=j%3===1?0xf0ac2f:0xf76b16;
  q.ball(j%3?0xfffae9:c,0,0,0,.078,'solid',.078,.266);q.ball(c,0,.027,.093,.079,'solid',.072,.134);
  q.ball(j%2?c:black,0,.044,-.095,.045,'solid',.038,.061);
  q.add('cone','solid',c,0,0,-.273,.081,.17,.026,0,PI/2);q.finish();fish.push(o)
 }
 ctx.ticks.push((w,a,b)=>{if(hypot(a-x,b-z)>53)return;
  fish.forEach((o,j)=>{
   let t=w.time*(.26+.023*(j%4))+j*2.37,f=.35+.33*sin(j*.78);
   o.position.set(x+rx*f*cos(t),h-.138+.026*cos(t*2),z+rz*(.49+.22*cos(j))*sin(t));
   o.rotation.y=Math.atan2(-rx*f*sin(t),rz*(.49+.22*cos(j))*cos(t))+.15*sin(w.time*5+j)
  })
 });
 k.finish()
}
export function gardens(ctx){
 pond(ctx,-48,-2,4.64,3.91,true);
 let k=ctx.zone(-48,-1,93);
 for(let [x,z,s,kind] of [[-53.8,-3,1.39,'maple'],[-43.5,-4,1.22],[-56.5,-12,1.2],[-36,-2,1.29,'maple'],[-59,10,1.38],[-37,11,1.14]])tree(k,x,H,z,s,kind);
 for(let [x,z] of [[-55,-4],[-56,-7],[-39,-2],[-52,-12],[-37,9],[-60,8],[-35,-16],[-60,-14],[-54,-6]])shrubs(k,x,H,z,1.41);
 k.finish()
}
export function park(ctx){
 pond(ctx,52,-18,13,7.9);
 let k=ctx.zone(52,-18,144);
 for(let i=0;i<17;i++){
  let t=i*TAU/17,x=52+19*cos(t),z=-18+13*sin(t);
  if(i%3!==1)tree(k,x,land(x,z),z,1.03+.43*cos(3*t),i%2?'maple':'sakura');
  if(i%2)toro(ctx,k,x-2*cos(t),H,z-2*sin(t),.94)
 }
 for(let s of [-1,1]){
  let x=52+s*7;
  k.box(beam,x,H+.44,-7,3.2,.119,.73,'wood');
  for(let j of [-1,1])k.box(beam,x+j,H+.22,-7,.23,.446,.6,'wood');
  let v=x+s*3;
  k.rod(0xbab8a7,v,H+.275,-7,.422,.55,'stone');k.rod(0x38596d,v,H+.68,-7,.54,.26);
  tree(k,v,H+.73,-7,.24,'spray')
 }
 for(let j=-21;j<=21;j++){
  let x=52+j*.61,z=-18,y=H+.22+.87*cos(j*PI/42);
  k.box(0x9e4225,x,y,z,.63,.14,2.24,'wood',0,0,-.106*sin(j*PI/42));
  for(let s of [-1,1]){
   if(j%3===0)k.rod(red,x,y+.46,z+s*1.04,.068,1.03);
   if(j<21)for(let h of [.41,.96])k.span(red,[x,y+h,z+s*1.04],[x+.61,H+.22+.87*cos((j+1)*PI/42)+h,z+s*1.04],.065)
  }
 }
 k.finish()
}
export function grove(ctx){
 let k=ctx.zone(-86,-50,117),r=seed(233);
 for(let side of [-1,1])for(let row=0;row<8;row++)for(let i=0;i<36;i++){
  let z=-25-i*1.53+r()*.65,x=-80+side*(2.2+row*.84+r()*.66)+.65*sin(z*.133);
  if((z> -28&&side===1)||abs(z+50)<1.86&&side<0||x> -76.68&&z< -30)continue;
  let y=land(x,z)-.22,h=8+6*r(),rad=.093+.065*r(),l=(r()-.5)*1.46;
  k.span([0x51773c,0x74934d,0x688240,0x748c53][i%4],[x,y,z],[x+l,y+h,z+.35],rad);
  if(row<4)for(let j=0;j<10;j++)k.rod(0x405831,x+l*(j+.4)/12,y+(j+.4)*h/12,z+.35*(j+.4)/12,rad*1.09,.045);
  for(let j=0;j<3;j++)k.add('silhouette','spray',0x67963f,x+l,y+h*.77+j,z,3.94,2.7,1,PI*r(),-r())
 }
 for(let s of [-1,1])for(let i=0;i<20;i++){
  let z=-25-2.63*i,x=-80+s*1.91+.65*sin(z*.133),y=land(x,z);
  if(s<0&&abs(z+50)<2||s>0&&i<2)continue;
  k.rod(pine,x,y+.53,z,.069,1.08,'wood');k.span(pine,[x,y+.75,z],[x+.65*(sin((z-2.63)*.133)-sin(z*.133)),land(x,z-2.63)+.75,z-2.63],.045)
 }
 for(let [x,z] of [[-94,-50],[-84,-80]]){
  let y=land(x,z);
  for(let s of [-1,1])for(let t of [-1,1])k.rod(beam,x+s*2.2,y+1.55,z+t*1.76,.12,3.44);
  roof(k,x,y+3.23,z,6.45,5.76,1.58,true);k.box(pine,x,y+.47,z-1.2,3,.21,.75,'wood');
  for(let s of [-1,1])k.box(beam,x+s*1.18,y+.194,z-1.2,.26,.5,.62)
 }
 k.finish()
}
export function edgeWoods(ctx){
 let r=seed(942);
 // Plant along authored belts. Never put the background planting inside the estate, streets or paths.
 for(let [x,z,rx,rz,count] of [[-124,26,19,61,54],[-68,98,36,13,37],[138,-26,17,52,52],[121,31,8,23,19],[-107,-36,7,22,13],[76,-66,9,13,12],[-41,65,17,8,13],[23,-28,6,27,15],[-20,84,5,18,13],[125,-8,10,23,22],[84,-15,6,11,6]]){
  let k=ctx.zone(x,z,260);
  for(let i=0;i<count;i++){
   let angle=i*2.39996,d=sqrt((i+.2)/count),a=x+cos(angle)*rx*d,b=z+sin(angle)*rz*d,y=land(a,b);
   if(y<S+1.83||!changed(...toWorld(a,b))||abs(b-4)<2.5||abs(a-102)<12&&b<-36||abs(b+52)<3)continue;
   tree(k,a,y,b,1.02+1.06*r(),i%5===1?'maple':i%7?'spray':'sakura',0)
  }k.finish()
 }
}
