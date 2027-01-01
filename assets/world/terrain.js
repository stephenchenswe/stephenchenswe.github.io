import * as T from '../character/core/vendor/three/build/three.module.js';
const {sin}=Math;
import {halls,blocks,towers,archways,land,lamps,trees,shrubs,bend,rng,benches} from '../atelier/shore.js?v=777';
export function landscape(){
 const c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(3072,4096):document.createElement('canvas');
 c.width=3072;c.height=4096;
 const g=c.getContext('2d');
 g.fillStyle='black';g.fillRect(0,0,c.width,c.height);
 g.scale(16,16);g.translate(96,88);
 g.lineCap=g.lineJoin='round';
 function path(w,points){
  g.strokeStyle='#ff0000';g.lineWidth=w;g.beginPath();
  for(const [x,z] of points)g.lineTo(x,z);g.stroke()
 }
 const rect=(x,z,w,d)=>g.fillRect(x-w/2,z-d/2,w,d);
 path(3.23,Array.from({length:170},(_,i)=>[bend(i*.5-54),i*.5-54]));
 path(3.24,[[bend(30),30],[6,33],[9,39],[9,65],[-42,65]]);
 path(2.74,[[-20,10],[-10.3,10],[-10.3,-34],[-18,-36],[-29,-36]]);
 path(2.6,[[-10.3,10],[-9,15],[-5,19],[1,24],[bend(26),26]]);
 path(3.46,[[bend(11),11],[13,9],[18,8],[30,9],[46,10]]);
 path(3.35,[[18,8],[18,-32],[16,-39],[7,-42],[-10,-42],[-12,-51],[0,-55],[0,-69]]);
 path(3.84,[[-60,38],[53,38]]);
 path(2.88,[[-27,37],[-27,66]]);
 path(3.76,[[-42,30],[-42,66]]);
 path(2,[[-42,143],[-19,146],[15,144],[40,144]]);
 path(2.7,[[-43,-31],[-42,10],[-12,10]]);
 path(2.7,[[17,8],[16,27],[9,33]]);
 g.fillStyle='red';
 rect(-11.97,-10,4.39,32);rect(12.9,-10,4.54,29);
 rect(0,-55,36,5);rect(-22,-36,10,9);
 for(const h of halls)rect(h.x,h.z-h.d*.5+2,h.w*2+.1,h.d+5);
 for(const [x,z,w,d] of blocks)rect(x,z,w+2,d+2);
 for(const [x,z,w] of towers)rect(x,z,w+2,w+2);
 g.globalCompositeOperation='lighter';
 function spot(x,z,r,l,channel='0,255,0'){
  const s=g.createRadialGradient(x,z,.01,x,z,r);
  s.addColorStop(0,'rgba('+channel+','+l+')');s.addColorStop(.44,'rgba('+channel+','+l*.42+')');
  s.addColorStop(1,'rgba('+channel+',0)');g.fillStyle=s;rect(x,z,2*r,2*r)
 }
 for(const [x,z,h] of trees){spot(x,z,h*.57,.52);spot(x,z,h*.12,.78)}
 for(const [x,z,h] of shrubs)spot(x,z,h,.49);
 for(const [x,z] of lamps){spot(x,z,.7,.94);spot(x,z,4.7,.99,'0,0,255')}
 for(const [x,z] of benches)spot(x,z,1.73,.65);
 for(const [x,z,n,d,s] of archways)for(let j=0;j<=n;j++)spot(x+(s?0:j*d),z+s*j*d,1.5,.93);
 for(const [x,z,w,d] of [...blocks,...halls.map(h=>[h.x,h.z-h.d/2,2*h.w,h.d]),...towers.map(t=>[t[0],t[1],t[2],t[2]])]){
  for(let i=1;i<=11;i++){
   g.fillStyle='rgba(0,255,0,'+(.104/Math.sqrt(i))+')';rect(x,z,w+i*.72,d+i*.72)
  }
 }
 const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=4;
 return t
}
export function terrainGroup(parent,mat){
 const chunks=[];
 for(let i=-2;i<=1;i++)for(let j=-2;j<=2;j++){
  const x=72*i+36,z=72*j+36;
  const n=j==0||j==1?120:20;
  const geom=new T.PlaneGeometry(72,72,n,n);
  geom.rotateX(-Math.PI/2);geom.translate(x,0,z);
  const p=geom.attributes.position;
  for(let k=0;k<p.count;k++)p.setY(k,land(p.getX(k),p.getZ(k)));
  geom.computeVertexNormals();
  const o=new T.Mesh(geom,mat);parent.add(o);chunks.push(o)
 }
 const rand=rng(772),mountains=new T.PlaneGeometry(1,1,294,16),p=mountains.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=i%295,v=Math.floor(i/295)/16,a=(u%294)*Math.PI*2/294;
  const r=169+v*115+sin(a*12)*17;
  const h=(32+20*sin(a*4)+8*sin(a*18)+3*sin(a*38)+rand()*4)*Math.sin(v*2.5);
  p.setXYZ(i,Math.sin(a)*r,h-20,37+Math.cos(a)*r)
 }
 mountains.computeVertexNormals();
 const ridge=new T.Mesh(mountains,new T.ShaderMaterial({side:T.DoubleSide,uniforms:mat.uniforms,vertexShader:`
 varying vec3 U,V;
 void main(){U=position;V=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 U,V;uniform vec3 sun;uniform float day,storm,dusk;uniform sampler2D detail;
 void main(){
  vec3 n=normalize(V);float v=dot(sun,n)*.5+.5;
  vec3 c=mix(vec3(.22,.355,.437),vec3(.56,.681,.691),v);
  c+=texture2D(detail,U.xy*.01).r*.095;
  c=mix(c,vec3(.79,.81,.84),smoothstep(52.,90.,U.y));
  gl_FragColor=vec4(c*mix(vec3(.119,.154,.301),vec3(1.),day)*(1.-storm*.4),1.);}`}));
 parent.add(ridge);
 return {chunks,dispose(){for(const o of chunks)o.geometry.dispose();mountains.dispose();ridge.material.dispose()}}
}
