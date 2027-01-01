import * as T from './vendor/three/build/three.module.js';
import {inside} from '../../atelier/shore.js?v=777';
const V=(...p)=>new T.Vector3(...p),ease=T.MathUtils.smoothstep,tau=2*Math.PI,Y=V(0,1,0);
export function climate(){
 let epoch,last,override,rain=0,progress=0;
 return p=>{
  const w=p.coast;
  if(!w){progress=0;epoch=undefined;override=null;rain=0;last=0;return null}
  const now=p.breathTime??p.t;epoch??=now;
  const time=now-epoch,season=time%310,indoor=inside(w.x,w.z);
  const dt=Math.min(.25,Math.max(0,p.dt||0)),forced=w.storm||0;
  if(forced!==(last??0)){override={wet:override&&time<override.until?!override.wet:rain<.5,until:Infinity};last=forced}
  const manual=override&&time<override.until,wet=manual?override.wet:false;
  rain=T.MathUtils.clamp(rain+(wet?dt:-dt)/(manual?1.35:4.7),0,1);
  const wanted=!indoor&&wet&&w.panorama&&!p.state&&p.action==='idle';
  progress=w.panorama?T.MathUtils.clamp(progress+(wanted?dt/3.52:-dt/2.81),0,1):0;
  const u=progress,grasp=ease(u,.006,.152),rod=ease(u,.19,.328),push=ease(u,.425,.698),lower=ease(u,.32,.426)*(1-ease(u,.723,.886)),lift=ease(u,.695,.99);
  const dir=V((.104-.19*Math.sin(tau*u*2)*(1-rod))*(1-lift),1,(.442-.292*push-.293*lift+.32*Math.sin(u*25)*(1-rod))*(1-lift)).normalize();
  const grip=V(-.227+.149*rod-.082*lift,1.06+.15*Math.sin(u*17)*(1-rod)+.137*lift,.283+.018*rod-.081*lift);
  return {indoor,rain,u,grasp,rod,push,lower,lift,dir,grip,runner:.158+.367*push,wet,time};
 }
}
export function rainGear(turn){
 const root=new T.Group();turn.add(root);
 const bone=new T.MeshStandardMaterial({color:0x191c24,metalness:.4,roughness:.4}),white=new T.MeshStandardMaterial({color:0xffffff}),gold=new T.MeshBasicMaterial({color:0xffdf9e});
 const cloth=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 p;varying vec2 st;void main(){st=uv;vec4 a=modelMatrix*vec4(position,1.);p=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}`,
  fragmentShader:`varying vec3 p;varying vec2 st;
  void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p))),v=normalize(cameraPosition-p);
   float f=pow(1.-abs(dot(n,v)),2.);float sheen=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.4,.65,.53)))),12.);
   vec2 a=st*vec2(15.,31.);vec2 c=floor(a);float k=fract(sin(dot(c,vec2(19.,76.)))*625.4);
   float drop=step(.72,k)*(1.-smoothstep(.048,.086,distance(fract(a),vec2(k*.7,.5))));
   gl_FragColor=vec4(.89+sheen,.966,1.,.13+.37*f+.26*sheen+.51*drop+step(.985,st.y)*.49);
  }`});
 function add(g,m){const a=new T.Mesh(g,m);root.add(a);return a}
 const strut=new T.CylinderGeometry(1,1,1,9);
 function beam(o,a,b,r){
  const d=b.clone().sub(a);
  o.scale.set(r,d.length(),r);o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(Y,d.normalize())
 }
 const shaft=add(strut,bone),wand=add(strut,white),cap=add(new T.OctahedronGeometry(.044),gold);
 const arc=new T.CatmullRomCurve3([V(0,.044,0),V(0,-.119,0),V(.018,-.166,0),V(.065,-.187,0),V(.115,-.161,0),V(.123,-.109,0)]);
 const hook=add(new T.TubeGeometry(arc,28,.014,9,false),white),slider=add(new T.CylinderGeometry(.017,.021,.078,12),white);
 const spokes=Array.from({length:10},()=>Array.from({length:7},()=>add(strut,bone)));
 const flashes=Array.from({length:17},()=>add(cap.geometry,gold));
 const geo=new T.PlaneGeometry(1,1,40,6),pos=geo.attributes.position;
 const cover=add(geo,cloth);cover.renderOrder=25;cover.frustumCulled=false;
 const axis=(a,r,y)=>V(Math.sin(a)*r,y,Math.cos(a)*r);
 return {update(w,body){
   root.visible=!!w?.u&&!!body.joints.rainGrip;if(!root.visible)return;
   const {rod,push,u,dir,runner}=w;
   root.position.copy(body.joints.rainGrip);root.position.x += 0.023;root.position.y += 0.035;root.position.z -= 0.010;root.quaternion.setFromUnitVectors(Y, dir);
   const reach=.323+.69*rod;
   beam(shaft,V(),V(0,reach,0),.008);beam(wand,V(0,-.064,0),V(0,.32,0),.011);wand.visible=rod<.92;
   cap.position.y=reach;cap.scale.setScalar(1-.81*rod);
   hook.scale.setScalar(.025+.975*rod);slider.position.y=runner;slider.visible=rod>.85;
   flashes.forEach((o,i)=>{const k=(.6+.4*Math.sin(i*12.34))*Math.sin(Math.PI*ease(u,.055,.427));o.position.copy(axis(33*u+i*2.37,k*.21,reach-k*(i%5)/10));o.scale.setScalar(k*.33)});
   cover.visible=rod>.04;
   for(let i=0;i<=40;i++){
    const a=i*tau/40;
    let last=V(0,reach-.037,0);
    for(let j=0;j<=6;j++){
     const t=j/6,scallop=.022*Math.sin(Math.PI*(i%4)/4);
     const p=axis(a,(.038+.701*push-scallop*push)*rod*t,reach-.037-rod*t*(.73*(1-push)+push*(.07+.196*t+scallop)));
     pos.setXYZ((6-j)*41+i,...p.toArray());
     if(i%4===0&&i<40&&j){
       const set=spokes[i/4];beam(set[j-1],last,p,.0036*rod);if(j===3)beam(set[6],V(0,runner,0),p,.003*rod);
     }
     last=p;
    }
   }
   pos.needsUpdate=true;
  },dispose(){const all=new Set();root.traverse(o=>{if(o.geometry){all.add(o.geometry);all.add(o.material)}});for(const x of all)x.dispose();root.removeFromParent()}};
}
