import * as T from '../character/core/vendor/three/build/three.module.js';
import {rng,inside} from '../atelier/shore.js?v=777';
import {cachedFetch} from '../character/core/Algorithms/transfers.js?v=777';
// Each 14 m square has its own relief and wear. Keep four adjacent pages
// resident and use documented layer updates instead of re-uploading a whole atlas.
export function soil(u){
 const edge=896,bytes=edge*edge*4,data=new Uint8Array(bytes*4);
 const tex=new T.DataArrayTexture(data,edge,edge,4);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 u.soilTiles={value:tex};u.cells={value:Array.from({length:4},()=>new T.Vector2(999,999))};
 let closed=false,working=0;const target=new Map(),busy=new Set(),queue=[];
 const load=async(index,x,z)=>{
  const id=x+'_'+z;
  if(target.get(index)!==id||closed)return;
  working++;busy.add(id);
  try{
   const url=new URL('soil/'+id+'.bin?v=804',import.meta.url);
   const r=await cachedFetch(url);
   if(!r.ok)throw Error('Missing cell '+id);
   const packet=await r.arrayBuffer();
   const page=packet.byteLength===bytes?packet:await new Response(new Blob([packet]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   if(page.byteLength!==bytes)throw Error('Invalid cell '+id);
   if(!closed&&target.get(index)===id){
    data.set(new Uint8Array(page),index*bytes);u.cells.value[index].set(x,z);
    tex.addLayerUpdate(index);tex.needsUpdate=true
   }
  }catch(e){console.warn('Using base terrain',e)}
  finally{busy.delete(id);working--;pump()}
 };
 function pump(){while(queue.length&&working<2&&!closed)load(...queue.shift())}
 let prev='';
 return {tick(w){
   if(inside(w.x,w.z)||closed||Math.abs(w.x)>70||w.z>162||w.z< -82)return;
   const i=Math.round(w.x/14),j=Math.round(w.z/14),key=i+'/'+j;
   if(key===prev)return;prev=key;queue.length=0;
   for(const x of [i-1,i])for(const z of [j-1,j]){
    if(x< -5||x>4||z< -6||z>11||(z>=6&&z<=8&&x>=-2))continue;
    const index=(x&1)+2*(z&1),id=x+'_'+z;
    target.set(index,id);
    const spot=u.cells.value[index];
    if(!busy.has(id)&&(x!==spot.x||z!==spot.y))queue.push([index,x,z]);
   }
   queue.sort((a,b)=>Math.hypot(a[1]*14+7-w.x,a[2]*14+7-w.z)-Math.hypot(b[1]*14+7-w.x,b[2]*14+7-w.z));pump()
 },dispose(){closed=true;tex.dispose()}}
}
export function meadow(parent,u){
 const count=12160,g=new T.InstancedBufferGeometry(),random=rng(445),offset=[];
 g.setAttribute('position',new T.Float32BufferAttribute([-.006,0,0,.006,0,0,.002,.047,0,-.002,.047,0,.012,.079,0],3));
 g.setIndex([0,1,2,0,2,3,3,2,4]);
 for(let j=0;j<count;j++)offset.push(random(),random(),random(),random());
 g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(offset),4));g.instanceCount=count;
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:`
 uniform sampler2D lawn,shadowTex;uniform mat4 shadowVP;
 uniform vec3 hero;uniform float tick,kind,day;
 attribute vec4 seed;varying vec3 c;
 void main(){
  vec2 tile=floor((hero.xz+8.)/16.-seed.xy);
  vec2 p=(tile+seed.xy)*16.;
  float d=distance(hero.xz,p);
  vec4 mask=texture2D(lawn,(p+vec2(96.,88.))/vec2(192.,256.));
  float size=(1.-smoothstep(.13,.6,mask.r))*(1.-smoothstep(5.,8.,d))*(.35+seed.w*.8);
  float y=position.y*size;
  float a=6.28*seed.z;
  p+=vec2(cos(a),sin(a))*position.x+vec2(.38+.21*sin(tick*1.63+p.y+p.x*.7),.25)*y;
  vec4 mv=viewMatrix*vec4(p.x,y-.002,p.y,1.);
  gl_Position=projectionMatrix*mv;
  if(size<.08||abs(p.x)>65.||p.y>37.)gl_Position=vec4(-2.,2.,0.,1.);
  vec3 q=(shadowVP*vec4(p.x,.096,p.y,1.)).xyz*.5+.5;
  float light=step(q.z-.00035,texture2D(shadowTex,q.xy).r);
  c=mix(vec3(.115,.201,.036),vec3(.613,.712,.172),position.y*11.5+seed.z*.24);
  if(kind==3.)c=mix(c,vec3(.73,.57,.15),.43);
  c*=(.655+.36*light)*(.38+.62*day)*(1.-.43*mask.g);
 }`,fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
 const grass=new T.Mesh(g,material);grass.frustumCulled=false;parent.add(grass);
 return {tick(w){grass.visible=w.season!==4&&w.z<44&&!inside(w.x,w.z)},dispose(){g.dispose();material.dispose()}}
}
