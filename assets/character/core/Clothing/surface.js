import {knitwear} from './knitwear.js?v=777';
import { compressed } from '../Algorithms/transfers.js?v=777';
import * as T from '../vendor/three/build/three.module.js';
import { stockings, wearingSwim, automaticLayers, chairSocks } from '../../../atelier/faculty.js?v=777';
import { baseLayer, baseMeasures } from './base-layer.js?v=777';

const source = new URL('../../extensions/Faculty/chair-surface.bin', import.meta.url);
async function readSurface() {
  const response = await compressed(source);
  if (!response.ok) throw Error('Missing chair surface');
  const stream = (response.body || new Blob([await response.arrayBuffer()]).stream()).pipeThrough(new DecompressionStream('gzip'));
  const data = new Uint8Array(await new Response(stream).arrayBuffer());
  const split = 2048 * 2048 * 4;
  if (data.length !== split + 256 * 432 * 4) throw Error('Incomplete chair surface');
  return { skin: data.subarray(0, split), nails: data.subarray(split) };
}

// Retain the original V666 map, normal map and shader. Only an active clothing
// layer can introduce a garment pass. Bare feet always use the full original mesh.
export function surface() {
  const knits=knitwear();
  let pending, owner, materials = [], maps = [];
  const uniforms = {
    walkingLining: { value: 0 },
    shoeCut: { value: new T.Vector4() },
    fitLevels: { value: new T.Vector4() },
    sportFit: { value: new T.Vector4() },
    layers: { value: new T.Vector4() },
    chairHose: { value: null },
    cuffMap: { value: null },
    maidNails: { value: null }
  };
  function reset() {
    knits.remove();
    for (const { m, map, shade, hook, key } of materials) {
      m.map = map;
      m.shadeMultiplyTexture = shade;
      m.onBeforeCompile = hook;
      m.customProgramCacheKey = key;
      m.needsUpdate = true;
    }
    materials = [];
    maps.forEach(t => t.dispose());
    maps = [];
    owner = null;
  }
  async function prepare(body) {
    pending ??= readSurface().catch (e => {
      pending = null;
      throw e
      });
    await pending;
  }
  function register(body, data) {
    reset();
    owner = body;
    const { head, hip, arm, foot } = body.rest;
    uniforms.fitLevels.value.set(head.y, hip.y, arm.y, foot.y);
    uniforms.sportFit.value.fromArray(baseMeasures(body));
    const variants = new Map();
    const nails = new T.DataTexture(data.nails, 256, 432, T.RGBAFormat);
    nails.colorSpace = T.SRGBColorSpace;
    nails.minFilter = T.LinearMipmapLinearFilter;
    nails.magFilter = T.LinearFilter;
    nails.generateMipmaps = true;
    nails.needsUpdate = true;
    uniforms.maidNails.value = nails;
    maps.push(nails);
    function texture(t) {
      if (!t) return null;
      if (variants.has(t)) return variants.get(t);
      const out = new T.DataTexture(data.skin, 2048, 2048, T.RGBAFormat);
      for (const k of ['colorSpace', 'wrapS', 'wrapT', 'minFilter', 'magFilter', 'anisotropy',
        'generateMipmaps', 'flipY']) out[k] = t[k];
      out.needsUpdate = true;
      variants.set(t, out);
      maps.push(out);
      return out;
    }
    const unique = new Set(body.groups.body.flatMap(o => [o.material].flat()));
    for (const m of unique) {
      if (!m.isMToonMaterial || !m.map) continue;
      const map = m.map, shade = m.shadeMultiplyTexture;
      materials.push({
        m,
        map,
        shade,
        skin: texture(map),
        shadow: shade?.image === map.image ? texture(shade) : shade,
        hook: m.onBeforeCompile,
        key: m.customProgramCacheKey,
        stamp: m.customProgramCacheKey(),
        flags: 0
        });
    }
  }
  function bindPass(entry, flags) {
    if (entry.flags === flags) return;
    const { m, hook, key, stamp } = entry;
    entry.flags = flags;
    m.needsUpdate = true;
    if (!flags) {
      m.onBeforeCompile = hook;
      m.customProgramCacheKey = key;
      return
    }
    m.customProgramCacheKey = () => stamp + '-chair-items-' + flags;
    m.onBeforeCompile = (s, r) => {
      hook.call(m, s, r);
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = 'varying vec3 bindPoint;\n' + s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n bindPoint=position;');
      const head = 'varying vec3 bindPoint; uniform float walkingLining; uniform vec4 shoeCut; uniform vec4 fitLevels;\n';
      const cut = `
      if(walkingLining>.5 && bindPoint.y>.115 && bindPoint.y<1.057 && abs(bindPoint.x)<.224) discard;
      if(shoeCut.x>0. && bindPoint.y<.32) {
        float seat=bindPoint.y+shoeCut.y;
        float floorY=shoeCut.x+shoeCut.w*smoothstep(-.12,.003,bindPoint.z-shoeCut.z);
        if(seat<floorY) discard;
      }\n`;
      const sport = flags & 2;
      s.fragmentShader = head + (sport ? baseLayer : '') + s.fragmentShader
        .replace('#include <alphatest_fragment>', cut + '\n#include <alphatest_fragment>');
      if (sport) {
        s.fragmentShader = s.fragmentShader.replace('col += totalEmissiveRadiance;',
          `
          col += totalEmissiveRadiance;
          col=finishLayer(col,diffuseColor.rgb,bindPoint,mapUv);`);
      }
    };
  }
  let bytes;
  return {
    async prepare(body) {
      await prepare(body);
      bytes = await pending
    },
    lining(active){uniforms.walkingLining.value=Number(!!active)},
    wear(next, panels, shoe) {
      uniforms.walkingLining.value=0;
      if (owner !== next.body) register(next.body, bytes);
      const swim = wearingSwim(next.look);
      const auto = automaticLayers(next.look);
      const bottom = auto.lower;
      const socks = chairSocks(next.look), glove = { 'graduate-fellow': 1, 'associate-professor': 8 }[next.top?.profile.id];
      const sockStyle = socks ? 2 + stockings.indexOf(next.look.legwear) : 0;
      const texture = o => [o?.material].flat()[0]?.map;
      const donor=socks?next.all.get('department-chair').groups.body[0]:null;
      const original=donor?materials.find(o=>o.m===[donor.material].flat()[0])?.map||texture(donor):null;
      knits.wear(next.body,sockStyle>=2?sockStyle-2:-1,original,shoe);
      uniforms.chairHose.value=sockStyle===1?original:null;
      uniforms.cuffMap.value = glove ? texture(next.top.groups.top[glove]) : null;
      uniforms.layers.value.set(+bottom, sockStyle===1?1:0, glove || 0, Number(auto.upper));
      uniforms.shoeCut.value.fromArray(shoe);
      for (const entry of materials) {
        const { m, map, shade, skin, shadow } = entry;
        m.map = swim ? map : skin;
        m.shadeMultiplyTexture = swim ? shade : shadow;
        bindPass(entry, Number(shoe[0] > 0 || !!next.look.gown) + (!m.isOutline ? 2 : 0));
      }
    },
    release(body) {
      if (body === owner) reset()
    },
    dispose() {
      reset();
      pending = bytes = null
    }
  };
}
