import {fitSprings} from './dynamics.js';
import {skull,fitHair,makeLining,handSpace} from './fit.js';
import * as T from '../vendor/three/build/three.module.js';
import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {VRMLoaderPlugin,VRMUtils} from '../vendor/three-vrm/three-vrm.module.js';
import {member,native,canWear,piecesByTab,palette} from '../../../atelier/faculty.js';
import {assetBytes,releaseBytes} from '../Algorithms/assets.js?v=193';
import {tuneSurfaces} from '../Algorithms/wardrobe.js?v=193';
import {createPose} from '../Animation/pose.js?v=193';
import {expressionTrack} from '../Animation/expression.js';
import {rigMotion,protectSkeleton} from './secondary.js';

const file=name=>new URL('../../extensions/Faculty/'+name,import.meta.url);
const mats=mesh=>Array.isArray(mesh.material)?mesh.material:[mesh.material];
const clamp=T.MathUtils.clamp,V=()=>new T.Vector3();
// Keep the scalp, frames and detachable clothing independent even when
// an exporter has merged multiple regions into one indexed primitive.
const roles=['face','hair','body','frames','earTufts','brush','top','bottom','shoes','tie'];
function classify(o,profile){
  const m=mats(o)[0]?.name||'',g=o.geometry;
  if(profile.id==='college-fellow'){
    if(/stocking/i.test(m))o.userData.hosiery=true;
    if(/Skirt|Lace/.test(m))return 'bottom';
    if(/Loafer/.test(m))return 'shoes';
    if(/Sweater|Robe/.test(m))return 'top';
    if(/Tie_/.test(m))return 'tie';
  }
  if(/Glasses/i.test(m))return 'frames';
  if(/FoxTail/.test(m))return 'brush';
  if(profile.id==='department-chair'&&/HAIR_0[3456]\b/.test(m))return 'earTufts';
  if(profile.id==='program-director'&&/HAIR_0[3456]\b/.test(m))return 'earTufts';
  if(Number.isInteger(g.userData.saviHair)||/hair/i.test(m)||/^Hair/i.test(o.name))return 'hair';
  if(/^Face/i.test(o.name)||/EyeIris|FaceMouth/.test(m))return 'face';
  if(profile.id==='scholar'||/SKIN|Hands_Soft/.test(m))return 'body';
  if(/Shoes/.test(m))return 'shoes';
  if(/Accessory_Tie/i.test(m))return 'tie';
  if(/Bottoms/i.test(m))return 'bottom';
  if(/Onepiece|Tops|_CLOTH/.test(m))return 'top';
  return 'body';
}
function partition(root,profile,baseMeshes){
  const groups=Object.fromEntries(roles.map(k=>[k,[]])),meshes=[];
  if(baseMeshes)meshes.push(...baseMeshes);else root.traverse(x=>{if(x.isMesh)meshes.push(x)});
  function tag(o,k){o.userData.layer=k;groups[k].push(o)}
  for(const o of meshes){
    const key=classify(o,profile),g=o.geometry,p=g.attributes.position,idx=g.index?.array;
    const isSkin=/Body_.*SKIN/.test(mats(o)[0]?.name||'');
    const combined=profile.sex==='m'&&key==='bottom';
    if(baseMeshes||!idx||(!isSkin&&!combined)){tag(o,key);continue}
    const split=new Map();
    for(let n=0;n<idx.length;n+=3){
      const i=idx[n],j=idx[n+1],k=idx[n+2],y=(p.getY(i)+p.getY(j)+p.getY(k))/3;
      const part=combined?(y>profile.height*.603?'top':y<.152?'shoes':'bottom'):
        (y>profile.height-(profile.sex==='m'?.055:.006)?'face':'body');
      if(!split.has(part))split.set(part,[]);
      split.get(part).push(i,j,k);
    }
    let first=true;
    for(const [part,indices] of split){
      const partMesh=first?o:o.clone(false);
      if(!first){partMesh.geometry=g.clone();o.parent.add(partMesh)}
      first=false;
      const geo=partMesh.geometry;geo.setIndex(indices);geo.setDrawRange(0,indices.length);
      for(const group of geo.groups)group.count=indices.length;
      tag(partMesh,part);
    }
  }
  return groups;
}
function measure(vrm,root){
  const h=vrm.humanoid,point=k=>h.getNormalizedBoneNode(k)?.getWorldPosition(V())||V();
  root.updateMatrixWorld(true);
  const head=point('head'),hip=point('hips'),arm=point('leftUpperArm'),wrist=point('leftHand');
  return {head,hip,arm,wrist};
}
function retint(e,choice,baseTone){
  const now=palette[choice]||baseTone;
  const original=e.profile.tone||'f8e6d8';
  const ratio=new T.Color('#'+(now||original)),src=new T.Color('#'+original);ratio.setRGB(ratio.r/src.r,ratio.g/src.g,ratio.b/src.b);
  for(const o of [...e.groups.body,...e.groups.face]){
    for(const m of mats(o)){
      if(!m?.color||m.isOutline||!/Face_.*SKIN|Body_.*SKIN|Hands_Soft|Face_Reference/.test(m.name))continue;
      m.userData.studioBase??=m.color.toArray();
      m.color.fromArray(m.userData.studioBase);
      if(choice!=='research-assistant'||!m.userData.referenceSkin)m.color.multiply(ratio);
    }
  }
}
function trimCap(e,hat,face){
  const crown=['graduate','doctoral'].includes(hat);
  const source=e.profile.height||1.54;
  const width=face.profile.id==='scholar'&&e!==face?1.105:e!==face?1.042:1;
  const state=Number(crown)+'/'+width;
  if(e.cap===state)return;
  e.cap=state;
  for(const o of e.groups.hair){
    if(e.profile.id==='scholar')continue;
    const p=o.geometry.attributes.position,idx=o.geometry.index;
    if(!p||!idx)continue;
    e.originals??=new Map();
    if(!e.originals.has(p))e.originals.set(p,p.array.slice());
    const base=e.originals.get(p);
    for(const i of new Set(idx.array)){
      const x=base[i*3],y=base[i*3+1],z=base[i*3+2],u=y-source;
      const f=crown?T.MathUtils.smoothstep(u,.073,.18):0;
      const blond=e.profile.id==='graduate-student';
      const s=1+(width-1)*T.MathUtils.smoothstep(u,-.17,.015)+(blond?.051*T.MathUtils.smoothstep(u,.005,.134):0);
      p.setXYZ(i,x*s*(1-f*.145),y+(blond?.008*T.MathUtils.smoothstep(u,.04,.165):0)-f*Math.max(0,u-.117)*.77,z*s*(1-f*.112));
    }
    p.needsUpdate=true;
  }
}
async function skinMap(part){
  const r=await fetch(file(part+'.webp'));
  if(!r.ok)throw Error('Skin texture unavailable');
  let t;
  if(typeof createImageBitmap==='function'){
    t=new T.Texture(await createImageBitmap(await r.blob(),{colorSpaceConversion:'none'}));
  }else t=await new T.TextureLoader().loadAsync(file(part+'.webp').href);
  t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.needsUpdate=true;return t;
}
// Retain the original alpha mask, lashes, makeup and UV seams. Only light
// skin texels receive reference albedo. Do not repaint gloves or tights.
function complexion(m,ref,amount,face,aligned=true,extra=false){
  if(!m.isMToonMaterial||m.isOutline||!m.map||m.userData.referenceSkin)return;
  m.userData.referenceSkin=true;
  const old=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey();
  const sample=new T.Color(face?0xffe5d3:0xf3ceb8);
  m.customProgramCacheKey=()=>key+'-skin-193-'+[face,aligned,extra].map(Number).join('');
  m.onBeforeCompile=(shader,r)=>{
    old(shader,r);
    shader.uniforms.showBare=amount.bare;
    shader.vertexShader='varying float skinHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skinHeight=position.y;');
    shader.uniforms.refSkin=ref;shader.uniforms.matchTone=amount;shader.uniforms.baseSample={value:sample};
    shader.fragmentShader=`varying float skinHeight;uniform float showBare;uniform sampler2D refSkin;uniform float matchTone;uniform vec3 baseSample;
      vec4 recolorSkin(vec4 base, vec2 st){
        if(showBare>.5 && skinHeight<.91 && base.a>.03){
          vec3 leg=texture2D(refSkin,vec2(clamp(st.x,.014,.986),.527)).rgb;
          if(leg.r<.48 || leg.r-leg.b<.042)leg=baseSample;
          return vec4(mix(leg,baseSample,.6),base.a);
        }
        if(matchTone<.001||base.a<.25)return base;
        vec4 tex=texture2D(refSkin,st);
        if(matchTone>1.5){
          float region=smoothstep(.28,.76,base.r)*smoothstep(.10,.36,base.g)
              *smoothstep(.025,.13,base.r-base.b)*(1.-smoothstep(.42,.74,base.r-base.g));
          float valid=tex.a*smoothstep(.28,.7,tex.r)*smoothstep(.1,.35,tex.g)*smoothstep(.015,.11,tex.r-tex.b);
          vec3 mapped=baseSample*clamp(base.r/.94,.72,1.06);
          ${aligned?'mapped=mix(mapped,tex.rgb,valid*.86);':''}
          return vec4(mix(base.rgb,mapped,region),base.a);
        }
        ${extra?'return base;':''}
        float mask=smoothstep(.41,.86,base.r)*smoothstep(.12,.42,base.g)
           *smoothstep(.35,.76,tex.r)*smoothstep(.16,.51,tex.g)*tex.a;
        vec3 warm=mix(vec3(1.,.818,.755),tex.rgb,.74);
        float detail=clamp(base.r/.94,.76,1.08);
        base.rgb=mix(base.rgb,warm*detail,matchTone*mask*${face?'.42':'.65'});
        return base;
      }\n`+shader.fragmentShader
        .replace('texture2D( map, mapUv )','recolorSkin(texture2D( map, mapUv ),mapUv)')
        .replace('texture2D( shadeMultiplyTexture, shadeMultiplyTextureUv )','recolorSkin(texture2D( shadeMultiplyTexture, shadeMultiplyTextureUv ),shadeMultiplyTextureUv)');
  };m.needsUpdate=true;
}
function earMotion(e,p){
  e.elapsed=(e.elapsed||0)+Math.min(.06,p.dt||0);
  const lean=.035*Math.sin(2.8*e.elapsed)+.092*Math.sin(6*e.elapsed)*Math.pow(Math.max(0,Math.cos(e.elapsed*1.14)),10)+.025*clamp(p.slide||0,-1,1);
  for(const o of e.groups.earTufts){
    const g=o.geometry,a=g.attributes.position;
    if(!o.userData.tuft){
      const ids=[...new Set(g.index.array)];
      o.userData.tuft=ids.map(i=>[i,a.getX(i),a.getY(i),a.getZ(i)]);
    }
    for(const [i,x,y,z] of o.userData.tuft){
      const h=Math.max(0,y-1.725);
      a.setXYZ(i,x+Math.sign(x)*h*lean,y-h*lean*lean*.5,z+lean*h*.64);
    }
    a.needsUpdate=true;
  }
}
function samplerFor(vrm,meshes){
  const nodes=new Set();vrm.humanoid.getRawBoneNode('leftHand')?.traverse(o=>nodes.add(o));
  const samples=[];
  for(const mesh of meshes){
    const p=mesh.geometry.attributes;
    if(!p.skinIndex||!mesh.skeleton)continue;
    const hand=mesh.skeleton.bones.map(n=>nodes.has(n));
    const indices=mesh.geometry.index?new Set(mesh.geometry.index.array):Array.from({length:p.position.count},(_,i)=>i);
    const ids=[];for(const i of indices)if(hand[p.skinIndex.getX(i)])ids.push(i);
    if(ids.length)samples.push({mesh,ids});
  }
  return samples;
}
export function faculty(turn,base,wardrobe,renderer,attempt){
  const active=new Map(),cache=new Map(),loader=new GLTFLoader().register(p=>{
    fitSprings(p.json);return new VRMLoaderPlugin(p);
  });
  const lining=makeLining(turn);
  const tone={value:0,bare:{value:0}},maps={face:{value:null},body:{value:null}};
  let references,live,rollback;
  const gazePosition=V(),headOffset=V(),worldInv=new T.Matrix4();
  function part(vrm,profile,baseMeshes){
    const root=vrm.scene,groups=partition(root,profile,baseMeshes);
    const rest=measure(vrm,root);
    const slots=vrm.humanoid.normalizedHumanBones;
    const entry={vrm,root,profile,rest,groups,slots,pose:createPose(vrm,turn),express:expressionTrack(vrm),
      motion:rigMotion(vrm.springBoneManager,protectSkeleton(vrm),profile.outfitOnly===true,profile.sex==='f'),
      hands:baseMeshes?null:samplerFor(vrm,groups.body)};
    entry.skull=skull(entry);
    return entry;
  }
  const home=part(base,member(),wardrobe.baseMeshes);
  for(const o of [...home.groups.face,...home.groups.body])for(const m of mats(o)){
    const face=/Face_.*SKIN/.test(m.name);
    if(face||o===wardrobe.body||/Body_.*SKIN/.test(m.name))complexion(m,face?maps.face:maps.body,tone,face,false,true);
  }
  function discard(entry){
    entry.root.removeFromParent();
    VRMUtils.deepDispose(entry.root);
    for(const s of entry.resources.skeletons)s.dispose();
    for(const t of entry.resources.textures)t.image?.close?.();
    cache.delete(entry.profile.id);
  }
  async function obtain(id){
    if(!native(id))return home;
    if(cache.has(id))return cache.get(id);
    const profile=member(id),url=file(profile.file);
    url.searchParams.set('v',profile.sha256.slice(0,12));
    const bytes=await assetBytes(url,profile.bytes,profile.sha256,attempt);
    let gltf;
    try{gltf=await loader.parseAsync(bytes,url.href.slice(0,url.href.lastIndexOf('/')+1))}
    finally{releaseBytes(url)}
    const vrm=gltf.userData.vrm;
    if(!vrm?.humanoid?.getNormalizedBoneNode('head'))throw Error('Missing portrait');
    VRMUtils.rotateVRM0(vrm);vrm.scene.updateMatrixWorld(true);
    const entry=part(vrm,profile),resources=tuneSurfaces(vrm.scene,renderer);
    entry.resources=resources;
    for(const m of resources.materials){
      if(!m.isOutline&&/Face_.*SKIN|Body_.*SKIN|Hands_Soft_Skin|Face_Reference/.test(m.name)){
        const face=/Face_/.test(m.name);
        complexion(m,face?maps.face:maps.body,tone,face,profile.id!=='college-fellow',!!profile.outfitOnly);
        if(profile.outfitOnly&&m.shadeColorFactor){
          if(face)m.shadeColorFactor.setRGB(1,.837952,.834906);
          else m.shadeColorFactor.setRGB(.97,.81,.86);
        }
      }
    }
    cache.set(id,entry);return entry;
  }
  async function prepare(look={}){
    if(!canWear(look.model,look.uniform))throw Error('Incompatible outfit');
    const variant=look.original&&native(look.original)&&!member(look.original).outfitOnly&&member(look.original).family===look.model?look.original:null;
    const person=member(variant||look.model);
    if(person.sex==='f'||look.skin==='research-assistant'){
      references??=Promise.all(['face','body'].map(async k=>{maps[k].value=await skinMap(k)}))
        .catch(e=>{references=null;throw e});
      await references;
    }
    const head=variant||person.family,style=native(look.hair)?look.hair:(look.hair?'scholar':head);
    const suit=look.uniform||'scholar',parts={};
    for(const [k,f] of Object.entries(piecesByTab))parts[k]=look[f]||suit;
    const ids=new Set([head,style,suit,...Object.values(parts)]);
    const frameHead=['laboratory-director','research-director'].includes(head)?head:'senior-researcher';
    if(look.eyes==='reading')ids.add(frameHead);
    const foxHead=head==='program-director'?head:'department-chair';
    if(look.earShape==='fox')ids.add(foxHead);
    if(look.tail==='brush')ids.add('program-director');
    if(look.uniform&&(look.hat||look.eyes&&look.eyes!=='reading'))ids.add('scholar');
    const list=await Promise.all([...ids].map(obtain));
    const all=new Map(list.map(e=>[e.profile.id,e]));
    const result={person,look,all,face:all.get(head),hair:all.get(style),body:all.get(suit),
      frames:look.eyes==='reading'?all.get(frameHead):null,
      earTufts:look.earShape==='fox'?all.get(foxHead):null,
      brush:look.tail==='brush'?all.get('program-director'):null};
    for(const [k,id] of Object.entries(parts))result[k]=all.get(id);
    return result;
  }
  function activate(next){
    for(const e of active.values())if(e!==home)e.root.removeFromParent();
    active.clear();
    live=next;tone.value=next.look?.skin==='research-assistant'?2:0;
    const height=next.body===home?1.5424:next.person.sex==='f'?next.person.height:clamp(1.53+(next.person.height-1.53)*.34,1.455,1.573);
    tone.bare.value=next.look?.legwear==='bare'?1:0;
    const attached=next.body!==home;
    wardrobe.showTailoring(!attached||Boolean(next.look?.hat||next.look?.eyes&&next.look.eyes!=='reading'));
    home.root.visible=next.all.has('scholar');
    home.root.position.set(0,0,0);
    for(const [key,e] of next.all){
      active.set(key,e);
      if(e!==home)turn.add(e.root);
      e.root.visible=true;e.root.position.set(0,0,0);
      const k=e===home?1:height/e.profile.height;
      e.dressed=e===next.body||['top','bottom','shoes','tie','brush'].some(k=>e===next[k]);
      e.anchor=e===next.shoes&&!['top','bottom','tie','brush'].some(k=>e===next[k])?'feet':e===next.bottom||e===next.brush?'hips':'head';
      const width=e.profile.sex==='m'&&e.dressed&&e!==home?clamp(1+.23*(next.person.width/e.profile.width-1),.957,1.045):1;


      retint(e,next.look?.skin,next.person.tone);
      e.follow=e.dressed&&e!==next.body&&e!==next.face&&e!==next.hair;
      const hip=e.rest.hip.y*k;
      const hostHip=next.body.rest.hip.y*(next.body===home?1:height/next.body.profile.height);
      const sole=e.follow&&e.anchor==='feet',blend=e.follow?(e.anchor==='hips'?clamp(hostHip/hip,.94,1.06):clamp((height-hostHip)/(height-hip),.94,1.06)):1;
      const proportion=e.follow&&!sole?clamp(next.body.profile.width/e.profile.width,.939,1.092):1;
      e.root.scale.set(k*width*proportion,k*(sole?1:blend),k*Math.sqrt(width*proportion));
      for(const role of roles)for(const o of e.groups[role]){
        const i=o.geometry.userData.saviHair;
        o.visible=e===next[role]&&!(o.userData.hosiery&&next.look?.legwear==='bare')&&!(Number.isInteger(i)&&wardrobe.hiddenHair.includes(i));
      }
      e.root.updateWorldMatrix(true,true);
    }
    if(next.person.sex==='f'||next.hair.profile.sex==='f'||next.look?.original){
      if(next.hair.originals){
        for(const [p,b] of next.hair.originals){p.array.set(b);p.needsUpdate=true}
        next.hair.cap=null;next.hair.hairState=null;next.hair.originals=null;
      }
      fitHair(next.hair,next.face,next.look?.hat);
    }else{
      if(next.hair.buffers){
        for(const [p,b] of next.hair.buffers){p.array.set(b);p.needsUpdate=true}
        next.hair.hairState=null;next.hair.buffers=null;
      }
      trimCap(next.hair,next.look?.hat,next.face);
    }
    lining.fit(next);
    next.body.vrm.scene.userData.wristSpace=handSpace(next);
    turn.updateMatrixWorld(true);
  }
  // Closed underlayer inside the blond crown, behind the separate hair cards.
  const crown=new T.Mesh(new T.SphereGeometry(1,36,20,0,Math.PI*2,0,Math.PI*.51),new T.MeshStandardMaterial({color:0xe6ad69,roughness:.92,side:T.DoubleSide}));
  crown.name='Crown lining';crown.userData.layer='hair';turn.add(crown);crown.visible=false;
  function sync(body,params){
    lining.sync(body.joints);
    crown.visible=live.hair?.profile.id==='graduate-student'&&!live.look?.original;
    if(crown.visible){
      const k=live.hair.root.scale.y;
      const low=['doctoral','graduate'].includes(live.look?.hat);
      crown.position.set(0,.095,-.011).multiplyScalar(k).applyQuaternion(body.joints.headQ).add(body.joints.head);
      crown.quaternion.copy(body.joints.headQ);crown.scale.set(.089,low?.074:.109,.108).multiplyScalar(k);
    }
    const host=live.body;
    host.vrm.humanoid.update();
    worldInv.copy(turn.matrixWorld).invert();
    for(const e of active.values()){
      if(e!==host){
        e.root.position.set(0,0,0);
        for(const [k,b] of Object.entries(e.slots)){
          const from=host.slots[k];if(from)b.node.quaternion.copy(from.node.quaternion);
        }
        e.root.updateWorldMatrix(true,true);
        gazePosition.setFromMatrixPosition(e.slots.head.node.matrixWorld).applyMatrix4(worldInv);
        if(e.follow&&e.anchor==='feet')e.root.position.set(0,0,0);
        else if(e.follow&&e.anchor==='hips'){
          gazePosition.setFromMatrixPosition(e.slots.hips.node.matrixWorld).applyMatrix4(worldInv);
          e.root.position.copy(headOffset.setFromMatrixPosition(host.slots.hips.node.matrixWorld).applyMatrix4(worldInv).sub(gazePosition));
        }else e.root.position.copy(headOffset.copy(body.joints.head).sub(gazePosition));
        e.root.updateWorldMatrix(true,true);e.vrm.humanoid.update();
      }
      e.root.updateWorldMatrix(true,true);
      if(e===live.face){
        if(e.profile.sex==='f'){
          const gaze=params.gaze||[0,0],a=body.track,k=a?.k||0;
          e.vrm.lookAt?.applier?.applyYawPitch(clamp(gaze[0]*64+(a?.eyes[0]||0)*k,-85,85),clamp(-gaze[1]*58+(a?.eyes[1]||0)*k,-80,80));
        }
        e.express({...params,track:body.track,mood:live.look?.mood,source:!!live.look?.original});
      }
      if(e===live.earTufts)earMotion(e,params);
      e.motion(e.root,params.dt,params.slide||0,params.up||0);
      if(e!==home)for(const m of e.resources.materials)if(m.isMToonMaterial)m.update(params.dt||0);
    }
  }
  const original={person:member(),body:home,face:home,hair:home,all:new Map([['scholar',home]])};
  activate(original);
  function trim(){
    const keep=new Set(active.values());
    for(const e of cache.values())if(!keep.has(e)&&cache.size>Math.max(2,keep.size))discard(e);
  }
  return {prepare,install(next){rollback=live;activate(next)},commit(){rollback=null;trim()},
    rollback(){if(rollback)activate(rollback);rollback=null;trim()},
    get portrait(){return live.person},get rig(){return live.body.pose},get hands(){return live.body.hands},
    get usingUniform(){return live.body!==home},sync,
    dispose(){lining.dispose();crown.removeFromParent();crown.geometry.dispose();crown.material.dispose();for(const e of [...cache.values()])discard(e);for(const m of Object.values(maps)){m.value?.dispose();m.value?.image?.close?.()}}
  };
}
