import * as T from './vendor/three/build/three.module.js';
const shared=`
uniform float tick,day,storm,tide,dusk,kind;
uniform vec3 sun,hero;
uniform sampler2D relief;
varying vec3 P,N;
float grain(vec2 q){return texture2D(relief,q).r;}
float hash(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
vec3 horizon(){
 return mix(mix(vec3(.075,.139,.278),vec3(.83,.94,.99),day),vec3(1.,.656,.48),.82*dusk)*(1.-storm*.38);
}
float fog(float d){return 1.-exp(-pow(max(0.,d-6.)*(.010+storm*.011),1.55));}
vec3 shaded(vec3 a,vec3 n){
 vec3 toLight=normalize(vec3(sun.x,max(.33,abs(sun.y)),sun.z));
 float k=max(0.,dot(n,toLight)),sky=n.y*.143+.64;
 vec3 beam=mix(vec3(.42,.54,.83),vec3(1.,.99,.937),day);
 vec3 diffuse=mix(vec3(.64,.78,1.),vec3(1.12,1.,.93),day);
 return a*(diffuse*sky*(.35+.54*day)+k*beam*mix(.18,.47,day)*(1.-storm*.72)+vec3(.19,.058,-.054)*dusk);
}
float worn(vec2 uv,float width){
 vec2 q=abs(fract(uv)-.5);
 vec2 edge=smoothstep(vec2(.5-width)-fwidth(uv),vec2(.5-width)+fwidth(uv),q);
 return max(edge.x,edge.y);
}
float brick(vec2 uv,float w){
 uv.x+=.5*mod(floor(uv.y),2.);
 return .93+.13*hash(floor(uv))-.24*worn(uv,w);
}
float halo(vec2 a){return exp(-dot(a,a));}
vec3 lightPool(vec3 c){
 vec2 q=vec2(abs(P.x)-3.6,P.z);
 float l=halo((q-vec2(0,25))*.47)+halo((q-vec2(0,34))*.47)+halo((q-vec2(0,42))*.47)+halo((q-vec2(0,55))*.47)+halo((q-vec2(0,63))*.47);
 if(P.z>65.&&abs(P.x)<8.)l+=max(.14,.79-.44*cos(P.z*1.31))*(1.-min(1.,abs(P.x)*.076));
 if(abs(P.x)>18.&&abs(P.z-49.)<10.)l+=.43-.27*cos(P.x*1.51);
 return c+(c+.12)*vec3(2.1,1.21,.47)*l*(1.-day*.68);
}
`;
const base=`varying vec3 P,N;void main(){
 vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`;
const city=`varying vec3 P,N,col;
void main(){
 mat4 m=modelMatrix*instanceMatrix;
 vec3 q=position;
 vec4 p=m*vec4(q,1.);
 col=instanceColor;N=normalize(transpose(inverse(mat3(m)))*normal);P=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const facades=`varying vec3 col;
