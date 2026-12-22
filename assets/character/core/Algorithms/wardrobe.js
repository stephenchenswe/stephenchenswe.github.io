import { finishHands } from './hands.js?v=181';
import {styleHair} from './styling.js?v=181';
import {makeRibbon} from './ribbon.js?v=181';
import * as THREE from '../vendor/three/build/three.module.js';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMSpringBoneManager } from '../vendor/three-vrm/three-vrm.module.js';
import { assetBytes, releaseBytes, verifyTextures } from './assets.js?v=181';
import { setClothingEdges } from './view.js';


const mats = (m) => (Array.isArray(m) ? m : [m]);
const textureSlots = [
  'map',
  'normalMap',
  'emissiveMap',
  'shadeMultiplyTexture',
  'shadingShiftTexture',
  'rimMultiplyTexture',
  'matcapTexture',
  'outlineWidthMultiplyTexture',
  'uvAnimationMaskTexture',
  'metalnessMap',
  'roughnessMap',
  'aoMap',
  'alphaMap',
  'specularMap',
  'clearcoatMap',
  'clearcoatRoughnessMap'
];

export function tuneSurfaces(root, renderer) {
  const textures = new Set(),
    materials = new Set(),
    skeletons = new Set();
  root.traverse((o) => {
    if (o.isSkinnedMesh) {
      o.frustumCulled = false;
      skeletons.add(o.skeleton);
    }
    for (const m of mats(o.material))
      if (m) {
        materials.add(m);
        if (m.isMToonMaterial) m.v0CompatShade = true;
        for (const t of [
          ...textureSlots.map((k) => m[k]),
          ...Object.values(m),
          ...Object.values(m.uniforms || {}).map((u) => u?.value)
        ]) {
          if (t?.isTexture) textures.add(t);
        }
      }
  });
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  function tune(t) {
    if (
      t.image?.width &&
      t.image?.height &&
      !t.isCompressedTexture &&
      !t.isDataTexture &&
      !t.isVideoTexture &&
      !t.isRenderTargetTexture
    ) {
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
    }
    t.anisotropy = Math.max(1, anisotropy);
    t.needsUpdate = true;
  }
  textures.forEach(tune);
  return {
    textures,
    materials,
    skeletons,
    anisotropy,
    tune
  };
}
 
class GarmentPlugin extends VRMLoaderPlugin {
  async beforeRoot() {
    const json = this.parser.json,
      def = json.extras?.saviOutfit;
    if (!def || def.schema !== 1) throw new Error('Unknown garment schema');
    json.extensions = {
      ...json.extensions,
      VRM: {
        materialProperties: def.materialProperties,
        secondaryAnimation: def.secondaryAnimation
      }
    };
    json.extensionsUsed.push('VRM');
    await super.beforeRoot();
  }
  async afterRoot(gltf) {
    await this.mtoonMaterialPlugin.afterRoot(gltf);
    await this.springBonePlugin.afterRoot(gltf);
  }
}

function release(look) { look?.sets.forEach(releaseSet); }
function releaseSet(set) {
  if (!set) return;
  const { group, attachments, resources, albedo } = set;
  for (const { child } of attachments) child.removeFromParent();
  group.removeFromParent();
  const geometries = new Set();
  group.traverse((o) => {
    if (o.geometry) geometries.add(o.geometry);
  });
  geometries.forEach((g) => g.dispose());
  resources.skeletons.forEach((s) => s.dispose());
  resources.materials.forEach((m) => m.dispose());
  const images = new Set();
  for (const t of [...resources.textures, albedo])
    if (t) {
      if (t.image) images.add(t.image);
      t.dispose();
    }
  for (const image of images) image.close?.();
}

