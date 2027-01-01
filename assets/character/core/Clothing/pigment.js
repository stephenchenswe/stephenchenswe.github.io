import {customColour} from '../../../atelier/colour.js?v=777';
import * as T from '../vendor/three/build/three.module.js';
import { dyes } from '../../../atelier/faculty.js?v=777';

// Median diffuse colours of the long strands. The exported HairBack sheets
// have a different UV layout and their own, sometimes pure black, albedo.
export const roots = Object.freeze({
  'doctoral-fellow': '28272a',
  'laboratory-director': '433c3c',
  'research-director': '433c3c',
  'doctoral-candidate': '000000',
  'research-student': '271c01',
  'doctoral-researcher': '28272a'
  });

const installed = new WeakMap();
const outlines = new WeakMap();

function bindDye(m, root, custom) {
  const before=['onBeforeCompile','customProgramCacheKey'].map(n=>[n,Object.getOwnPropertyDescriptor(m,n)]);
  const prior = m.onBeforeCompile, key = m.customProgramCacheKey();
  const data = {
    hairTint: { value: new T.Color() },
    tintAmount: { value: 0 },
    rootColour: { value: new T.Color(root ? '#' + root : 0) }
  };
  m.customProgramCacheKey = () => key + '-strand-' + Number(!!root)+(custom?'-custom':'');
  m.onBeforeCompile = (s, r) => {
    prior.call(m, s, r);
    Object.assign(s.uniforms, data);
    let f = s.fragmentShader;
    if (root && m.isMToonMaterial) {
      // Preserve coverage and surface normals. Feed both lighting branches.
      f = f.replace('material.diffuseColor = diffuseColor.rgb;',
        `
        diffuseColor.rgb = rootColour * (.97 + .25 * min(1.,length(diffuseColor.rgb)));
        material.diffuseColor = diffuseColor.rgb;`);
      f = f.replace(/material\.shadeColor = ([^;]+);/, 'material.shadeColor = rootColour * .88;');
    }
    const op = m.isMToonMaterial ? 'col += totalEmissiveRadiance;' : '#include <opaque_fragment>';
    const target = m.isMToonMaterial ? 'col' : 'outgoingLight';
    if (!f.includes(op)) throw Error('Unsupported hair shader ' + m.name);
    const tint = custom?`if(tintAmount>0.) ${target}=mix(${target},tintStrand(${target}),tintAmount);`:`if(tintAmount>.5) ${target}=tintStrand(${target});`;
    s.fragmentShader = `
      uniform vec3 hairTint, rootColour;
      uniform float tintAmount;
      vec3 tintStrand(vec3 shaded) {
        float lum=max(0.,dot(shaded,vec3(.2126,.7152,.0722)));
        float highlight=smoothstep(.36,1.2,lum);
        float detail=clamp(.65+.66*pow(lum,.32),.65,1.35);
        return hairTint*detail+vec3(.036*highlight);
      }
    ` + f.replace(op, m.isMToonMaterial ? op + '\n' + tint : tint + '\n' + op);
  };
  installed.set(m,{data,before,custom});
  m.needsUpdate = true;
  return data;
}

export function colorHair(entry, choice) {
  const pick=customColour(choice), dye=pick?.amount?pick.hex:dyes[choice],strength=pick?.amount??1, seen = new Set();
  for (const mesh of entry.groups.hair) for (const m of [mesh.material].flat()) {
    if (!m || seen.has(m)) continue;
    seen.add(m);
    const root = /HairBack/i.test(m.name) ? roots[entry.profile.id] : null;
    if (m.isOutline) {
      if (m.outlineColorFactor) {
        if (!outlines.has(m)) outlines.set(m, m.outlineColorFactor.clone());
        if(root)m.outlineColorFactor.set('#'+root).multiplyScalar(.57);
        else m.outlineColorFactor.copy(outlines.get(m));if(dye)m.outlineColorFactor.lerp(new T.Color('#'+dye).multiplyScalar(.57),strength);
      }
      continue;
    }
    const custom=!!pick?.amount;
    let prior=installed.get(m);
    if(prior&&((!dye&&!root)||prior.custom!==custom)){
      for(const [key,d] of prior.before)if(d)Object.defineProperty(m,key,d);else delete m[key];
      installed.delete(m);m.needsUpdate=true;prior=null
    }
    if(!dye&&!root)continue;
    const u=prior?.data||bindDye(m,root,custom);
    u.tintAmount.value=dye?strength:0;
    if (dye) u.hairTint.value.set('#' + dye);
    if (m.isShaderMaterial) m.uniformsNeedUpdate = true;
  }
}
