import * as T from './vendor/three/build/three.module.js';
import {floor,clear,trees} from '../../atelier/shore.js?v=777';
import {orbitUp} from './Algorithms/view.js?v=777';
const pi=Math.PI,tau=2*pi,rad=pi/180,V=(...p)=>new T.Vector3(...p),Y=V(0,1,0);
function weatherFX(group,u){
 function particles(rain){
  const count=rain?1540:126,geo=new T.BufferGeometry(),a=[];
  for(let i=0;i<count;i++){
    const p=[Math.random(),Math.random(),Math.random()];
    a.push(...p,0);if(rain)a.push(...p,1)
  }

  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,defines:{[rain?'DROPS':'FLECKS']:1},
   vertexShader:`uniform float tick,kind;uniform vec3 hero;varying float shade;
    void main(){
     vec3 off=position.xyz;
     #ifdef DROPS
       vec3 q=vec3((off.x-.5)*16.,fract(off.y-tick*.97)*8.7,(off.z-.5)*16.);
       q.x+=q.y*.102;
       q+=vec3(.019,.187,0.)*position.w;
     #else
       vec3 q=vec3((off.x-.5)*17.+sin(tick*.69+off.y*20.),fract(off.y-tick*.052)*8.,(off.z-.5)*17.);
     #endif
     vec4 mv=viewMatrix*vec4(q+hero,1.);
     gl_Position=projectionMatrix*mv;gl_PointSize=clamp(21./max(1.,-mv.z),1.,9.);
     shade=smoothstep(.7,2.8,-mv.z)*(.42+.5*off.z);
    }`,
   fragmentShader:`uniform float storm,kind;varying float shade;
   void main(){
     #ifdef DROPS
      gl_FragColor=vec4(.773,.881,1.,shade*storm*.51);
     #else
      vec3 a=kind==1.?vec3(1.,.584,.75):kind==3.?vec3(1.,.555,.139):vec3(1.);
      gl_FragColor=vec4(a,shade*(1.-smoothstep(.18,.47,length(gl_PointCoord-.5))));
     #endif
   }`});
  // Three supplies position as a vec3. Keep the endpoint flag in a separate attribute.
  const xyz=[],flags=[];for(let j=0;j<a.length;j+=4){xyz.push(...a.slice(j,j+3));flags.push(a[j+3])}
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('endFlag',new T.Float32BufferAttribute(flags,1));
  m.vertexShader='attribute float endFlag;\n'+m.vertexShader.replace('position.w','endFlag');
  const o=rain?new T.LineSegments(geo,m):new T.Points(geo,m);group.add(o);o.frustumCulled=false;o.renderOrder=30;return o
 }
 const rain=particles(true),air=particles(false);
 return {update(w,r){rain.visible=!r.indoor&&r.rain>.003;air.visible=!r.indoor&&w.season!==2&&w.z<27&&r.rain<.08&&!w.reduced},dispose(){for(const o of [rain,air]){o.material.dispose();o.geometry.dispose()}}}
}
import {gardens} from '../../gardens/scene.js';
import {landscape,terrainGroup} from '../../world/terrain.js';
import {environment} from '../../world/light.js';
import {soil,meadow} from '../../world/meadow.js';
import {college} from '../../world/college.js';
import {fitting} from '../../world/fitting.js';
import {sea} from '../../atelier/shore.js?v=777';
const S=T.MathUtils.smoothstep;
function depthMap(size,width,near,far){
 const tex=new T.WebGLRenderTarget(size,size,{depthBuffer:true,depthTexture:new T.DepthTexture(size,size),minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const cam=new T.OrthographicCamera(-width,width,width,-width,near,far);
 return {tex,cam,aim(center,sun,d,uniform){
   cam.position.copy(center).addScaledVector(sun,d);cam.lookAt(center);cam.updateMatrixWorld();
   uniform.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 }}
}
export function seaside(scene,renderer,turn,key,soft,rim){
 const outer=new T.Group(),group=new T.Group(),campus=new T.Group(),camera=new T.PerspectiveCamera(54,1,.067,1690);
 scene.add(outer);outer.add(group);group.add(campus);
 const materials=environment(landscape()),{u}=materials,units=college(campus,materials),ground=terrainGroup(group,materials.ground),booth=fitting(outer);
 const park=gardens(group,campus,materials,renderer,scene),pages=soil(u),blades=meadow(group,u);
 const fx=weatherFX(group,u),dome=new T.Mesh(new T.SphereGeometry(1620,44,24),materials.sky);
 dome.renderOrder=3;dome.frustumCulled=false;group.add(dome);
 const water=new T.Mesh(new T.PlaneGeometry(6900,5400),materials.sea);
 water.rotation.x=-pi/2;water.position.set(55,sea,102);group.add(water);
 const echo=new T.WebGLRenderTarget(768,432,{minFilter:T.LinearFilter}),mirror=camera.clone();
 const size=Math.min(renderer.capabilities.maxTextureSize,3072),staticDepth=depthMap(size,69,.1,260);
 const actor=depthMap(512,2.85,.1,15),depth=new T.MeshDepthMaterial({side:T.DoubleSide});
 u.shadowPitch.value=1/size;
 let counter=0,shift=0,jump=0,ready=false,lastPhase=-100,old=V(900,0,0),lastMirror=V(0,900,0),oldDir=V(),oldSeason,refresh=true,refreshedAt=-10;
 function shadows(w){
  // One cached depth pass for the masonry and trees, a separate near pass
  // for the moving skinned character. Transparent foliage casts cutout shadows.
  const center=u.hero.value;
  if(ready&&(old.distanceTo(center)>17||oldSeason!==w.season||lastPhase<0||(!w.frozen&&Math.abs(lastPhase-solar)>.023))){
   const hidden=[],extra=[];
   // Only stationary opaque batches join the cached architecture depth pass.
   for(const wing of [park.east,park.west])if(wing.visible){
    for(const o of wing.children)if(o.isInstancedMesh&&o.material===materials.solid){
      extra.push([o,wing])
    }
   }
   for(const [o] of extra)campus.add(o);
   for(const b of campus.children){
    if(b.material===materials.solid)b.material=materials.shade;
    else if(b.material===materials.plant)b.material=materials.leafShade;
    else if(b.visible){hidden.push(b);b.visible=false}
   }
   u.shadowTex.value=null;
   staticDepth.aim(center,u.sun.value,114,u.shadowVP);
   renderer.setRenderTarget(staticDepth.tex);renderer.render(campus,staticDepth.cam);
   renderer.setRenderTarget(null);
   for(const b of campus.children){
    if(b.material===materials.shade)b.material=materials.solid;
    else if(b.material===materials.leafShade)b.material=materials.plant
   }
   for(const b of hidden)b.visible=true;
   for(const [o,g] of extra)g.add(o);
   u.shadowTex.value=staticDepth.tex.depthTexture;
   old.copy(center);lastPhase=solar;oldSeason=w.season
  }
  if(turn.visible&&w.panorama){
   actor.aim(center.clone().addScaledVector(Y,.85),u.sun.value,7,u.actorVP);
   outer.visible=false;scene.overrideMaterial=depth;
   try{renderer.setRenderTarget(actor.tex);renderer.render(scene,actor.cam)}
   finally{scene.overrideMaterial=null;outer.visible=true;renderer.setRenderTarget(null)}
   u.actorTex.value=actor.tex.depthTexture;
  }
 }
 function surface(w){
  const active=w.panorama&&ready&&!w.subsea&&(w.z>53||Math.abs(w.x)>62||w.z< -50||w.z>27&&Math.cos(w.az)<.2);
  water.visible=active;
  if(!active)return;
  const dir=camera.getWorldDirection(V());
  if(!refresh&&oldDir.distanceTo(dir)<.001&&lastMirror.distanceTo(camera.position)<.015&&Math.abs(refreshedAt-u.tick.value)<.55)return;
  oldDir.copy(dir);lastMirror.copy(camera.position);
  mirror.copy(camera);mirror.position.y=water.position.y*2-camera.position.y;
  mirror.up.y*=-1;dir.y*=-1;mirror.lookAt(mirror.position.clone().add(dir));mirror.updateMatrixWorld();
  u.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  water.visible=false;u.reflection.value=null;
  // Remove the underwater part of the reflected terrain from the mirror.
  const temp=ground.chunks.map(b=>b.visible);
  ground.chunks.forEach(b=>b.visible=false);
  dome.position.copy(mirror.position);
  try{renderer.setRenderTarget(echo);renderer.render(group,mirror)}
  finally{renderer.setRenderTarget(null);water.visible=true;dome.position.copy(camera.position);ground.chunks.forEach((b,i)=>b.visible=temp[i])}
  u.reflection.value=echo.texture;u.reflectionReady.value=1;
  refresh=false;refreshedAt=u.tick.value
 }
 let alive=true,solar=0,lastClock=0;
 return {place:park.place,group:outer,units,ready:Promise.all([materials.ready,park.ready]).then(()=>{ready=true;return true}).catch(e=>{console.error('Campus textures',e);return false}),
  get loaded(){return ready},
  draw(w){if(!alive||!group.visible)return;shadows(w);park.shade(w);surface(w)},
  update(p,elev,roll,center,rain){
   const w=p.coast,{x,z,az=0,season,panorama,fit,cx,cy,reduced}=w,{time,rain:wet}=rain;
   this.height=(w.rideY??floor(x,z,season))+(w.hopHeight||0);
   group.visible=!w.backdrop;pages.tick(w);blades.tick(w);units.update(w,p.dt||0);fx.update(w,w.subsea||w.roofed?{...rain,indoor:true}:rain);booth.update(w);
   if(!w.frozen)solar+=Math.max(0,time-lastClock);
   lastClock=time;
   const t=solar/336+.144;
   if(jump!==(w.sunJump??w.jump)){shift=(Math.sin(tau*(t+shift))>.148?.69:.155)-t;jump=w.sunJump??w.jump;lastPhase=-100;refresh=true}
   const phase=tau*(t+shift),e=Math.sin(phase),bright=S(e,-.173,.365),warm=Math.exp(-43*(e-.156)**2);
   const beach=S(z,36,122);
   u.sun.value.set(-Math.cos(phase)*(1.02-beach*2.15),.126+.772*Math.abs(e),-.67).normalize();
   u.day.value=bright;u.dusk.value=warm;
   u.hero.value.set(x,this.height,z);u.storm.value=wet;u.tick.value=reduced?0:time;u.tide.value=Math.sin(tau*time/46);u.kind.value=season;
   u.focus.value=panorama&&!w.first?1:0;water.position.y=sea+u.tide.value*.064;
   key.position.copy(u.sun.value).multiplyScalar(6);
   const a=panorama?bright:1;
   // Sample direct sky access at body height for the avatar light.
   let trans=1;
   if(panorama&&z<36){
    for(const [px,pz,h] of trees){
     const dx=x-px,dz=z-pz;
     if(Math.abs(dx)>21||Math.abs(dz)>21)continue;
     const k=(h*.71-1)/u.sun.value.y;
     trans=Math.min(trans,.43+.57*S(Math.hypot(dx+u.sun.value.x*k,dz+u.sun.value.z*k),.18*h,.54*h))
    }
   }
   key.color.setRGB(1,.94-.35*warm,.86-.52*warm).lerp(new T.Color(0xb2d2ff),1-a);
   key.intensity=(.4+1.27*a)*trans*(1-wet*.65)*(rain.indoor&&panorama?.45:1)*p.lighting;
   soft.intensity=(.4+.81*a)*p.lighting;rim.intensity=(.29+.54*a)*p.lighting;
   rim.position.set(1.9,3.7,2.45);
   const aspect=p.w/p.h,first=false,zoom=p.inspection||1;
   park.update(w,time);u.skiff.value.set(w.boat?.x??-31,w.boat?.z??74.8,Math.sin(w.boat?.angle||0),Math.cos(w.boat?.angle||0));
   const angle=T.MathUtils.clamp(panorama?(w.followPitch??3)+6+(w.cameraTilt||0):elev,panorama?-20:-8,panorama?20:10)*rad;
   camera.aspect=aspect;
   camera.fov=panorama?(first?69:Math.max(55,69-aspect*4.7)):35;
   const baseDistance=panorama?Math.max(3.41,1.6/aspect):4.03;
   if(!panorama)camera.fov=2*Math.atan(1.36/(fit||1)/baseDistance)/rad;
   const aimY=this.height+(w.eyeLift||0)+(first?1.565:panorama?1.11:1.032);
   const target=V(x,aimY,z),offset=V(Math.cos(angle)*Math.sin(az),Math.sin(angle),Math.cos(angle)*Math.cos(az));
   if(first){
    camera.position.copy(target);target.sub(offset)
   }else{
    let d=Math.max(1.65,(w.travelDistance??baseDistance)*(panorama?w.range||1:1));
    if(panorama){target.x+=.265*Math.cos(az);target.z-=.265*Math.sin(az);target.y-=(w.hopHeight||0)*.8}
    camera.near=.067;
    if(panorama&&(!w.freeLens||w.gallery)&&!w.onWater&&!w.inCabin)for(let j=.13;j<d;j+=.095){
     const px=x+offset.x*j,pz=z+offset.z*j;
     if((!w.door&&Math.abs(px)<1.5&&Math.abs(pz-38)<.2)||!clear(px,pz,season,.085)||aimY+offset.y*j<floor(px,pz)+.15){d=Math.max(1.72,j-.125);camera.near=Math.max(.067,Math.min(d-.57,d-j+.18));break}
    }
    if(w.onWater&&w.poolBounds){
     const [cx,cz,rx,rz,,,oval]=w.poolBounds;
     for(let j=.12;j<d;j+=.12){
      const X=(target.x+offset.x*j-cx)/(rx-.23),Z=(target.z+offset.z*j-cz)/(rz-.23);
      if(oval?X*X+Z*Z>1:Math.max(Math.abs(X),Math.abs(Z))>1){
       d=Math.max(1.78,j-.12);camera.near=Math.max(.067,Math.min(d-.56,d-j+.29));break
      }
     }
    }
    camera.position.copy(target).addScaledVector(offset,d);
    
   }
   if(w.diveDepth>.15){
    camera.position.y=T.MathUtils.clamp(camera.position.y,this.height-.18,this.height+.25);
    target.y=this.height+.085
   }else if(w.panorama&&!w.subsea&&!first&&!w.onWater&&!w.inCabin){
    const minY=park.cameraFloor(camera.position,w);camera.position.y=Math.max(camera.position.y,minY);
   }
   camera.up.set(...orbitUp(angle/rad,panorama?0:roll)).applyAxisAngle(Y,az);camera.lookAt(target);
   camera.zoom=zoom;camera.updateProjectionMatrix();
   camera.projectionMatrix.elements[8]+=1-2*(cx??.5)+(p.centerX||0)*zoom;
   camera.projectionMatrix.elements[9]+=2*(cy??.5)-1+(panorama?(first?.07:.234):0)+(p.centerY||0)*zoom;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld(true);
   dome.position.copy(camera.position);this.hideHero=false;counter++;
   return camera
  },dispose(){
   alive=false;park.dispose();pages.dispose();blades.dispose();fx.dispose();ground.dispose();units.dispose();booth.dispose();materials.dispose();
   dome.geometry.dispose();water.geometry.dispose();staticDepth.tex.dispose();actor.tex.dispose();echo.dispose();depth.dispose();outer.removeFromParent()
  }
 }
}
