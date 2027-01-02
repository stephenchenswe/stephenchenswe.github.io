import {T,group,mesh,Kit,seed} from '../craft.js';
import {fittings} from './bathing.js';
import {H,TAU} from './plan.js';
import {basin,cascade,tree,shrubs,land} from './garden.js';
import {beam,pine,toro,lantern,roof,suite,white,black,shoji} from './house.js';
export const waterY=H+.125;
export function mist(ctx,root,x,y,z,width,depth,n,scale=1){
 const rand=seed(734),geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1);
 geo.index=quad.index;geo.setAttribute('position',quad.attributes.position);geo.setAttribute('uv',quad.attributes.uv);
 const data=[];
 for(let j=0;j<n;j++)data.push((rand()-.5)*width,(rand()-.5)*depth,(j+.5)/n,.74+rand()*.58);
 geo.setAttribute('source4',new T.InstancedBufferAttribute(new Float32Array(data),4));geo.instanceCount=n;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 uniforms:{...ctx.U,amount:{value:scale}},
 vertexShader:`
 uniform float t,season,amount;attribute vec4 source4;varying vec2 uv4;varying float life,seed4,intensity;
 void main(){
  vec4 f=source4;float low=step(f.z,.32);
  float a=fract(t*(.148+.06*f.w)+f.z);life=a;seed4=f.z*38.;
  vec3 base=vec3(f.x,.035+(.035+.195*a)*f.w*amount*(1.-.79*low),f.y);
  base.x+=amount*a*(.58+.65*sin(.81*t+seed4));base.z+=.37*sin(seed4+t*.35)*a;
  vec4 p=modelViewMatrix*vec4(base,1.);
  intensity=smoothstep(.08,1.47,-p.z)*(1.+low*.43);
  p.xy+=position.xy*vec2(1.34+.99*a+low*.76,(.195+.296*a)*(1.-.65*low))*amount*f.w;
  uv4=uv;gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 uniform float day,season,t;varying vec2 uv4;varying float life,seed4,intensity;
 float hash(vec2 a){return fract(sin(dot(a,vec2(32.17,73.49)))*4532.13);}
 float noise(vec2 q){vec2 k=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(hash(k),hash(k+vec2(1,0)),f.x),mix(hash(k+vec2(0,1)),hash(k+vec2(1)),f.x),f.y);}
 void main(){
  vec2 p=uv4-.5;vec2 q=p*3.8+vec2(seed4+.17*t,-t*.58);
  float f=.55*noise(q)+.29*noise(q*2.22+seed4)+.16*noise(q*5.8);
  float edge=1.-smoothstep(.05,.49,length(p)+.28*(.5-f));
  float fade=smoothstep(.0,.17,life)*(1.-smoothstep(.47,1.,life));
  vec3 c=mix(vec3(.82,.807,.92),vec3(1.,.97,.91),day);
  gl_FragColor=vec4(c,edge*fade*f*intensity*(season>3.5?.117:.078));
 }`});
 const o=mesh(root,geo,m,x,y,z);o.frustumCulled=false;o.renderOrder=7;return o
}
export function onsen(ctx){
 suite(ctx,102,-70,14,8);
 const k=ctx.zone(102,-50,119),r=seed(122),h=waterY;
 basin(ctx,k.parent,102,h,-50,10,7,true);k.box(0x456c67,102,h-4.2,-50,20,.2,14,'stone');fittings(k,102,H,-43,.19);
 mist(ctx,k.parent,102,h,-50,19.7,13.5,86);
 // The deck is a frame, with no hidden deck surface running through the bath.
 for(let s of [-1,1]){
  for(let i=0;i<9;i++){
   k.box(0xb1774d,102+(10.11+i*.22)*s,H+.071,-50,.215,.238,18,'wood');
   k.box(0xb5794b,102,H+.071,-50+(7.11+i*.22)*s,20,.238,.216,'wood')
  }
  k.box(0x815240,102+s*10,H-1.701,-50,.19,3.81,14.1,'wood');
  k.box(0x885743,102,H-1.701,-50+s*7,20.15,3.81,.19,'wood');
  k.box(pine,102+s*10,h+.102,-50,.37,.126,14.5,'wood');
  k.box(pine,102,h+.102,-50+s*7,20,.126,.37,'wood');
  for(let j=-5;j<=5;j++){
   let x=102+s*(12+.63*r()),z=-50+1.72*j;
   k.add('rubble','stone',j%2?0x71695f:0x575953,x,H+.18,z,1.3,.7+r(),1.26,j);
   if(j%3===0)shrubs(k,x+s,H,z,1.57)
  }
  for(let j=-6;j<=6;j++){
   let a=102+j*1.5;
   if(Math.abs(j)<2)continue;
   k.add('rubble','stone',j%2?0x71695f:0x575953,a,H+.12,-50+9.3*s,1,.6+r()*.75,1,j)
  }
  for(let j of [-1,1]){
   toro(ctx,k,102+s*9,H+.19,-50+j*8,1.27);
   tree(k,102+s*14,H,-50+j*11,1.6,s===j?'maple':'sakura')
  }
  // Paired timber spring feeds, water ribbons, mist, wash buckets and folded towels.
  let x=102+s*6.4;
  k.box(beam,x,H+.51,-57.46,.65,1.24,.65,'wood');k.box(pine,x,H+1.08,-56.91,.58,.23,1.72,'wood');
  for(let i of [-1,1])k.box(beam,x+i*.26,H+1.25,-56.91,.097,.18,1.72,'wood');
  cascade(ctx,k.parent,x,h,-56.024,.45,1.084);mist(ctx,k.parent,x,h,-55.55,2.2,1.97,18,.92);
  k.rod(pine,x,H+.368,-42,.325,.36,'wood');
  for(let a of [.29,.49])k.rod(black,x,H+a,-42,.332,.027);
  k.rod(0x624732,x,H+.551,-42,.271,.01);k.span(pine,[x-.38,H+.575,-42],[x+.44,H+.575,-42],.029);
  for(let j=0;j<3;j++)k.box(white,x+.92,H+.253+.108*j,-42,.8,.104,.48);
  for(let j=0;j<50;j++)k.rod(0x8a8149,102+s*15.7,H+1.71,-63+j*.515,.137,3.61+.173*r());
  for(let j of [1,2.86])k.box(beam,102+s*15.53,H+j,-50,.15,.15,26,'wood')
 }
 // A private inn on either side of the public spring.
 for(let [x,z,w]of [[78,-55,10],[126,-50,12]]){
  k.at(x,H,z);k.box(beam,0,2.54,0,w,5.3,9,'wood');
  for(let j of [0,1]){shoji(k,0,.45+2.52*j,4.568,w-.6,1.91,beam,22,6);roof(k,0,2.58+2.62*j,0,w+2.3,11,1.04+j)}
  for(let s of [-1,1])lantern(ctx,k,s*(w/2-.5),2.16,5.01,.31)
 }
 k.finish()
}
