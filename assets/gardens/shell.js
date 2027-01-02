import {T,mesh} from './craft.js';
import {half,width,lower,upper,pools} from './deck.js';
const {abs,min,max,cos,sin,PI}=Math;
// A single indexed manifold from the keel to the sheer, across the deck and
// down into the indoor pool. The bow, stern and keel share the same vertices.
export function hullGeometry(){
 const positions=[],index=[],nodes=new Map(),b=pools[0],y=lower;
 function pt(x,y,z){
   const key=x+','+y+','+z;
   if(!nodes.has(key)){nodes.set(key,positions.length/3);positions.push(x,y,z)}
   return nodes.get(key)
 }
 const quad=(a,b,c,d)=>index.push(a,b,c,a,c,d);
 const stations=Array.from({length:145},(_,i)=>half*(i/72-1)).concat([b.z-b.hd,b.z+b.hd]).sort((a,b)=>a-b);
 const sides=[[-3.52,.42],[-3.11,.61],[-2.29,.817],[-1.28,.91],[.24,.959],[2.15,.992],[y,1]];
 function ring(z){
  const w=width(z),f=min(w*.68,b.hw);
  const r=sides.map(([h,a])=>[pt(-w*a,h,z),pt(w*a,h,z)]);
  return {r,z,a:pt(-f,y,z),c:pt(f,y,z),edge:f};
 }
 const rings=stations.map(ring);
 let front,back;
 for(let i=0;i<rings.length;i++){
  const n=rings[i],r=n.r;
  if(i===0||i===rings.length-1){
   // Fan around the end plane, including the two extra coping stations.
   const perimeter=[...r.map(v=>v[0]),n.a,n.c,...r.map(v=>v[1]).reverse()];
   if(i)perimeter.reverse();
   const center=pt(0,1,n.z);
   perimeter.forEach((v,j)=>index.push(center,v,perimeter[(j+1)%perimeter.length]))
  }
  if(!i)continue;
  const prev=rings[i-1],p=prev.r;
  quad(p[0][0],p[0][1],r[0][1],r[0][0]);
  for(let j=1;j<r.length;j++){
   quad(p[j-1][0],r[j-1][0],r[j][0],p[j][0]);
   quad(p[j-1][1],p[j][1],r[j][1],r[j-1][1]);
  }
  quad(p.at(-1)[0],r.at(-1)[0],n.a,prev.a);
  quad(prev.c,n.c,r.at(-1)[1],p.at(-1)[1]);
  if(prev.z>=b.z-b.hd&&n.z<=b.z+b.hd){
   const low=s=>[pt(-b.hw,y-b.depth,s.z),pt(b.hw,y-b.depth,s.z)];
   const [a,c]=low(prev),[d,e]=low(n);
   quad(prev.a,n.a,d,a);quad(a,d,e,c);quad(c,e,n.c,prev.c);
   if(prev.z===b.z-b.hd)quad(prev.a,a,c,prev.c);
   if(n.z===b.z+b.hd)quad(n.a,n.c,e,d)
  }else quad(prev.a,n.a,n.c,prev.c)
 }
 let g=new T.BufferGeometry();g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();return g
}
// Light, trim, planking and portholes are evaluated in ship space so they
// travel with the ship. All lighting follows the campus clock.
const vs=`
 varying vec3 P,W;
 void main(){P=position;vec4 p=modelMatrix*vec4(position,1.);W=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;}`;