export function wardrobeFor(vrm, renderer, profile, attempt) {
  let previous = null;
  let body = null,
    active = null,
    epoch = 0,
    closed = false;
  const hair = new Map(),
    sockets = new Map();
  vrm.scene.traverse((o) => {
    if (o.isBone) sockets.set(o.name, o);
    if (o.geometry?.userData.saviBody) body = o;
    const part = o.geometry?.userData.saviHair;
    if (Number.isInteger(part)) hair.set(part, o);
  });
  if (!body) throw new Error('This wardrobe requires a prepared base mesh');
  const geo = body.geometry,
    skinMaterials = mats(body.material),
    baseMaps = skinMaterials.map((m) => [m.map, m.shadeMultiplyTexture]);
  const detail=finishHands(body),cut=styleHair(hair);
  const vertexCount = geo.attributes.position.count;
  const loader = new GLTFLoader().register((parser) => new GarmentPlugin(parser));

  async function prepare(entry) {
    const url = new URL(
      (entry.id === 'seminar' ? '../Clothing/' : '../../extensions/Clothing/') + entry.file,
      import.meta.url
    );
    url.searchParams.set('v',entry.sha256.slice(0,12));
    if (entry.rig !== profile) throw new Error('Outfit and model use different rigs.');
    const bytes = await assetBytes(url, entry.bytes, entry.sha256, attempt);
    let gltf;
    try {
      gltf = await loader.parseAsync(bytes, new URL('.', url).href);
    } finally {
       
      releaseBytes(url);
    }
    const { parser, scene: group } = gltf,
      def = parser.json.extras.saviOutfit;
    await verifyTextures(parser, renderer.capabilities.maxTextureSize);
    const resources = tuneSurfaces(group, renderer);
    const set = {
      id: entry.id,
      group,
      attachments: [],
      resources,
      def,
      albedo: null,
      mask: null,
      springs: null
    };
    try {
      if (def.id !== (entry.base || entry.id) || def.rig !== profile || def.vertices !== vertexCount)
        throw new Error('Mismatched outfit or body topology.');
      const [mask, albedo, nodes] = await Promise.all([
        parser.getDependency('accessor', def.mask),
        parser.getDependency('texture', def.albedo),
        parser.getDependencies('node')
      ]);
      set.albedo = albedo;
      set.mask = mask;
      if (!albedo?.image || mask.count % 3 || !mask.count || mask.array.some((i) => i >= vertexCount))
        throw new Error('Invalid skin mask');
      albedo.colorSpace = THREE.SRGBColorSpace;
      resources.tune(albedo);
      const bindings = new Map();
      for (const node of nodes)
        if (node?.userData.saviSocket) {
          const name = node.userData.saviSocket,
            target = sockets.get(name);
          if (!target) throw new Error('Missing clothing socket ' + name);
          bindings.set(node, target);
          for (const child of node.children) {
            if (!child.userData.saviSocket)
              set.attachments.push({
                child,
                target
              });
          }
        }
      for (const skin of resources.skeletons) {
        skin.bones = skin.bones.map((n) => bindings.get(n) || n);
        if (!skin.bones.length || skin.bones.some((n) => !n)) throw new Error('Invalid skin bindings');
      }
       
       
      for (const node of bindings.keys()) if (node.parent !== group) node.removeFromParent();
      set.springs = gltf.userData.vrmSpringBoneManager;
      set.outlines = setClothingEdges(resources.materials, 'smooth');
      for (const m of resources.materials) {
        if (!m.isMToonMaterial || m.isOutline || !/CLOTH/i.test(m.name)) continue;
        m.shadingToonyFactor=.24;
        m.shadingShiftFactor=.05;
        m.matcapFactor?.multiplyScalar(.35);
      }
      if (entry.id === 'seminar' || entry.tailored || entry.id === 'doctoral') {
        group.traverse((o) => {
          if (
            o.isSkinnedMesh &&
            o.morphTargetDictionary?.TurnLeft === 0 &&
            o.morphTargetDictionary.TurnRight === 1
          )
            { set.seminar = o; o.userData.neckwear = def.neckwear; o.userData.cottonFirst=def.cottonFirst; }
        });
      }
      group.name = 'Outfit_' + entry.id;
      return set;
    } catch (e) {
      releaseSet(set);
      throw e;
    }
  }

   
  async function assemble(entry) {
    const pieces=entry.look || {top:entry.id,bottom:entry.id,tie:entry.id,shoes:'classic'};
    const source=slot=>pieces[slot]==='classic'?'seminar':pieces[slot];
    const sources=entry.sources || [entry];
    const prepared=await Promise.allSettled(sources.map(prepare));
    const sets=prepared.filter(x=>x.status==='fulfilled').map(x=>x.value);
    const main=sets.find(s=>s.id===entry.id);
    try {
      if(sets.length!==sources.length)throw prepared.find(r=>r.status==='rejected').reason;
      const byId=new Map(sets.map(s=>[s.id,s]));
      const cloth=[];
      for(const set of sets){
        const visited=new Set();
        set.group.traverse(o=>{
          const g=o.geometry, parts=g?.userData.pieces;
          if(!parts)return;
          if(!visited.has(g)){
            const use=[];
            for(const [slot,[start,n]] of Object.entries(parts)){
              const enabled=slot==='classic' ? pieces.shoes==='classic' : pieces[slot]===set.id;
              if(enabled&&!(slot==='tie'&&set.id==='butler'))use.push(g.index.array.subarray(start,start+n));
            }
            const buffer=new g.index.array.constructor(use.reduce((n,r)=>n+r.length,0));
            let offset=0;
            for(const part of use){buffer.set(part,offset);offset+=part.length}
            g.setIndex(new THREE.BufferAttribute(buffer,1));
            g.setDrawRange(0,offset);
            for(const group of g.groups)group.count=offset;
            visited.add(g);
          }
          if(!g.index.count)o.visible=false;
        });
        if(set.seminar?.visible){
          const obj=set.seminar;
          obj.userData.kind=set.id;
          obj.userData.neckwear=(set.def.neckwear||[]).filter(part=>pieces[part.kind]===set.id)
            .map(part=>({...part,underScarf:part.kind==='tie'&&!!pieces.scarf}));
          cloth.push(obj);
        }
      }
       
      const skin=[], p=geo.attributes.position;
      for(const s of sets){
        const ids=s.mask.array;
        for(let j=0;j<ids.length;j+=3){
          const y=(p.getY(ids[j])+p.getY(ids[j+1])+p.getY(ids[j+2]))/3;
          const slot=y<.16?'shoes':y<1.005?'bottom':'top';
          if(source(slot)===s.id)skin.push(ids[j],ids[j+1],ids[j+2]);
        }
      }
      if(!skin.length)throw Error('No avatar coverage');
      const look={sets,cloth,pieces,signature:JSON.stringify(pieces),id:entry.id,
        albedo:main.albedo,mask:detail(skin),hiddenHair:byId.get(pieces.hat)?.def.hideHair || []};
      if(pieces.tie==='butler'){
        const owner=byId.get('butler');
        const bow=makeRibbon(body,sets,pieces);
        owner.group.add(bow);
        owner.resources.materials.add(bow.material);
      }
      return look;
    }catch(error){sets.forEach(releaseSet);throw error}
  }
  function install(next) {
    const old=active;
    try {
      for(const s of next.sets) {
        vrm.scene.add(s.group);
        for(const {target,child} of s.attachments)target.add(child);
      }
      vrm.scene.updateMatrixWorld(true);
      for(const s of next.sets)if(s.springs){
        const live=new VRMSpringBoneManager();
        for(const joint of s.springs.joints)live.addJoint(joint);
        live.setInitState();
        s.springs=live;
      }
    }catch(e){release(next);throw e}
     
    for(const s of old?.sets||[]){
      s.group.removeFromParent();
      for(const {child} of s.attachments)child.removeFromParent();
    }
    cut(next.pieces);
    for(const [i,mesh] of hair)mesh.visible=!next.hiddenHair.includes(i);
    const count=next.mask.count;
    if(geo.index.count<count||geo.index.array.BYTES_PER_ELEMENT<4){
      geo.dispose();
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(Math.max(count,vertexCount*8)),1).setUsage(THREE.DynamicDrawUsage));
    }
    geo.index.array.set(next.mask.array);
    geo.index.needsUpdate=true;
    geo.setDrawRange(0,count);
    for(const group of geo.groups)group.count=count;
    for(const m of skinMaterials){
      m.map=next.albedo;
      if(m.isMToonMaterial)m.shadeMultiplyTexture=next.albedo;
    }
    active=next;
    previous=old;
  }
  return {
    commit() {
      release(previous);
      previous = null;
    },
    rollback() {
      if (previous) {
        const back = previous;
        previous = null;
        install(back);
        release(previous);
        previous = null;
      }
    },
    async check(entry) {
      if (closed) return;
      const trial = await assemble(entry);
      release(trial);
    },
    get seminar() {
      return active?.cloth[0] ?? null;
    },
    get fabrics() {return active?.cloth || []},
    get hat() {return active?.pieces.hat;
    },
    get current() {
      return active?.id;
    },
    async wear(entry) {
      const request = ++epoch;
      if (closed) return false;
      if (entry.look && JSON.stringify(entry.look)===active?.signature) return true;
      const next = await assemble(entry);
      if (request !== epoch || closed) {
        release(next);
        return false;
      }
      install(next);
      return true;
    },
    update(dt) {
      if (!active) return;
      for(const set of active.sets){
        set.springs?.update(dt);
        for(const m of set.resources.materials)if(m.isMToonMaterial)m.update(dt);
      }
    },
    dispose() {
      cut({});
      closed = true;
      epoch++;
      skinMaterials.forEach((m, i) => {
        m.map = baseMaps[i][0];
        if (m.isMToonMaterial) m.shadeMultiplyTexture = baseMaps[i][1];
      });
      release(previous);
      release(active);
      active = null;
    }
  };
}
