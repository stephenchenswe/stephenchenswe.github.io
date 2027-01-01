import * as T from '../vendor/three/build/three.module.js';
// A garment draw reuses the original indexed surface, morph targets, skin weights
// and skeleton. The raster depth bias does not extrude any vertex.
export function knitwear(){
 let items=[],material;
 function remove(){for(const m of items)m.removeFromParent();items=[];material?.dispose();material=null}
 function wear(body,index,map,shoe){
  remove();if(index<0||!map)return;
  material=new T.MeshLambertMaterial({name:'Knit · fitted',map,side:T.FrontSide,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:0});
  material.customProgramCacheKey=()=> 'legwear777';
  material.onBeforeCompile=s=>{
    s.uniforms.styleId={value:index+2};s.uniforms.shoeFit={value:new T.Vector4().fromArray(shoe)};
    s.vertexShader='varying vec3 legBind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlegBind=position;');
    s.fragmentShader='varying vec3 legBind; uniform float styleId; uniform vec4 shoeFit;\n'+s.fragmentShader.replace('#include <map_fragment>',[
      'vec3 p=legBind;if(p.y>=.795)discard;',
      'if(shoeFit.x>0. && p.y<.32 && p.y+shoeFit.y<shoeFit.x+shoeFit.w*smoothstep(-.12,.003,p.z-shoeFit.z))discard;',
      'vec3 hosiery=texture2D(map,vMapUv,-.95).rgb;if(abs(hosiery.r-hosiery.b)>=.15)discard;',
      'vec3 charcoal=vec3(.009,.008,.013), ivory=vec3(.955,.945,.983);',
      'float white=1.-step(.4,abs(styleId-3.)*abs(styleId-5.));',
      'float h=.755-p.y;float bars=min(abs(h-.043),abs(h-.070));float aa=max(.00012,.42*fwidth(h));',
      'float stripe=step(3.5,styleId)*(1.-smoothstep(.0068-aa,.0068+aa,bars));',
      'vec3 albedo=mix(charcoal,ivory,mix(white,1.-white,stripe));',
      'float yarn=dot(hosiery,vec3(.333));vec2 course=vec2(atan(abs(p.x)-.065,p.z)*32.,p.y*510.);',
      'vec2 visible=1.-smoothstep(vec2(.22),vec2(.55),fwidth(course));',
      'float ribs=.021*cos(course.x*6.28318)*visible.x+.013*cos(course.y*6.28318)*visible.y;',
      'diffuseColor.rgb=albedo*clamp(.56+.54*yarn+ribs,.56,1.11);'
    ].join('\n'));
  };
  for(const host of body.groups.body){
    if(!host.isSkinnedMesh||!host.geometry.attributes.uv)continue;
    const v=host.geometry.attributes.position,idx=host.geometry.index;
    if(!idx?.array.some(i=>v.getY(i)<.795))continue;
    const mesh=new T.SkinnedMesh(host.geometry,material);
    mesh.name='Knit contact';mesh.bindMode=host.bindMode;mesh.bind(host.skeleton,host.bindMatrix);
    mesh.morphTargetInfluences=host.morphTargetInfluences;mesh.morphTargetDictionary=host.morphTargetDictionary;
    mesh.frustumCulled=false;mesh.renderOrder=host.renderOrder+1;host.add(mesh);items.push(mesh);
  }
 }
 return {wear,remove};
}
