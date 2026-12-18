const { enhanceDoctorDetails } = (() => {
// limited runtime compensation for dark accessories in the doctor outfit.
// No mesh, UV, texture image, authored matcap, normal map or source VRM changes.
const SHOE = 'N00_008_01_Shoes_01_CLOTH (Instance)';
const TIE = 'N00_007_01_Accessory_Tie_01_CLOTH (Instance)';

function enhanceDoctorDetails(materials, modelUrl) {
  if (modelUrl !== 'doctor') return 0;
  let count = 0;
  for (const m of materials) {
    if (!m?.isMToonMaterial || m.isOutline || !m.shadeColorFactor) continue;
    const name = m.name || '';
    const amount =
      name === SHOE || name === SHOE.replace(' (Instance)', '')
        ? 0.35
        : name === TIE || name === TIE.replace(' (Instance)', '')
          ? 0.14
          : 0;
    if (!amount) continue;
    // Lift shaded accessory texels without replacing the actual stripe/buckle pixels.
    const c = m.shadeColorFactor;
    c.setRGB(c.r + (1 - c.r) * amount, c.g + (1 - c.g) * amount, c.b + (1 - c.b) * amount);
    count++;
  }
  return count;
}
  return { enhanceDoctorDetails };
})();

import * as THREE from '../vendor/three/build/three.module.js';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMSpringBoneManager } from '../vendor/three-vrm/three-vrm.module.js';
import { assetBytes, releaseBytes } from './assets.js';
import { setClothingEdges } from './view.js';
const mats = m => (Array.isArray(m) ? m : [m]);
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
  root.traverse(o => {
    if (o.isSkinnedMesh) {
      o.frustumCulled = false;
      skeletons.add(o.skeleton);
    }
    for (const m of mats(o.material))
      if (m) {
        materials.add(m);
        if (m.isMToonMaterial) m.v0CompatShade = true;
        for (const t of [
          ...textureSlots.map(k => m[k]),
          ...Object.values(m),
          ...Object.values(m.uniforms || {}).map(u => u?.value)
        ]) {
          if (t?.isTexture) textures.add(t);
        }
      }
  });
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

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
// Only import MToon and secondary animation. A garment has no humanoid, face or controller.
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

function release(set) {
  if (!set) return;
  const { group, attachments, resources, albedo } = set;
  for (const { child } of attachments) child.removeFromParent();
  group.removeFromParent();
  const geometries = new Set();
  group.traverse(o => {
    if (o.geometry) geometries.add(o.geometry);
  });
  geometries.forEach(g => g.dispose());
  resources.skeletons.forEach(s => s.dispose());
  resources.materials.forEach(m => m.dispose());
  const images = new Set();
  for (const t of [...resources.textures, albedo])
    if (t) {
      if (t.image) images.add(t.image);
      t.dispose();
    }
  for (const image of images) image.close?.();
}

