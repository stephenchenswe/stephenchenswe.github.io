import {T,seed,v,group,Kit} from '../craft.js';
import {depthMap} from '../weather.js';
import {local,toWorld,near} from './plan.js';
const {sin,cos,PI,abs,hypot}=Math;
export function painted(n,draw,repeat=true){
 let c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(n,n):Object.assign(document.createElement('canvas'),{width:n,height:n});
 const ctx=c.getContext('2d');ctx.scale(n/512,n/512);draw(ctx,seed(4727));
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function cedar(g,r){
 g.fillStyle='#fff1df';g.fillRect(0,0,512,512);
 for(let j=0;j<2000;j++){
  let y=r()*512;g.strokeStyle='rgba(101,47,14,'+(.028+r()*.16)+')';g.lineWidth=r()*1.14;
  g.beginPath();for(let x=0;x<=512;x+=4)g.lineTo(x,y+1.24*sin(.02454*x+y*.03)+3.5*sin(.01227*x+.35*y)+.3*r());g.stroke()
 }
}
function bloom(g,r){
 for(let i=0;i<32;i++){
  let x=40+r()*432,y=44+r()*424;
  g.strokeStyle='#ab751e';g.lineWidth=1.6;g.beginPath();g.moveTo(256,0);g.quadraticCurveTo(x,y*.61,x,y);g.stroke();
  g.save();g.translate(x,y);g.rotate(r()*PI);
  g.fillStyle=i%3===0?'#ce7e81':'#fffaf1';
  for(let j=0;j<5;j++){g.rotate(PI*.4);g.beginPath();g.ellipse(0,12,9,14,0,0,2*PI);g.fill()}
  g.fillStyle='#c9903a';g.beginPath();g.arc(0,0,6,0,PI*2);g.fill();g.restore()
 }
}
function branch(g,r){
 // Individual sprays with translucent gaps, instanced around the branch tips.
 for(let j=0;j<190;j++){
  let a=r()*PI*2,s=Math.sqrt(r()),x=256+224*cos(a)*s,y=256+210*sin(a)*s;
  g.lineWidth=1.6;g.strokeStyle='#594039';g.beginPath();g.moveTo(x*.66+87,y*.66+87);g.lineTo(x,y);g.stroke();
  let lum=55+31*r()+13*(1-y/512);
  for(let n=0;n<19;n++){
   let u=x+(r()-.5)*54,w=y+(r()-.5)*43,l=lum+r()*10-5;
   g.fillStyle='hsl(15 14% '+l+'%)';g.beginPath();g.ellipse(u,w,4+r()*6,3+r()*2,3*r(),0,2*PI);g.fill()
  }
 }
}
function roofShape(hip){
 // Shape by horizontal rings. The crown narrows toward a high ridge, with lifted eave ends.
 let p=[],uv=[],idx=[];
 for(let side=0;side<4;side++){
  let n=side%2?14:28,start=p.length/3;
  for(let j=0;j<=9;j++)for(let i=0;i<=n;i++){
   let t=j/9,u=i/n,v=u*2-1,l=.5*(1-(hip?.98:.44)*t),d=.5*(1-.991*t);
   let x=[v*l,l,-v*l,-l][side],z=[d,-v*d,-d,v*d][side];
   let y=.68*t*t+.32*t+(.13*(2*x)**4+.06*(2*z)**4)*(1-t);
   p.push(x,y,z);uv.push(u,t);
   let h=start+j*(n+1)+i;
   if(i&&j)idx.push(h-n-2,h-n-1,h,h-n-2,h,h-1)
  }
 }
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
}
export const shadeBlock=`
uniform sampler2D sDepth;uniform mat4 sVP;uniform float sCast;
float shade4(vec3 P){
 if(sCast<.5)return 1.;
 vec3 q=(sVP*vec4(P,1.)).xyz*.5+.5;
 float mask=1.-smoothstep(.40,.49,max(abs(q.x-.5),abs(q.y-.5)));
 if(mask<.005)return 1.;
 float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(q.z-.00038,texture2D(sDepth,q.xy+vec2(float(i),float(j))*.00058).x);
 return mix(1.,s/9.,mask);
}`;
const vertex=`
varying vec3 P,N,C;varying vec2 coord;uniform float t;
void main(){
 mat4 m=modelMatrix;
 vec3 c=vec3(1.);
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 #ifdef USE_INSTANCING_COLOR
 c=instanceColor;
 #endif
 P=(m*vec4(position,1.)).xyz;C=c;
 vec3 sc=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));
 N=normalize(mat3(m)*(normal/max(sc*sc,vec3(.00001))));
 coord=uv;
 #if STYLE == 1 || STYLE == 2 || STYLE == 11
 vec2 xy=abs(normal.y)>.87?sc.xz:abs(normal.x)>.83?sc.zy:sc.xy;
 coord=xy*uv;
 if(xy.y>xy.x)coord=coord.yx;
 #elif STYLE == 3
 coord*=vec2(sc.x,sc.z);
 #elif STYLE == 6 || STYLE == 7 || STYLE == 8
 P.x+=.055*sin(t*1.5+P.z*.72+P.x*.4)*uv.y;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const fragment=shadeBlock+`
varying vec3 P,N,C;varying vec2 coord;
uniform vec3 sun,skyline,bulb;uniform float day,season,wet,t,lantern,atlas;
uniform sampler2D tex;uniform vec3 lamps4[8];
void main(){
 vec3 c=C,n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec3 glow=vec3(0.);
 #if STYLE == 1
 c*=.48+texture2D(tex,coord*vec2(.47,1.4)).rgb*.68;
 #elif STYLE == 2 || STYLE == 11
 vec3 granite=texture2D(tex,coord*.41).rgb;
 c*=.29+granite*1.38;
 #if STYLE == 11
 vec2 flagstone=P.xz*vec2(2.17,3.19);
 flagstone.x+=.5*mod(floor(flagstone.y),2.);
 vec2 nearEdge=abs(fract(flagstone)-.5);
 float joint=smoothstep(.442,.494,max(nearEdge.x,nearEdge.y)+.034*(granite.g-.42));
 c*=1.-.36*joint*(1.-smoothstep(10.,39.,distance(P,cameraPosition)));
 #endif
 #elif STYLE == 3
 float v=coord.x*4.9;
 float ribs=1.-smoothstep(.0,.17,abs(fract(v)-.5));
 c*=.58+.34*(.5+cos(6.283*v)*.5)+.46*ribs;
 c*=.9+.1*smoothstep(0.,.1,fract(coord.y*1.45));
 if(season>3.5&&n.y>.2)c=mix(c,vec3(.88,.94,.99),.94);
 #elif STYLE == 4
 glow=vec3(.96,.47,.115)*(.15+1.1*(1.-day));c*=.87+.13*sin(P.y*142.);
 #elif STYLE == 5
 glow=vec3(1.,.48,.13)*(.05+.66*(1.-day));c*=.88+texture2D(tex,coord*3.).r*.12;
 #elif STYLE == 6 || STYLE == 7 || STYLE == 8
 if(distance(cameraPosition,P)<1.43)discard;
 vec4 leaf=texture2D(tex,coord);if(leaf.a<.39)discard;
 float hue=C.g;
 #if STYLE == 6
 c=mix(vec3(1.,.31,.49),vec3(1.,.87,.95),hue);
 glow=(1.-day)*vec3(.78,.108,.21)*leaf.r*.57;
 #elif STYLE == 7
 c=vec3(.15,.49,.049)*(.61+.86*hue);
 #endif
 #if STYLE == 7
 if(season>2.5)c=mix(vec3(.79,.039,.006),vec3(1.,.55,.021),hue);
 #endif
 if(season>3.5)c=mix(c,vec3(.84,.896,.97),smoothstep(.14,.61,leaf.g)*(STYLE==6 ? .28 : 1.));
 c*=.29+leaf.rgb*1.14;n=normalize(n*.32+vec3(0.,.85,0.));
 #elif STYLE == 9
 c*=texture2D(tex,coord).rgb;
 #elif STYLE == 10
 c=texture2D(tex,coord).rgb;glow=c*.32;
 #endif
 float shade=shade4(P+n*.038);
 float light=max(dot(sun,n),0.);
 float dist=distance(cameraPosition,P);if(dist<1.27&&abs(n.y)<.46)discard;
 vec3 albedo=c;
 c*=mix(vec3(.104,.167,.312),vec3(.58,.60,.69),day)*(.75+.25*n.y)
 +mix(vec3(.09,.138,.25),vec3(1.18,1.01,.789),day)*light*shade*(1.-.66*wet);
 c*=.81+.19*shade;
 #if STYLE == 1 || STYLE == 2 || STYLE == 11
 vec3 halfSun=normalize(normalize(cameraPosition-P)+sun);
 float gloss=pow(max(0.,dot(n,halfSun)),STYLE==1?31.:57.);
 c+=vec3(1.,.835,.63)*gloss*(.037+.32*wet)*day*shade;
 #endif
 if(dist<46.&&atlas<.5){
   vec3 fill=vec3(0.);
   for(int j=0;j<8;j++){
    vec3 b=lamps4[j]-P;
    fill+=vec3(1.,.42,.104)*(.21+max(dot(normalize(b),n),0.))/(.69+dot(b,b));
   }
   c+=(.18+albedo)*fill*(1.32-day);
 }
 c+=glow+lantern*vec3(.59,.28,.078)/(1.+dot(P-bulb,P-bulb));
 c=mix(c,skyline,(1.-exp(-dist*dist*.000008))*.74*(1.-atlas));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export function palette(parent,base,U){
 let wood=painted(1024,cedar),leaves=painted(512,branch,false),silk=painted(512,(g,r)=>{g.fillStyle='#f4d596';g.fillRect(0,0,512,512);bloom(g,r)});
 const m={geo:{...base.geo,irimoya:roofShape(false),spireRoof:roofShape(true),silhouette:new T.PlaneGeometry(),rubble:new T.DodecahedronGeometry(1,0)}};
 const lanterns=[],ticks=[],zones=[],pool=[],vis=[],lights=Array.from({length:8},()=>v(0,-10000,0));
 Object.assign(U,{sDepth:{value:null},sVP:{value:new T.Matrix4()},sCast:{value:0},lamps4:{value:lights}});
 const depth=depthMap(2048,36,.05,220),last=v(999,0,0),lastSun=v();
 function make(style,tex){
  return new T.ShaderMaterial({defines:{STYLE:style},side:T.DoubleSide,uniforms:{...U,tex:{value:tex||wood}},vertexShader:vertex,fragmentShader:fragment});
 }
 for(let [i,k]of ['solid','wood','stone','tile','warm','paper','sakura','maple','spray','silk','sign','path'].entries())m[k]=make(i,i===2?base.textures.limestone:i===11?base.textures.path:i>=6&&i<=8?leaves:i===9?silk:null);
 m.metal=m.solid;m.roof=m.tile;
 function sign(k,name,x,y,z,w,h,ink='#fff4da',base='#20364a',yaw=0){
  let id='label'+name;
  if(!m[id])m[id]=make(10,painted(512,g=>{
   g.fillStyle=base;g.fillRect(0,0,512,512);g.strokeStyle='#d5ab61';g.lineWidth=4;g.strokeRect(11,22,490,468);
   g.scale(1,w/h);g.font='bold '+Math.min(79,710/Math.max(name.length*.84,1))+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;g.fillText(name,256,256*h/w,463)
  }));
  k.add('silhouette',id,0xffffff,x,y,z,w,h,1,yaw)
 }
 function zone(a,b,range=100,root=parent){
  let o=group(root),k=new Kit(o,m);zones.push([o,a,b,range]);return k
 }
 function update(w){
  let [a,b]=local(w.x,w.z),on=near(w.x,w.z);
  for(let [o,x,z,r]of zones)o.visible=r===Infinity||(!w.map&&hypot(a-x,b-z)<r);
  if(!on||w.map){U.sCast.value=0;return}
  for(let el of lanterns)el.d=(el.p.x-w.x)**2+(el.p.y-w.y)**2+(el.p.z-w.z)**2;
  lanterns.sort((x,y)=>x.d-y.d);
  for(let i=0;i<8;i++)if(lanterns[i])lights[i].copy(lanterns[i].p);
  for(let fn of ticks)fn(w,a,b)
 }
 function shade(w,renderer){
  if(!near(w.x,w.z)||w.map||!w.panorama){U.sCast.value=0;return}
  const sun=U.sun.value,center=v(w.x,w.y,w.z);
  if(last.distanceTo(center)>10||lastSun.distanceTo(sun)>.00008){
   last.copy(center);lastSun.copy(sun);U.sCast.value=0;U.sDepth.value=null;
   depth.aim(center,sun,105,U.sVP);
   let old=renderer.getRenderTarget();
   try{renderer.setRenderTarget(depth.tex);renderer.render(parent,depth.cam)}
   finally{renderer.setRenderTarget(old)}
   U.sDepth.value=depth.tex.depthTexture;
  }
  U.sCast.value=U.sDepth.value?1:0
 }
 return {parent,m,zone,ticks,sign,U,update,shade,dispose(){depth.tex.dispose();leaves.dispose();silk.dispose();wood.dispose()},
 light(k,x,y,z){let p=v(x,y,z).applyMatrix4(k.identity);let [X,Z]=toWorld(p.x,p.z);lanterns.push({p:v(X,p.y,Z)})}}
}
