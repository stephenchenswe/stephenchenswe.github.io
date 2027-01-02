import {T} from './craft.js';
export function weatherFX(group,u){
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
export function depthMap(size,width,near,far){
 const tex=new T.WebGLRenderTarget(size,size,{depthBuffer:true,depthTexture:new T.DepthTexture(size,size),minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const cam=new T.OrthographicCamera(-width,width,width,-width,near,far);
 return {tex,cam,aim(center,sun,d,uniform){
   cam.position.copy(center).addScaledVector(sun,d);cam.lookAt(center);cam.updateMatrixWorld();
   uniform.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 }}
}