export function wardrobeFor(vrm, renderer, canvas, profile) {
  let body = null,
    active = null,
    epoch = 0,
    closed = false;
  const hair = new Map(),
    sockets = new Map();
  vrm.scene.traverse(o => {
    if (o.isBone) sockets.set(o.name, o);
    if (o.geometry?.userData.saviBody) body = o;
    const part = o.geometry?.userData.saviHair;
    if (Number.isInteger(part)) hair.set(part, o);
  });
  if (!body) throw new Error('This wardrobe requires a prepared base mesh');
  const geo = body.geometry,
    skinMaterials = mats(body.material),
    baseMaps = skinMaterials.map(m => [m.map, m.shadeMultiplyTexture]);
  const vertexCount = geo.attributes.position.count;
  const loader = new GLTFLoader().register(parser => new GarmentPlugin(parser));

  async function prepare(entry) {
    const url = new URL('../Clothing/' + entry.file, import.meta.url);
    if (entry.rig !== profile) throw new Error('Outfit and model use different rigs.');
    const bytes = await assetBytes(url, entry.bytes, 'high');
    let gltf;
    try {
      gltf = await loader.parseAsync(bytes, new URL('.', url).href);
    } catch (e) {
      releaseBytes(url);
      throw e;
    }
    const { parser, scene: group } = gltf,
      def = parser.json.extras.saviOutfit;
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
      if (!albedo?.image || mask.count % 3 || !mask.count || mask.array.some(i => i >= vertexCount))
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
        skin.bones = skin.bones.map(n => bindings.get(n) || n);
        if (!skin.bones.length || skin.bones.some(n => !n)) throw new Error('Invalid skin bindings');
      }
      // Drop the static GLB bind sockets. Only live model bones and the clothing's
      // secondary bones remain. Keep the root as the physics reference frame.
      for (const node of bindings.keys()) if (node.parent !== group) node.removeFromParent();
      set.springs = gltf.userData.vrmSpringBoneManager;
      set.outlines = setClothingEdges(resources.materials, 'smooth');
      set.details = enhanceDoctorDetails(resources.materials, entry.id);
      if (entry.id === 'seminar') {
        group.traverse(o => {
          if (o.isSkinnedMesh && o.morphTargetDictionary?.TurnLeft === 0 &&
              o.morphTargetDictionary.TurnRight === 1) set.seminar = o;
        });
      }
      if (entry.id === 'doctoral') {
        group.traverse(o => {
          if (o.isSkinnedMesh) o.visible = /_([2378])$/.test(o.name);
        });
      }
      group.name = 'Outfit_' + entry.id;
      return set;
    } catch (e) {
      release(set);
      releaseBytes(url);
      throw e;
    }
  }

  function install(next) {
    const old = active;
    // Set up and validate links before the visible swap. No awaits or renders during commit.
    try {
      vrm.scene.add(next.group);
      for (const { target, child } of next.attachments) target.add(child);
      vrm.scene.updateMatrixWorld(true);
      if (next.springs) {
        const live = new VRMSpringBoneManager();
        for (const joint of next.springs.joints) live.addJoint(joint);
        live.setInitState();
        next.springs = live;
      }
    } catch (e) {
      release(next);
      throw e;
    }
    for (const [i, mesh] of hair) mesh.visible = !next.def.hideHair.includes(i);
    const count = next.mask.count;
    if (geo.index.count < count) {
      geo.dispose();
      geo.setIndex(
        new THREE.BufferAttribute(new Uint32Array(Math.max(count, vertexCount * 6)), 1).setUsage(
          THREE.DynamicDrawUsage
        )
      );
    }
    geo.index.array.fill(0);
    geo.index.array.set(next.mask.array);
    geo.index.needsUpdate = true;
    geo.setDrawRange(0, count);
    for (const group of geo.groups) group.count = count;
    for (const m of skinMaterials) {
      m.map = next.albedo;
      if (m.isMToonMaterial) m.shadeMultiplyTexture = next.albedo;
    }
    active = next;
    release(old);
    canvas.dataset.outfit = next.id;
    canvas.dataset.detailMaterials = String(next.details);
    canvas.dataset.clothingOutlines = String(next.outlines);
    canvas.dataset.skinTriangles = String(count / 3);
  }
  return {
    get seminar() {
      return active?.seminar ?? null;
    },
    get current() {
      return active?.id;
    },
    async wear(entry) {
      const request = ++epoch;
      if (closed) return false;
      if (entry.id === active?.id) return true;
      const next = await prepare(entry);
      if (request !== epoch || closed) {
        release(next);
        return false;
      }
      install(next);
      return true;
    },
    update(dt) {
      if (!active) return;
      active.springs?.update(dt);
      for (const m of active.resources.materials) if (m.isMToonMaterial) m.update(dt);
    },
    dispose() {
      closed = true;
      epoch++;
      skinMaterials.forEach((m, i) => {
        m.map = baseMaps[i][0];
        if (m.isMToonMaterial) m.shadeMultiplyTexture = baseMaps[i][1];
      });
      release(active);
      active = null;
    }
  };
}
