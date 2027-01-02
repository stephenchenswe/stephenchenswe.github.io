import {T,v,mesh} from './craft.js';
const {abs,cos,sin,PI}=Math;
// A nested section folded over the gunwale, joined along both stems. Every edge has two faces.
export function lapstrake(){
 const V=[],I=[],uv=[],ring=[],profile=[
 [-.34,-.25],[-.59,-.163],[-.75,.03],[-.805,.192],[-.84,.434],
 [-.754,.434],[-.692,.213],[-.619,.089],[-.472,.051],[.472,.051],
 [.619,.089],[.692,.213],[.754,.434],[.84,.434],[.805,.192],[.75,.03],[.59,-.163],[.34,-.25]
 ];
 const n=profile.length;
 for(let j=0;j<=72;j++){
  let t=j/36-1,r=abs(t),w=1-.982*r**2.29,lift=.51*r**4,h=1-.45*r**5;
  ring.push(profile.map(([x,y],i)=>{
   const index=V.length/3;
   V.push(x*w,lift+y*h,t*(2.26+.111*y));uv.push(t,i/n);
   if(j){let a=index-n,b=(i===0?index+n-1:index-1),c=b-n;I.push(a,index,b,b,c,a)}
   return index
  }))
 }
 // The end plates are concave across the seats. Triangulate them in section space.
 for(let j of [0,72]){
  const face=profile.map(([x,y])=>new T.Vector2(x,y));
  for(let tri of T.ShapeUtils.triangulateShape(face,[]))I.push(...(j?tri.reverse():tri).map(i=>ring[j][i]))
 }
 const g=new T.BufferGeometry();g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
}
export function rowShell(boat,k){
 let o=mesh(boat,lapstrake(),new T.ShaderMaterial({side:T.DoubleSide,
 vertexShader:'varying vec3 V,N;void main(){V=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 V,N;
 void main(){
  float t=abs(V.z)/2.26, h=V.y-.51*pow(t,4.);
  float u=7.8*h+.18*sin(5.*V.z+V.x)+.14*V.x;
  float grain=sin(u*35.+sin(u*9.)+sin(V.z*11.))*sin(4.*u+.51*V.z);
  float seam=smoothstep(.012,.046+fwidth(u),min(fract(u),1.-fract(u)));
  vec3 wood=mix(vec3(.196,.08,.033),vec3(.586,.302,.141),.42+.073*grain+.18*sin(floor(u)*63.5));
  wood*=.71+.29*seam;
  if(h>.36-.15*pow(t,5.))wood=vec3(.65,.399,.204);
  gl_FragColor=vec4(wood*(.78+.43*abs(dot(normalize(N),vec3(.34,.82,.46)))),1.);
 }`}));
 o.name='Keel, inner planking and gunwales';
 for(let s of [-1,1]){
  for(let j=-4;j<=4;j++){
   const z=j*.358,w=.715*(1-.982*(abs(z)/2.26)**2.29),h=.51*(z/2.26)**4;
   k.span(0x653517,[s*w*.61,h+.063,z],[s*w,h+.39,z],.024,'wood')
  }
  let p;
  for(let j=0;j<=18;j++){
   let a=j/18*PI*1.8,r=.127-.089*j/18,pt=[0,.824-r*cos(a),s*(2.227+r*sin(a))];
   if(p)k.span(0xc79052,p,pt,.019,'metal');p=pt
  }
 }
 for(let i=0;i<4;i++)k.box(0xac784a,0,.084,1.22-.34*i,.63,.036,.312,'wood')
}
