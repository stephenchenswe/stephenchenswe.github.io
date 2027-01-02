import * as T from '../character/core/vendor/three/build/three.module.js';
import {sea} from '../atelier/shore.js?v=777';
import {cachedFetch} from '../character/core/Algorithms/transfers.js?v=777';
const shared=`
uniform vec3 sun,hero;
uniform float day,dusk,tick,storm,kind,tide,jet,ringing,shadowPitch,focus,reflectionReady;
uniform sampler2D skyMap,canopy,surf,masonry,detail,shadowTex,actorTex,lawn,reflection;
uniform mat4 shadowVP,actorVP,mirrorVP;
uniform vec2 screen;
varying vec3 P,N;
varying vec2 st;
varying vec4 matId;
float lum(vec3 a){return dot(a,vec3(.265,.65,.085));}
float hsh(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z); }
float noise(vec2 uv){return texture2D(detail,uv).r;}
vec3 fogColor(){return mix(mix(vec3(.065,.11,.235),vec3(.79,.883,.958),day),vec3(1.,.615,.418),dusk*.84)*(1.-.32*storm);}
vec3 haze(vec3 c,vec3 offset){
 float d=length(offset);
 float h=1.-exp(-pow(max(d-6.,.0)*(.0048+.0078*storm),1.59));
 float facingSun=pow(max(0.,dot(offset/max(d,.001),sun)),5.);
 float glow=day*(1.-storm)*facingSun*smoothstep(5.,42.,d);
 return mix(c,fogColor(),h*.91)+vec3(.16,.093,.041)*glow;
}
vec3 atmosphere(vec3 a){
 float y=max(0.,a.y);
 vec2 uv=vec2(atan(a.z,a.x)*.15915494+.5+.00069*tick,.548-asin(clamp(y,0.,1.))*.31831);
 vec3 raw=texture2D(skyMap,uv).rgb;
 vec3 daylight=mix(raw,fogColor(),(1.-smoothstep(-.03,.13,a.y))*.43);
 float t=max(0.,dot(sun,a));
 vec3 twilight=mix(vec3(1.,.59,.334),vec3(.18,.316,.566),smoothstep(-.04,.61,y));
 twilight+=vec3(.26,.068,.028)*max(0.,raw.r-.31);
 daylight=mix(daylight,twilight,dusk);
 vec3 night=mix(vec3(.061,.123,.265),vec3(.009,.017,.073),smoothstep(.0,.65,y))+pow(raw.r,3.)*.12;
 vec2 cell=a.xz/(.14+y)*520.;
 float star=step(.995,hsh(floor(cell)))*smoothstep(.04,.42,y)*(1.-smoothstep(.03,.36,length(fract(cell)-.5)));
 night+=star*.89;
 vec3 sky=mix(night,daylight,day);
 sky=mix(sky,mix(vec3(.074,.101,.14),vec3(.58,.66,.729),day)*(.71+raw.r*.3),storm*.86);
 vec3 beam=mix(vec3(.71,.853,1.),vec3(1.,.928,.714)-dusk*vec3(0.,.25,.45),day);
 float disk=smoothstep(.999817,.999935,t);
 float halo=pow(t,11.)*.105+pow(t,85.)*.264+pow(t,550.)*.64;
 sky+=beam*(disk+halo*(.33+day))*(1.-storm);
 return sky;
}
float cover(vec3 p){
 vec3 u=(shadowVP*vec4(p,1.)).xyz*.5+.5;
 if(max(abs(u.x-.5),abs(u.y-.5))>.496)return 1.;
 float z=u.z-.00039,px=shadowPitch;
 vec4 box=vec4(texture2D(shadowTex,u.xy+vec2(-.83,-.45)*px).r,
  texture2D(shadowTex,u.xy+vec2(.43,-.88)*px).r,texture2D(shadowTex,u.xy+vec2(.94,.37)*px).r,
  texture2D(shadowTex,u.xy+vec2(-.4,.95)*px).r);
 float l=dot(smoothstep(z-.00022,z+.00016,box),vec4(.2))+.2*step(z,texture2D(shadowTex,u.xy).r);
 return mix(1.,l,1.-smoothstep(.42,.49,max(abs(u.x-.5),abs(u.y-.5))));
}
float person(vec3 p){
 vec3 a=(actorVP*vec4(p,1.)).xyz*.5+.5;
 if(focus<.5||max(abs(a.x-.5),abs(a.y-.5))>.49)return 1.;
 float result=0.;
 for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)
 result+=step(a.z-.0019,texture2D(actorTex,a.xy+vec2(float(i),float(j))*.0032).r);
 return result/9.;
}
vec3 illuminate(vec3 base,vec3 n,float light,float ambient){
 vec3 hemi=mix(vec3(.446,.395,.35),vec3(.575,.717,.91),.48+.52*n.y);
 vec3 diff=mix(vec3(.19,.266,.46),hemi,day)*mix(1.,.84,dusk);
 float ndl=max(0.,dot(n,sun));
 vec3 radiance=mix(vec3(.168,.26,.413),mix(vec3(1.,.9,.723),vec3(1.,.48,.19),dusk),day);
 vec3 c=base*sqrt(max(vec3(0.),diff*diff*.846*ambient+radiance*light*ndl*(1.-.86*storm)*(.59+.43*day)));
 c*=1.-.12*storm;
 return c;
}
vec3 finishColor(vec3 c){
 vec3 v=haze(c,P-cameraPosition);
 vec3 eye=normalize(P-cameraPosition);
 v+=vec3(.16,.1,.052)*pow(max(0.,dot(sun,eye)),18.)*day*(1.-storm);
 return max(vec3(.003),v*vec3(1.082,1.065,1.033)-.022);
}
vec2 atlas(vec2 uv,vec2 origin){return origin+clamp(uv,.004,.996)*.5;}
vec3 tile(vec2 q,vec2 off){
 vec2 fw=.495*dFdx(q),fh=.495*dFdy(q);
 return textureGrad(surf,off+.0025+.495*fract(q),fw,fh).rgb;
}
vec3 rock(vec2 q){return tile(q,vec2(0.));}
vec3 paving(vec2 q){return tile(q,vec2(0.,.5));}
vec2 glassUV(){return vec2(st.x,1.-st.y);}
vec3 bumpNormal(vec3 n,float height,float k){
 vec3 dx=dFdx(P),dy=dFdy(P),a=cross(dy,n),b=cross(n,dx);
 float d=dot(dx,a);
 vec3 grad=sign(d)*(dFdx(height)*a+dFdy(height)*b)/max(.0000001,abs(d));
 return normalize(n-k*grad/(1.+.045*length(grad)));
}
`;
const vertex=`
varying vec3 P,N;
varying vec2 st;
varying vec4 matId;
uniform float tick;
#ifdef USE_INSTANCING
attribute vec4 coat;
#endif
void main(){
 st=uv;
 mat4 mat=modelMatrix;matId=vec4(1.);
 #ifdef USE_INSTANCING
 mat*=instanceMatrix;matId=coat;
 #endif
 vec4 world=mat*vec4(position,1.);
 N=normalize(mat3(mat)*(normal/vec3(dot(mat[0].xyz,mat[0].xyz),dot(mat[1].xyz,mat[1].xyz),dot(mat[2].xyz,mat[2].xyz))));
 #ifdef LEAF
 world.x+=.021*sin(1.48*tick+world.y+world.z*.63)*st.y;
 world.z+=.015*sin(1.745*tick+world.x*.57)*st.y;
 #endif
 P=world.xyz;
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const stone=`
void main(){
 int code=int(matId.w+.5);
 vec3 n=normalize(N),view=normalize(cameraPosition-P);
 n=faceforward(n,-view,n);
 vec2 wall=vec2(abs(n.x)>.68?P.z:P.x,P.y);
 vec2 xy=mix(wall,P.xz,step(.69,abs(n.y)));
 vec3 a=matId.rgb;float g=noise(xy*.143),h=noise(xy*1.42),ao=.98,shine=.04,glass=0.;
 if(code==16){gl_FragColor=vec4(haze(matId.rgb*(1.16-.23*day)+vec3(.118,.078,.023),P-cameraPosition),1.);return;}
 if(code==0||code==1){
   vec3 tex=rock(xy*vec2(.278,.354));
   a*=code==0?tex*vec3(1.035,1.059,1.13):mix(tex,vec3(.96,.886,.788),.66);
   a*=.78+.21*g+.17*noise(xy*.021);
   n=bumpNormal(n,lum(tex)*.67+.13*h,code==0?.027:.009);
   ao*=.74+.26*smoothstep(0.,.89,abs(P.y));
 }else if(code==2){
   vec2 sh=xy*vec2(3.64,5.65);
   sh.x+=.5*mod(floor(sh.y),2.);
   vec2 d=abs(fract(sh)-.5);
   float seam=smoothstep(.407,.5,max(d.y,d.x));
   a*=.76+.18*hsh(floor(sh))+.23*g+.17*h-.19*seam;
   shine=.15;
 }else if(code==3){
   vec3 tex=tile(xy*vec2(.54,.35),vec2(.5));
   a*=tex*1.11;n=bumpNormal(n,lum(tex),.018);
 }else if(code==4){a*=.83+.31*g;shine=.29;}
 else if(code==5){gl_FragColor=vec4(mix(vec3(1.,.91,.637),vec3(1.,.97,.845),day),1.);return;}
 else if(code>=6&&code<=9){
  vec2 off=code==6?vec2(0.):code==7?vec2(.5,0.):code==8?vec2(0.,.5):vec2(.5);
  vec3 tex=texture2D(masonry,atlas(glassUV(),off)).rgb;
  glass=(1.-smoothstep(.27,.5,tex.r))*smoothstep(-.04,.06,tex.b-tex.r)*float(code!=9);
  a=tex*vec3(1.05,1.09,1.16);
  n=bumpNormal(n,lum(tex),.038);
 }else if(code==10){
  a*=.66+.21*noise(xy*vec2(.091,1.112))+.47*noise(xy*vec2(.16,3.6));shine=.15;
 }else if(code==11){
  a*=.53+.55*g+.41*h;n=bumpNormal(n,h+g,.036);
 }else{
  if(code==13){
    float vein=abs(sin(1.81*xy.x+xy.y*3.+noise(.071*xy)*5.+noise(.6*xy)*.3));
    a*=vec3(.923,.87,.842)+.07*g-.094*smoothstep(.928,1.,vein);
    vec2 joint=abs(fract(xy*1.16)-.5);
    a*=1.-.135*smoothstep(.496,.5,max(joint.x,joint.y));
    shine=.81;
  }else if(code==14){a*=.875+.176*h;}
  else {a*=paving(xy*.33);n=bumpNormal(n,lum(a),.015);}
 }
 float light=cover(P+.026*n)*person(P);
 vec3 c=illuminate(a,n,light,ao);
 float spec=pow(max(0.,dot(view,reflect(-sun,n))),48.);
 c+=vec3(.98,.86,.66)*spec*light*shine;
 if(code>=6&&code<=8){
  vec3 r=reflect(-view,n);
  vec3 shineSky=atmosphere(r);
  // Below the horizon, reflected tree canopies and distant masonry
  // are darker than the moving sky above the windows.
  float line=.02+.133*noise(r.xz*3.+P.xz*.01);
  vec3 treeline=mix(vec3(.099,.17,.104),vec3(.404,.422,.261),noise(r.xy*11.+P.y*.18));
  shineSky=mix(treeline,shineSky,smoothstep(line-.023,line+.024,r.y));
  vec3 night=mix(vec3(1.,.5,.108),vec3(1.,.935,.633),.32+lum(a)*.95);
  vec3 lit=mix(night,mix(a*.89,shineSky,.36+.39*pow(1.-max(dot(n,view),0.),3.)),day);
  c=mix(c,lit,glass);
  c+=.103*(1.-day)*a;
 }
 if(abs(P.x)<5.71&&P.z>37.99&&P.z<49.&&P.y<5.92){
   c+=a*vec3(.195,.154,.113)*(.69+.32*day);
   if(code==13){
    float wash=exp(-abs(P.z-40.)*.275)*(.46+.54*cos(P.x*7.6+.42*P.z));
    c+=vec3(.236,.193,.138)*wash;
   }
 }
 if(kind>3.5&&P.y>.2)c=mix(c,vec3(.86,.896,.945)*(.44+.57*day),smoothstep(.41,.91,n.y)*.87);
 gl_FragColor=vec4(finishColor(c),1.);
}`;
const foliage=`
vec4 leaf(){
 vec2 q=vec2(st.x,1.-st.y);
 if(matId.w==2.)q.y*=.77;
 if(matId.w==3.)q.y=.166+.698*q.y;
 vec2 uv=atlas(q,vec2(mod(matId.w,2.)*.5,step(2.,matId.w)*.5));
 vec4 t=texture2D(canopy,uv);
 if(t.a<.43)discard;
 return t;
}
void main(){
 float eyeDist=distance(P,cameraPosition);
 if(eyeDist<1.48 || (eyeDist<2.65 && eyeDist<1.48+1.17*hsh(floor(gl_FragCoord.xy))))discard;
 vec4 t=leaf();
 vec3 a=t.rgb*matId.rgb*vec3(1.06,1.057,1.01);
 float y=lum(a),k=fract(sin(dot(floor(P.xz*.18),vec2(127.1,311.7)))*317.77);
 if(matId.w==2.&&kind==2.)a=vec3(.52,.79,.22)*y;
 if(kind==3.)a=mix(vec3(1.18,.29,.052),vec3(1.38,.887,.148),k)*(.23+.98*y);
 if(kind==4.){
   if(t.a<.7||y<.22||(matId.w<=2.&&matId.w>0.&&y<.68))discard;
   a=vec3(.78,.842,.887)*(.45+.98*y);
 }
 float l=cover(P+sun*.22);l=mix(.38,1.,l);
 vec3 c=a*(.52+day*.15+l*(.37+.16*st.y))*mix(vec3(.36,.48,.79),vec3(1.,1.,.98),day);
 c+=vec3(.128,.107,.029)*day*pow(max(0.,dot(normalize(P-cameraPosition),sun)),3.)*l;
 gl_FragColor=vec4(finishColor(c),1.);
}`;
const ground=`
uniform highp sampler2DArray soilTiles;
uniform vec2 cells[4];
void main(){
 vec3 n=normalize(N);
 vec2 p=P.xz;
 vec4 mask=texture2D(lawn,(p+vec2(96.,88.))/vec2(192.,256.));
 float f=noise(p*.376),g=noise(p*.067),v=noise(p*.0093),j=noise(p*1.93);
 float grassness=1.-smoothstep(.18,.93,mask.r+.22*(f-.52));
 vec3 blades=tile(p*.501,vec2(.5,0.));
 vec3 dirt=mix(vec3(.396,.39,.174),vec3(.555,.59,.235),g);
 vec3 turf=mix(dirt,blades*vec3(.92,.985,1.15),.9);
 turf*=vec3(1.22,1.08,.848)*(.65+.34*v+.237*g+.165*f+.047*cos(p.x*1.87));
 vec3 stone=paving(p*vec2(.286,.397)+vec2(.09,.13))*vec3(1.127,1.115,1.117);
 stone*=.835+.24*g+.12*j;
 if(kind==3.){
  turf=mix(turf,vec3(.742,.446,.144),.4);
  vec2 grid=p*9.;
  float petal=smoothstep(.795,.975,hsh(floor(grid)))*(1.-smoothstep(.22,.39,length(fract(grid)-.5)));
  turf=mix(turf,vec3(.933,.302,.036),petal);
 }
 if(kind==4.)turf=vec3(.861,.91,.967)*(.78+.13*g+.198*f);
 vec3 a=mix(stone,turf,grassness);
 if(P.z>260.){
   float peak=smoothstep(3.,18.,P.y+g*4.)*step(100.,P.x);
   float crag=smoothstep(.13,.54,1.-n.y);
   a=mix(turf,vec3(.39,.418,.425)*(.66+.45*g+.32*j),crag);
   a=mix(a,vec3(.94,.965,1.)*(.84+.065*j+.146*f),peak*(1.-.59*crag));
   if(P.x<0.&&P.y>0.)a=mix(vec3(.35,.304,.295)*(.77+.27*g+.34*f),vec3(.94,.956,1.),smoothstep(26.,50.,P.y+6.*g)*step(3.5,kind));
 }
 float beach=smoothstep(10.8,13.2,-P.y);
 vec3 sand=vec3(.911,.785,.583)*(.61+.34*f+.35*j+.081*v);
 float wet=1.-smoothstep(-14.23,-13.64,P.y-.06*tide);
 a=mix(a,sand*(1.-.34*wet),beach*(.45+.55*grassness));
 vec2 cell=floor(p/14.);
 int layer=int(mod(cell.x,2.)+2.*mod(cell.y,2.));
 vec4 local=texture(soilTiles,vec3(fract(p/14.),float(layer)));
 float hd=(1.-smoothstep(4.,6.9,length(p-hero.xz)))*(1.-step(.1,length(cells[layer]-cell)));
 float amount=hd*mix(.42,1.,grassness);
 a*=1.+amount*((local.b-.75)*.32+(local.a-.47)*.29);
 float height=lum(a)+mix(.04,.15,grassness)*f;
 n=bumpNormal(n,height,.028);
 n=normalize(n+vec3(local.r-.5,0.,local.g-.5)*amount*.54);
 float sunlit=cover(P+.022*n)*person(P);
 float occlusion=1.-mask.g*.69;
 vec3 c=illuminate(a,n,sunlit,occlusion*occlusion);
 c*=1.-mask.g*.29;
 vec2 stepv=(p-hero.xz)*vec2(3.18,3.89);
 c*=1.-.55*focus*exp(-dot(stepv,stepv));
 vec3 view=normalize(cameraPosition-P);
 float glint=pow(max(0.,dot(view,reflect(-sun,n))),29.);
 c+=vec3(1.,.91,.7)*glint*(.082+.42*storm+.19*wet)*sunlit;
 c+=vec3(1.,.607,.233)*mask.b*(1.-day)*.84;
 c=mix(c,atmosphere(reflect(-view,n)),(.176*storm+.15*wet)*(1.-grassness*.51));
 gl_FragColor=vec4(finishColor(c),1.);
}`;
const seaFrag=`
uniform vec4 skiff;
void main(){
 vec2 p=P.xz;
 // The Japanese garden pond floors sit just below sea level.
 if(abs(p.x+232.)<7.1&&abs(p.y-752.5)<10.1)discard;
 if(length((p-vec2(-264.,702.5))/vec2(7.9,13.))<1.02||length((p-vec2(-280.,602.5))/vec2(3.91,4.64))<1.02)discard;
 vec2 r=p-skiff.xy;
 vec2 hull=vec2(dot(r,vec2(skiff.w,-skiff.z)),dot(r,skiff.zw));
 if(abs(hull.y)<1.96&&abs(hull.x)<.712*(1.-.982*pow(abs(hull.y)/2.26,2.29))) discard;
 vec3 v=normalize(cameraPosition-P);
 float a=noise(p*.113+tick*vec2(.007,.029)),b=noise(p*vec2(.16,.32)+tick*vec2(-.024,.055));
 float wave=.016*sin(dot(p,vec2(.844,3.893))+.99*tick)+.049*a+.026*b+.019*noise(p*.85-tick*.04);
 vec3 n=bumpNormal(vec3(0.,1.,0.),wave,.98);
 vec3 ray=reflect(-v,n);
 float f=pow(1.-max(0.,dot(v,n)),3.);
 vec3 sky=atmosphere(ray);
 vec4 mirror=mirrorVP*vec4(P,1.);
 vec2 uv=mirror.xy/mirror.w*.5+.5+vec2(n.x,n.z)*.068;
 vec3 reflectionColor=texture2D(reflection,clamp(uv,.002,.998)).rgb;
 vec3 reflected=mix(sky,reflectionColor,reflectionReady*.88);
 float dist=min(P.z-(70.+2.8*sin(P.x*.085)+1.1*sin(P.x*.27)),134.+2.4*sin(P.x*.11)-P.z);
 if(P.z<58.||P.z>145.||abs(P.x)>70.)dist=13.;
 vec3 deep=mix(vec3(.076,.632,.59),vec3(.021,.285,.447),smoothstep(0.,12.,dist));
 vec3 color=mix(deep*(.19+.84*day)*(.74+.43*a),reflected,.17+.676*f);
 if(cameraPosition.y<P.y-.035){
   float shafts=pow(.5+.5*sin(p.x*2.1+p.y*1.14+a*8.+tick*.36),7.);
   gl_FragColor=vec4(mix(vec3(.018,.227,.282),vec3(.38,.83,.82),abs(v.y)*.81+.12*shafts)*(.3+.7*day),1.);
   return;
 }
 // Ripples break the sun and reflected lanterns into narrow glints.
 float spark=pow(max(dot(ray,sun),0.),266.);
 float grazing=pow(max(dot(normalize(ray.xz+vec2(.0001)),normalize(sun.xz)),0.),32.);
 float path=pow(max(0.,1.-abs(ray.y-sun.y)),6.);
 color+=vec3(1.,.61,.28)*(.18+.51*dusk)*day*(1.-storm)*grazing*path*smoothstep(.46,.87,a+.21*b);
 if(P.z>65.&&P.z<140.&&abs(P.x)<65.){
  float glow=pow(max(0.,reflected.r-.45),2.)*(1.-.82*day);
  color+=vec3(1.,.51,.136)*glow*(.6+1.6*a);
 }
 color+=vec3(1.,.917,.72)*spark*(1.1+day)*(1.-storm);
 color+=vec3(.85,.92,1.)*(1.-smoothstep(.15,.75,abs(dist-.63+.25*sin(tick*2.)+.48*tide-.43*b)))*(.09+.28*day);
 gl_FragColor=vec4(haze(color,P-cameraPosition),1.);
}`;
export function environment(field){
 const uni=x=>({value:x}),u={};
 for(const [k,v] of Object.entries({
  day:1,storm:0,tick:0,kind:1,jet:1,tide:0,dusk:0,ringing:0,focus:1,shadowPitch:1/2048,reflectionReady:0,
  sun:new T.Vector3(-.8,.67,-.42).normalize(),hero:new T.Vector3(),shadowVP:new T.Matrix4(),actorVP:new T.Matrix4(),mirrorVP:new T.Matrix4(),
  skiff:new T.Vector4(-31,74.8,0,1),skyMap:null,surf:null,canopy:null,masonry:null,shadowTex:null,actorTex:null,detail:null,reflection:null,
  lawn:field,screen:new T.Vector2()
 }))u[k]=uni(v);
 let disposed=false;const textures=[],list=[];
 function shader(fragment,vs=vertex,opt={}){
  const m=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:(vs===vertex?shared:'')+fragment,side:T.DoubleSide,...opt});
  list.push(m);return m
 }
 const all={u,solid:shader(stone),plant:shader(foliage,vertex,{defines:{LEAF:1}}),ground:shader(ground),
   sea:shader(seaFrag),sky:shader('void main(){gl_FragColor=vec4(atmosphere(normalize(P-cameraPosition)),1.);}',vertex,{depthWrite:false,side:T.BackSide}),
   shade:shader('void main(){gl_FragColor=vec4(1.);}'),leafShade:shader(foliage.slice(0,foliage.indexOf('void main'))+'void main(){leaf();gl_FragColor=vec4(1.);}'),
   glow:shader(`uniform float day; varying vec4 matId; varying vec2 st; void main(){
    vec2 q=st-.5;float a=dot(q,q);
    float opacity=(1.-day*.992)*(.48*exp(-a*17.)+.65*exp(-a*122.));
    gl_FragColor=vec4(matId.rgb,opacity);
   }`, `attribute vec4 coat;varying vec2 st;varying vec4 matId;
    void main(){matId=coat;st=uv;vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    center.xy+=position.xy*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*center;}`,
    {transparent:true,blending:T.AdditiveBlending,depthWrite:false}),
   spray:shader('void main(){gl_FragColor=vec4(.64,.864,1.,.62);}',`uniform float tick;void main(){
    float t=fract(position.y+.82*tick),q=position.x;
    vec3 p=vec3(-22.,2.79,-36.)+vec3(cos(q)*t*1.883,2.43*t-4.57*t*t+.12*position.z,sin(q)*t*1.883);
    vec4 pos=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*pos;gl_PointSize=clamp(19./-pos.z,1.,5.);
    }`,{transparent:true,depthWrite:false})};
 async function read(name){
  const url=new URL(name,import.meta.url);url.searchParams.set('v','777');
  const res=await cachedFetch(url);if(!res.ok)throw Error('Campus material '+name);
  return res
 }
 async function load(slot,path){
  let t;
  if(slot==='detail'){
   const res=await read(path);
   const bytes=new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
   t=new T.DataTexture(bytes,4096,4096,T.RedFormat)
  }else{
   const img=await createImageBitmap(await (await read('materials/'+path+'.png')).blob(),{imageOrientation:'none',premultiplyAlpha:'none'});
   t=new T.Texture(img)
  }
  if(disposed){t.image?.close?.();t.dispose();return}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=slot==='surf'?8:4;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
  u[slot].value=t;textures.push(t);
 }
 all.ready=Promise.all([load('skyMap','sky'),load('surf','surface'),load('masonry','masonry'),load('canopy','canopy'),load('detail','relief4096.bin')]);
 all.dispose=()=>{disposed=true;for(const t of textures){t.image?.close?.();t.dispose()}for(const m of list)m.dispose();field.dispose()};
 return all
}
