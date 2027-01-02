import {T,mesh,v,group,Kit,seed,arch,column,spire,cupola} from '../craft.js';
import {shadeBlock} from '../sakura/surfaces.js';
import {TAU,base} from './plan.js';
export const gold=0xf2bd63,brass=0xb07637,navy=0x193858,ivory=0xffefd6,snow=0xe5f4ff,wood=0x703621,aqua=0x57e0f0,coral=0xd65040;
const {sin,cos,PI,abs,pow}=Math;
// Snow-laden boughs in local coordinates. Uneven branch tips break the silhouette.
function boughs(){
 const g=new T.BufferGeometry(),p=[],uv=[],idx=[];
 const n=27;
 for(let level=0;level<3;level++)for(let i=0;i<n;i++){
  const a=i*TAU/n,r=[.13,.57,1][level]*(i%3===1?1.14:.71+.18*cos(i*2.63));
  p.push(r*cos(a),[.54,.042,-.333][level]-.14*r*(i%3===1?1:.3),r*sin(a));uv.push(.5+r*cos(a)*.4,.5+r*sin(a)*.4);
  let j=level*n+i,k=level*n+(i+1)%n;
  if(level)idx.push(j-n,j,k,j-n,k,k-n);
  else idx.push(0,k,j)
 }
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
}
export function paints(m,U){
 const geo={...m.geo,branch:boughs(),sphere:new T.SphereGeometry(1,26,15),lightbulb:new T.IcosahedronGeometry(1,0),pane:new T.PlaneGeometry(),tube:new T.TorusGeometry(.594,.163,14,42)};
 const M={geo};
 function make(n,tex=m.textures.limestone){
  return new T.ShaderMaterial({defines:{N:n},side:T.DoubleSide,uniforms:{...U,grain:{value:tex}},transparent:n===5,depthWrite:n!==5,
   vertexShader:`varying vec3 P,C,R;varying vec2 q;
   void main(){
    mat4 b=modelMatrix;C=vec3(1.);
    #ifdef USE_INSTANCING
    b=b*instanceMatrix;
    #endif
    #ifdef USE_INSTANCING_COLOR
    C=instanceColor;
    #endif
    P=(b*vec4(position,1.)).xyz;
    R=normalize(mat3(b)*(normal/max(vec3(.00001),vec3(dot(b[0].xyz,b[0].xyz),dot(b[1].xyz,b[1].xyz),dot(b[2].xyz,b[2].xyz)))));
    q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,fragmentShader:shadeBlock+`
    varying vec3 P,C,R;varying vec2 q;
    uniform sampler2D grain;uniform float t,day,depth8,atlas,wet;
    uniform vec3 skyLight,sun,bulb,skyline;
    void main(){
     vec3 n=normalize(R);if(!gl_FrontFacing)n=-n;
     vec3 V=normalize(cameraPosition-P);
     float fres=pow(1.-max(0.,dot(n,V)),3.),d=distance(P,cameraPosition);
     vec3 c=C;float a=1.,fac=max(0.,dot(sun,n)),l=step(.5,depth8);
     float h=(1.-smoothstep(.01,.31,day)),spot=sin(P.x*.22+P.y*.39+P.z*.1-t*1.7);
     #if N==1 || N==2 || N==3
      vec2 uvw=abs(n.y)>.66?P.xz:(abs(n.z)>.68?P.xy:P.zy);
      vec3 grain8=texture2D(grain,uvw*vec2(.22,.227)).rgb;
      c*=.62+.53*grain8.g+.26*grain8.r;
      #if N==3 || N==1
       vec2 block=uvw*(N==3?vec2(2.9,4.4):vec2(.86,1.67));
       block.x+=.5*mod(floor(block.y),2.);
       vec2 dif=abs(fract(block)-.5);
       float border=max(dif.x,dif.y)+.025*(grain8.r-.5);
       float speck=fract(sin(dot(floor(block),vec2(5.13,71.72)))*635.21);
       float seam=1.-smoothstep(.443,.49,border);
       float close8=1.-smoothstep(13.,48.,d);
       c*=mix(1.,(.61+.39*seam)*(.82+.25*speck),close8);
       vec2 bevel=sign(fract(block)-.5)*smoothstep(vec2(.372),vec2(.457),dif)*seam;
       vec3 edgeN=abs(n.y)>.66?vec3(bevel.x,0.,bevel.y):(abs(n.z)>.68?vec3(bevel,0.):vec3(0.,bevel.y,bevel.x));
       n=normalize(n+edgeN*(.26*close8));
       fac=max(0.,dot(n,sun));
      #elif N==2
       c*=.87+.17*grain8.g+.065*cos(uvw.y*23.2+5.*grain8.r);
      #endif
     #endif
     vec3 lighting=(.55+.19*n.y+.63*fac*(.45+.55*shade4(P+n*.047)))*mix(vec3(.145,.204,.392),vec3(1.,.982,.966),day);
     c*=lighting;
     #if N==1 || N==2 || N==3
      float gloss8=pow(max(0.,dot(normalize(sun+V),n)),N==2?27.:52.);
      c+=vec3(1.,.87,.63)*gloss8*(.022+.24*wet)*day;
     #endif
     // Local coordinates are (-b, height, a) relative to the alpine origin.
     vec2 local8=vec2(P.z-600.,300.-P.x);
     vec2 room8=local8-(local8.x< -181.?vec2(-252.,56.):vec2(-103.,49.));
     bool crown8=local8.x< -181.;
     vec2 r8=crown8?vec2(21.,18.):vec2(14.,10.);
     if(abs(P.y+4.)<8.&&all(lessThan(abs(room8),r8))){
      vec3 chand8=vec3(room8.x,P.y+1.8,room8.y);
      vec3 wall8=vec3(abs(room8.x)-r8.x,P.y+4.,mod(room8.y+2.,4.)-2.);
      float pool8=39./(18.+dot(chand8,chand8)),win8=7./(5.+dot(wall8,wall8));
      c=c*vec3(.89,.82,.77)+(.04+C)*vec3(1.,.64,.26)*pool8*(.42+.46*h)
         +(.06+C)*win8*mix(vec3(.3,.45,.73),vec3(.9,.77,.51),day)*.59;
     }
     float shaft8=day*pow(max(0.,dot(-V,sun)),5.)*smoothstep(4.,62.,d);
     c+=vec3(.159,.081,.026)*shaft8;
     if(d<1.37&&abs(n.y)<.46)discard;
     c+=mix(vec3(.048,.026,.005),vec3(.001),day)*pow(max(0.,spot),7.);
     #if N==4
      c+=.19*pow(max(0.,dot(reflect(-sun,n),V)),31.)+fres*.12;
     #elif N==5
      c=mix(C,skyline,.48+.44*fres)+.22*fres;a=.096+.245*fres;
     #elif N==6
      c+=C*(.26+1.9*h);
     #elif N==7
      c+=h*C*(.91+1.68*pow(.5+.5*spot,2.));
     #elif N==8
      c+=h*C*(1.+4.1*pow(max(0.,sin(3.4*t+P.x*2.+P.z+P.y*4.)),14.));
     #elif N==9
      c=C*(.48+.5*day)+texture2D(grain,q).rgb*.02;
     #endif
     if(depth8>.5){
      float f=sin(.8*P.x+.73*t+sin(P.z*.67))+sin(P.z*.84+cos(P.x*.46-t*.32)+.63*t);
      vec3 caustic=vec3(.13,.94,.98)*(.25+.61*pow(1.-abs(f)*.5,12.));
      c=mix(c,C*vec3(.35,.72,.81)*(.66+.4*n.y)+caustic*(.081+.49*C),.78);
      #if N>=6
       c+=C*1.12;
      #endif
      c=mix(c,vec3(.003,.119,.182)/(depth8*.73+.38),smoothstep(11.,82.,d));
     }else{
      c=mix(c,skyline,smoothstep(80.,566.,d)*.71*(1.-atlas));
     }
     gl_FragColor=vec4(c,a);
     #include <colorspace_fragment>
    }`})
 }
 for(let [i,key]of ['solid','stone','wood','path','metal','glass','warm','fest','gem','white'].entries())M[key]=make(i,i===2?m.textures.bark:i===3?m.textures.path:undefined);
 M.roof=M.solid;M.light=M.warm;M.bloom=M.gem;
 return M
}
export function sign(parent,text,x,y,z,w,h,side=0){
 let c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1024,192):Object.assign(document.createElement('canvas'),{width:1024,height:192}),p=c.getContext('2d');
 p.fillStyle='#102b46';p.fillRect(0,0,1024,192);p.strokeStyle='#f5cc84';p.lineWidth=5;p.strokeRect(10,10,1004,172);
 p.textAlign='center';p.textBaseline='middle';p.fillStyle='#ffdf95';p.font='bold 111px Georgia,serif';p.fillText(text,512,103,951);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 let o=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);o.rotation.y=side;return o
}
export function cord(k,a,b,n=19,drop=.77,c=0xffbc52,size=.102){
 let p=a;for(let i=1;i<=n;i++){let u=i/n,q=a.map((v,j)=>v+(b[j]-v)*u-(j===1?drop*sin(PI*u):0));
  k.span(navy,p,q,.024);k.add('lightbulb','fest',c,...q,size,size*1.42,size);p=q}
}
export function trim(k,x,y,z,w,d,c=gold){
 for(let s of [-1,1]){k.box(c,x,y,z+d/2*s,w,.11,.13,'metal');k.box(c,x+w/2*s,y,z,.13,.11,d,'metal')}
}
export function fir(k,x,y,z,h){
 k.rod(wood,x,y+.22*h,z,h*.028,h*.5);
 let layers=h>16?11:4;
 for(let j=0;j<layers;j++){
  let f=j/(layers-1),a=j*1.76+x*.71,w=(.188-f*.14)*h,H=(.27+f*.65)*h,L=(layers>5?.266:.362)*h;
  k.add('branch','solid',j%2?0x203b45:0x284d58,x,y+H,z,w,L,w,a);
  k.add('branch','solid',j%2?0xbdd6ea:0xe6f2f9,x,y+H+L*.13,z,w*.965,L*.942,w*.963,a)
 }
}
export function palm(k,x,y,z,h=6){
 k.add('taper','wood',0x9b6a3d,x,y+h/2,z,h*.035,h,h*.035);
 for(let j=0;j<10;j++){
  let a=TAU*j/10,dx=sin(a),dz=cos(a),point=[x,y+h,z];
  for(let i=1;i<=4;i++){
   let f=i/4,s=.49*h*f,Q=[x+dx*s,y+h*(1+.37*f-(.41+.11*cos(j))*f*f),z+dz*s];
   k.span(i%2?0x218e59:0x519b41,point,Q,(.055-.008*i)*h);point=Q
  }
 }
}
export function pipe(p,points,rad,mat,closed=false,n=0,radial=10){
 const curve=new T.CatmullRomCurve3(points.map(a=>v(...a)),closed);
 return mesh(p,new T.TubeGeometry(curve,n||points.length*2,rad,radial,closed),mat)
}
export function surface(ctx,parent,x,y,z,w,d,hot=false){
 const mat=new T.ShaderMaterial({uniforms:{...ctx.U,spa:{value:+hot}},transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`varying vec3 P; uniform float t,day,spa;uniform vec3 skyline,sun;void main(){
 vec2 p=P.xz;float a=sin(p.x*2.+sin(p.y*2.1+t)+t*.74)+cos(p.y*2.4+sin(p.x*1.3+t*.92));
 vec3 n=normalize(vec3(.058*sin(a+t),1.,.032*a)),v=normalize(cameraPosition-P);
 float f=pow(1.-max(0.,dot(n,v)),3.);
 vec3 c=mix(vec3(.009,.52,.64),vec3(.18,.56,.54),spa)*(.91+a*.087)*(.33+.67*day);
 c+=pow(max(0.,dot(reflect(-sun,n),v)),125.)*vec3(1.,.9,.71);
 c+=.31*pow(1.-abs(sin(a*2.+sin(p.y*3.+t))),6.)*vec3(.31,.71,.89);
 gl_FragColor=vec4(mix(c,skyline,.7*f),.51+.38*f);
 #include <colorspace_fragment>
 }`});
 const water=mesh(parent,new T.PlaneGeometry(w,d).rotateX(-PI/2),mat,x,y,z);water.renderOrder=5;return water
}
export function basin8(ctx,k,x,z,w,d,h,hot=false){
 const depth=x===72?5:4.1;
 k.box(0x4ea8b4,x,h+.125-depth-.13,z,w*2,.26,d*2);
 if(depth!==5)for(let s of [-1,1]){
   k.box(0x246678,x+s*w,h-depth*.5,z,.19,depth,d*2);
   k.box(0x367987,x,h-depth*.5,z+s*d,w*2,depth,.19)
 }
 if(depth===5){
  for(let s of [-1,1]){
   k.box(0x1c7da1,x+s*w,h-2.375,z,.19,5,d*2);
   k.box(0x208ba8,x,h-2.375,z+s*d,w*2,5,.18)
  }
  for(let i=0;i<8;i++)k.box(0x075d85,x,h-4.862,z-15+i*4.1,60,.038,.27)
 }
 for(let s of [-1,1]){
  k.box(ivory,x+s*w,h-.77,z,.29,2.02,d*2+.28,'stone');k.box(ivory,x,h-.77,z+s*d,w*2,2.02,.26,'stone');
  k.box(0x29bccb,x+s*(w-.21),h-.81,z,.14,1.84,d*2);k.box(0x39c7db,x,h-.81,z+s*(d-.2),w*2,1.84,.14);
 }
 surface(ctx,k.parent,x,h+.125,z,2*w,2*d,hot)
}
export function lamp8(k,x,y,z){
 k.rod(navy,x,y+1.62,z,.063,3.26);k.rod(brass,x,y+.26,z,.195,.52);
 k.rod(gold,x,y+3.21,z,.166,.19,'metal');k.ball(0xffd192,x,y+3.58,z,.259,'fest',.388);k.cone(navy,x,y+4.01,z,.338,.22)
}
export function table(k,x,y,z,r=1.02){
 k.rod(brass,x,y+.422,z,.106,.754,'metal');k.rod(ivory,x,y+.767,z,r,.1,'stone');
 for(let s of [-1,1]){
  k.rod(0xffffff,x+s*.221,y+.841,z+.33,.195,.034);
  k.ball(s===1?0xca581d:0x95c937,x+s*.224,y+.887,z+.33,.129,'solid',.046,.118);
  k.rod(0xd5faff,x+s*.376,y+.932,z-.148,.063,.193,'glass')
 }
 k.rod(0xe4b171,x,y+.999,z,.081,.37,'metal');k.ball(0xff7d6c,x,y+1.24,z,.14)
}
export function chair(k,x,y,z){
 k.box(0x63a1a8,x,y+.441,z,.66,.135,.654);k.box(navy,x,y+.768,z+.322,.651,.723,.1);
 for(let s of [-1,1])for(let d of [-1,1])k.rod(gold,x+s*.25,y+.228,z+d*.224,.031,.458,'metal')
}