export function skin(root,U){
 let mat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:vs,
 fragmentShader:`uniform float t,day;
 varying vec3 P,W;
 float line(float a,float r){float k=fwidth(a);return 1.-smoothstep(max(0.,r-k),r+k+.001,abs(a));}
 void main(){
  vec3 n=normalize(cross(dFdx(W),dFdy(W))),v=normalize(cameraPosition-W);
  float k=abs(P.x),z=P.z;
  vec3 col=mix(vec3(.064,.13,.22),vec3(.096,.233,.345),.8+min(P.y,0.)*.24);
  if(P.y>3.8)col=vec3(.8,.863,.9);
  if(P.y<.18)col=vec3(.36,.105,.12);
  float port=length(vec2((fract((z+.75)/1.5)-.5)*1.5,P.y-2.44));
  if(port<.291)col=vec3(.93,.74,.44);
  float band=line(P.y-3.75,.067)+line(P.y-.32,.093)+line(P.y-4.98,.068);
  col=mix(col,vec3(1.,.76,.39),clamp(band,0.,1.));
  float shine=0.;
  if(P.y>=5.159){
   vec2 tape=vec2(P.x*7.,z*.4+floor(P.x*7.)*.42);
   float gaps=1.-smoothstep(0.,.04,abs(fract(tape.x)-.5));
   col=mix(vec3(.88,.672,.444),vec3(.51,.3,.18),gaps*.4+.031*sin(tape.x*6.+z));
   if(z< -5.92 && z> -27.14 && k<6.33)col=vec3(.94,.835,.674);
   shine=.75*exp(-max(k-2.54,0.)*1.65)*smoothstep(-25.,-23.,z)*(1.-smoothstep(-11.,-9.,z));
  }else if(z>=-24.01&&z<=-9.99&&k<=2.55&&P.y>1.785){
    col=vec3(.077,.56,.78);shine=.69;
  }
  vec3 light=vec3(.41,.52,.72)+day*vec3(.39,.33,.21);
  light+=.21*abs(dot(n,normalize(vec3(.5,.77,.32))));
  if(P.y>5.159&&z<27.&&z> -26.8)light+=vec3(.41,.211,.036)*(1.-day)*(.53+.47*cos(P.z*1.45));
  col=col*light+vec3(.04,.46,.72)*shine;
  if(P.y<5.0&&port<.232&&k>5.)col=mix(vec3(1.,.73,.36),vec3(.13,.25,.33),day);
  col+=vec3(.11,.18,.225)*pow(1.-abs(dot(n,v)),3.);
  gl_FragColor=vec4(col,1.);
 }`});
 const hull=mesh(root,hullGeometry(),mat);hull.name='Continuous hull';
}
export function blueWater(root,U,b){
 const sun={...U,span:{value:new T.Vector2(b.hw,b.hd)},outside:{value:b.level}};
 const shader=new T.ShaderMaterial({uniforms:sun,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`uniform float t;varying vec3 P,W;
 void main(){
  P=position;vec3 a=P;
  a.y+=.011*sin(P.x*6.+t*2.)+.012*cos(P.z*4.+P.x*2.1-t*1.52);
  vec4 p=modelMatrix*vec4(a,1.);W=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
 }`,
 fragmentShader:`
 uniform float t,day,outside;uniform vec2 span;varying vec3 P,W;
 void main(){
 vec2 q=P.xz,edge=span-abs(q);
 vec3 view=normalize(cameraPosition-W);
 float f=pow(1.-clamp(view.y,.0,1.),3.);
 float s=t*.81;
 q+=.076*sin(q.yx*6.31+s)*sin(q.xy*3.53-1.3*s)+.125*cos(q*3.5-s*.31);
 float cell=sin(q.x*4.5-s)+cos(q.y*4.5+s)+.7*sin(q.x*2.7+q.y*3.3+s*.5);
 float c=exp(-abs(cell)*12.);
 float l=exp(-min(edge.x,edge.y)*2.3);
 float glint=pow(abs(sin(q.x*3.6+.31*sin(2.*q.y+t))),10.);
 vec3 base=mix(vec3(.015,.55,.78),vec3(.025,.34,.78),outside);
 base+=vec3(.03,.16,.127)*(day+.68*sin(.66*q.y));
 base+=vec3(.14,.59,.91)*(l+.54*c)+vec3(1.,.76,.41)*glint*(.13+.73*f);
 base=mix(base,vec3(.43,.76,.96),f*.31);
 gl_FragColor=vec4(base,.69+.16*f);
 }`});
 let pool=mesh(root,new T.PlaneGeometry(b.hw*2+.01,b.hd*2+.01,40,82).rotateX(-PI/2),shader,0,b.h-.099,b.z);
 pool.renderOrder=4
}
