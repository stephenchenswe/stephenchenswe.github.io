import {T,mesh} from './craft.js';
export function glow(g,x,y,z,w,c=0xffb556,h=w){
 let m=new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 uniforms:{color:{value:new T.Color(c)},size:{value:new T.Vector2(w,h)}},
 vertexShader:'varying vec2 f; uniform vec2 size; void main(){f=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*size;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec2 f;uniform vec3 color;void main(){float r=length(f);gl_FragColor=vec4(color,.38*exp(-8.*r)*(1.-smoothstep(.25,.5,r)));}'});
 const s=mesh(g,new T.PlaneGeometry(),m,x,y,z);s.renderOrder=5
}