void main(){
 vec3 n=normalize(N),a=col,v=cameraPosition-P;
 vec2 uv=mix(vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y),P.xz,step(.7,abs(n.y)));
 float g=grain(uv*.46),s=grain(uv*.063);
 float bump=g*.3+s*.7;
 vec3 h=cross(n,dFdx(P))*dFdy(bump)-cross(n,dFdy(P))*dFdx(bump);
 n=normalize(n+.006*h/(length(cross(dFdx(P),dFdy(P)))+1.e-6));
 #ifdef STONE
  float blocks=brick(uv*vec2(1.35,2.84)+.02*(s-.5),.019);
  a*=blocks*(.75+.24*s+.21*g+.07*grain(uv*.013));
 #elif defined(TILE)
  a*=brick(uv*vec2(2.74,4.2),.032)*(.68+.34*s+.33*g);
 #elif defined(LEAF)
  a*=.56+.44*s+.44*g+.12*sin(P.y*3.);
 #elif defined(WOOD)
  a*=.8+.36*grain(uv*vec2(.9,.052))+.06*sin(uv.x*52.+g*4.);
 #else
  a*=.91+.19*bump;
 #endif
 vec3 c=shaded(a,n);
 #ifdef EMIT
   c=a*mix(1.53,1.,day)+vec3(.06,.038,.009)*(1.-day);
 #else
   c=lightPool(c);
   c*=.74+.26*smoothstep(0.,.6,P.y);
   c+=.08*pow(max(dot(normalize(v),reflect(-sun,n)),0.),17.)*day;
 #endif
 gl_FragColor=vec4(mix(c,horizon(),fog(length(v))),1.);
}`;
const sky=`
void main(){
 vec3 ray=normalize(P-cameraPosition);
 float y=max(0.,ray.y),starDay=1.-smoothstep(.0,.42,day);
 vec3 top=mix(vec3(.022,.038,.129),vec3(.088,.445,.79),day);
 top=mix(top,vec3(.186,.289,.46),dusk*.78);
 vec3 c=mix(horizon(),top,1.-exp(-y*4.6));
 vec2 sphere=ray.xz/(.4+y);
 vec2 pos=sphere*425.;
 vec2 cell=floor(pos);float rand=hash(cell);
 float twinkle=.73+.27*sin(rand*99.+tick*2.65);
 c+=max(0.,grain(sphere*.67)-.53)*starDay*vec3(.07,.11,.26);
 c+=starDay*step(.976,rand)*(1.-smoothstep(.01,.27,length(fract(pos)-.5)))*twinkle;
 float d=length(ray-sun);
 vec3 lamp=mix(vec3(.71,.87,1.),vec3(1.,.831,.559),day);
 c+=lamp*(exp(-d*5.)*.42+exp(-d*21.)*.68+1.-smoothstep(.023,.026,d));
 vec2 uv=ray.xz/(.115+y);
 vec2 u=uv*.126+vec2(.003,-.001)*tick;
 float cl=grain(u)*.69+grain(u*2.8)*.21+grain(u*6.7)*.10;
 float cloud=smoothstep(.456-storm*.28,.725-storm*.08,cl)*smoothstep(0.,.11,y);
 c=mix(c,mix(vec3(.112,.155,.28),vec3(.961,.982,1.),day)*(.72+.36*cl-storm*.48)+dusk*vec3(.39,.122,.05),cloud*.89);
 c=mix(c,c.bgr*.60+vec3(.096,.11,.15),storm*.76);
 gl_FragColor=vec4(c,1.);
}`;
const land=`
uniform sampler2D blockers;
float sunlight(vec2 p){
 return texture2D(blockers,(p+vec2(78.,55.))/156.).r;
}
void main(){
 vec2 q=P.xz;
 float g=grain(q*.083),s=grain(q*.87),m=grain(q*.018);
 float sand=1.-smoothstep(10.,22.,q.y+g*6.);
 vec3 a;
 if(kind==2.){
   vec3 dry=vec3(.992,.884,.712)*(.79+.21*g+.15*s+.042*sin(q.y*17.+g*6.+s));
   dry*=mix(vec3(.624,.69,.735),vec3(1.),smoothstep(-4.1,-1.82,q.y-tide));
   a=mix(vec3(.355,.562,.243)*(.53+s*.41+.5*g),dry,sand);
   for(int j=-1;j<=1;j++){
     float i=floor(q.x/13.+.5)+float(j);
     if(i!=0.)a*=1.-.36*halo((q-vec2(i*13.,1.8+2.6*cos(3.7*i))+sun.xz*1.2)*.68);
   }
   a*=1.-.42*(halo((q-vec2(-3.55,-3.)+sun.xz*1.25)*.68)+halo((q-vec2(3.93,-2.7)+sun.xz*1.25)*.68));
 }else{
   a=(kind==1.?vec3(.5,.69,.306):kind==3.?vec3(.635,.411,.173):vec3(.883,.945,1.))*(.78+.38*g+.23*(s-.5));
   float trail=smoothstep(2.86,3.29,abs(q.x+.64*sin(.28*q.y))+.38*g);
   a=mix(vec3(.925,.795,.655)*(.79+.17*g+.28*s)*brick(q*vec2(1.34,2.68),.014),a,trail);
   a*=1.-.24*smoothstep(7.,13.,abs(q.x))*(.3+.7*s);
   if(kind==1.&&abs(q.y+11.)<7.8&&abs(q.x+6.)<5.65)a=mix(vec3(.088,.494,.49),vec3(.65,.938,.922),.71*s+.19*sin(59.*q.y+12.*g+tick*2.));
   if(kind==4.&&length(q-vec2(-5,0))<4.)a=vec3(.56,.825,.899)+.14*s+.16*pow(m,3.);
 }
 float path=smoothstep(20.,21.,q.y+g*1.67);
 if(path>.0){
  vec3 stone=vec3(.828,.732,.612)*(.751+.27*s+.2*g)*brick(q*vec2(1.146,1.88),.018);
  float edge=abs(abs(q.x)-2.1);
  if(edge<.14)stone=mix(vec3(.315,.281,.29),vec3(.983,.73,.3),step(.11,edge));
  if(q.y>33.&&q.y<61.&&abs(q.x)<18.){
    float r=length(q-vec2(0.,49.));
    if(abs(r-8.)<.28||abs(r-7.)<.14)stone*=vec3(.54,.518,.53);
    if(r<7.)stone=mix(stone,vec3(.64,.345,.24),.45*step(.0,sin(12.*atan(q.y-49.,q.x)+r*.11)));
    stone*=1.-.29*halo((q-vec2(-6.9,47.))*.38);
  }
  if((q.y>65.&&abs(q.x)<8.)||(abs(q.x)>18.&&abs(q.y-49.)<10.)){
   stone*=vec3(.762,.675,.61);
   if(q.y>65.&&abs(q.x)<1.14)stone=(abs(q.x)>.99?vec3(.937,.719,.294):vec3(.655,.104,.18))*(.77+s*.37);
  }
  a=mix(a,stone,path);
 }
 vec3 n=normalize(vec3((s-.5)*.32,1.,(g-.5)*.25));
 vec3 c=shaded(a,n);
 float occlusion=sunlight(q);
 c*=mix(vec3(1.),vec3(.663,.734,.84),occlusion*day*(1.-storm*.72));
 c=lightPool(c);
 vec2 v=q-hero.xz;
 float shade=halo(v*vec2(3.1,5.))+.55*halo((v+sun.xz*.49)*vec2(2.7,1.42));
 c*=1.-.46*shade;
 c+=storm*.19*pow(max(0.,dot(normalize(cameraPosition-P),reflect(-sun,n))),8.);
 gl_FragColor=vec4(mix(c,horizon(),fog(length(cameraPosition-P))),1.);
}`;
const wave=`
float wave(vec2 p){
 return .059*sin(p.y*2.9-1.63*tick+.61*sin(p.x*1.42))+.047*sin(.722*p.x+p.y*1.93-tick*1.26)+.018*sin(p.x*4.9+p.y*6.3-3.26*tick);
}
`;
const seaVertex=`uniform float tick,tide;varying vec3 P,N;`+wave+`
void main(){
 vec4 a=modelMatrix*vec4(position,1.);
 a.y=tide*.081+.11-.135*max(0.,a.z+4.12)+wave(a.xz);
 P=a.xyz;N=vec3(0,1,0);gl_Position=projectionMatrix*viewMatrix*a;
}`;
const sea=`void main(){
 vec2 q=P.xz;
 vec3 v=normalize(cameraPosition-P);
 float g=grain(q*.117+vec2(.007,.023)*tick),s=grain(q*.41-vec2(.022,.011)*tick);
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.y<.0)n=-n;
 n=normalize(n+vec3(g-.5,.0,s-.5)*(.49+.32*storm));
 float fresnel=pow(1.-clamp(dot(v,n),.0,1.),4.);
 vec3 deep=vec3(.023,.305,.526),shallow=vec3(.116,.849,.816);
 vec3 a=mix(deep,shallow,smoothstep(-28.,-6.,q.y+.5*g+2.*s));
 a=mix(a,vec3(.663,.92,.823),.53*smoothstep(-8.,-2.,q.y));
 vec3 water=shaded(a*(.903+.14*g+.103*s),n);
 float spec=max(.0,dot(reflect(-sun,n),v));
 float spark=pow(spec,63.)*.72+pow(spec,294.)*1.2;
 float glow=exp(-6.*abs(v.x+sun.x));
 water=mix(water,horizon(),clamp(fresnel*.56+.094,.0,.84));
 water+=vec3(1.,.884,.659)*(spark+.22*glow*(g+s))*(1.-storm*.86)*(.29+.71*day);
 float foam=1.-smoothstep(.012,.081,P.y+.046*g);
 foam=max(foam,smoothstep(.82,.945,g*.59+s*.24+.26*sin(q.y*4.8-tick*2.86+g*2.))*smoothstep(-28.,-4.,q.y));
 water=mix(water,mix(vec3(.42,.605,.682),vec3(1.),day),foam);
 gl_FragColor=vec4(mix(water,horizon(),.78*fog(length(cameraPosition-P))),1.);
}`;
export function surfaces(){
 let freed=false;
 const texture=new T.DataTexture(new Uint8Array([128,126,129,128]),2,2,T.RedFormat);
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;
 const u={relief:{value:texture},sun:{value:new T.Vector3()},hero:{value:new T.Vector3()}};
 for(const a of ['tick','day','storm','tide','dusk','kind'])u[a]={value:0};
 const ready=fetch(new URL('../../world/relief4096.bin',import.meta.url)).then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b=>{
  if(b.byteLength!==4096**2)throw Error('Incomplete relief');
  if(!freed){texture.dispose();texture.image={data:new Uint8Array(b),width:4096,height:4096};texture.needsUpdate=true}
  return true
 }).catch(e=>{console.warn(e);return false});
 const mat=(vs,fs,opts)=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:shared+fs,...opts});
 const values={sky:mat(base,sky,{side:T.BackSide,depthWrite:false}),floor:mat(base,land),sea:mat(seaVertex,sea,{side:T.DoubleSide})};
 for(const name of ['stone','tile','leaf','wood','trim','emit'])values[name]=mat(city,facades,{defines:{[name.toUpperCase()]:1},side:T.DoubleSide});
 return {u,ready,...values,dispose(){freed=true;texture.dispose();for(const m of Object.values(values))m.dispose()}};
}
