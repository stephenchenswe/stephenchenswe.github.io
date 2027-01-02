import {T,seed,lamp} from '../gardens/craft.js';
import {plankY,sea} from '../gardens/plan.js';
import {beacons} from './layout.js';
import {land} from '../atelier/shore.js?v=777';
export function lanterns(parent,k,u){
 const rng=seed(30317),points=[],params=[];
 const light=(x,y,z,phase,size,pinned)=>{points.push(x,y,z);params.push(phase,size,pinned)};
 for(const [x,z,s] of beacons){
  const y=plankY(z,x);
  lamp(k,x,y,z,s);light(x,y+3.26*s,z,rng()*6.28,.91,1)
 }
 for(let i=0;i<290;i++){
  const x=-52+98*rng(),z=rng()<.5?73+9*rng():124+6*rng();
  if(land(x,z)>sea-.2||Math.abs(x+42)<3.8)continue;
  light(x,sea+.46+rng()**2*3.9,z,6.28*rng(),.14+.27*rng(),0)
 }
 const stars=new T.BufferGeometry();
 stars.setAttribute('position',new T.Float32BufferAttribute(points,3));
 stars.setAttribute('spark',new T.Float32BufferAttribute(params,3));
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tick:u.tick,day:u.day,storm:u.storm},
  vertexShader:`attribute vec3 spark;uniform float tick,day,storm;
   varying float glow;
   void main(){
    float f=spark.x,t=tick*(.48+.08*cos(f*6.))+f;
    vec3 p=position+(1.-spark.z)*vec3(sin(t)*.76,.28*sin(1.84*t),.86*cos(t));
    vec4 eye=modelViewMatrix*vec4(p,1.);
    float d=max(.02,-eye.z);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(spark.y*672./d,2.4,119.);
    glow=(1.-.91*day)*(.46+.51*spark.z+.31*sin(2.71*t)*(1.-spark.z))*(1.-storm*.69)*smoothstep(.7,3.4,d)*(1.-smoothstep(45.,95.,d));
   }`,
  fragmentShader:`varying float glow;
   void main(){
    vec2 delta=gl_PointCoord-.5;float d=dot(delta,delta);
    float b=exp(-d*23.)*.32+exp(-d*122.)*.57+exp(-d*839.)*1.7;
    gl_FragColor=vec4(mix(vec3(1.,.45,.098),vec3(1.,.96,.61),exp(-d*135.)),glow*b);
   }`
 });
 const field=new T.Points(stars,material);field.renderOrder=10;parent.add(field);
}
