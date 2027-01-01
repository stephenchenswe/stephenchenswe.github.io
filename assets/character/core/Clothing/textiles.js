import { edgeSprings } from './hem.js?v=777';
import * as T from '../vendor/three/build/three.module.js';
const lab = new Set([
  'design-a',
  'research',
  'isotope',
  'clinical',
  'optics',
  'cryo',
  'quartz',
  'nucleus',
  'doctor',
]);
const robes = new Set(['sakura', 'frost', 'wisteria', 'matsuri', 'bamboo', 'kimono']);
const smooth = T.MathUtils.smoothstep;
const clamp = T.MathUtils.clamp;
const kinds = {
  faculty: 1,
  elm: 1,
  chalk: 1,
  'archive-blue': 1,
  archives: 1,
  sienna: 1,
  boardroom: 2,
  colonnade: 2,
  lecture: 2,
  defense: 2,
  cognac: 2,
  tennis: 3,
  cricket: 3,
  links: 3,
  riviera: 4,
  gala: 5,
  recital: 5,
  nocturne: 5,
  graduate: 5,
  'formal-blue': 5,
  doctoral: 5,
  gallery: 5,
};
const heritage = {
  quad: [0.675, 0.057, 0.049],
  seminar: [0.83, 0.024, 0.029],
  boathouse: [0.853, 0.036, 0.032],
  archives: [0.921, 0.027, 0.018],
  cricket: [0.942, 0.025, 0],
  'school-a': [0.913, 0.006, 0.013],
};

// Split the centre seam only below the last fastening. Keep skin and morph channels aligned.
function openVent(g, ids, base, rise, width) {
  const p = g.attributes.position;
  const seam = new Map(),
    side = new Map(),
    appended = [];
  const fall = (y) => 1 - smooth(y, base + 0.019, base + 0.23);
  if (width)
    for (let i = 0; i < ids.length; i += 3) {
      const tri = [ids[i], ids[i + 1], ids[i + 2]];
      const dir = Math.sign(tri.reduce((sum, k) => sum + p.getX(k), 0)) || 1;
      for (let j = 0; j < 3; j++) {
        let k = tri[j];
        if (p.getY(k) > base + 0.23 || p.getZ(k) > -0.084 || Math.abs(p.getX(k)) > 0.00015) continue;
        if (!side.has(k)) side.set(k, dir);
        if (side.get(k) !== dir) {
          if (!seam.has(k)) {
            seam.set(k, p.count + appended.length);
            appended.push(k);
          }
          k = seam.get(k);
          ids[i + j] = k;
          side.set(k, dir);
        }
      }
    }
  if (appended.length) {
    for (const a of [...Object.values(g.attributes), ...Object.values(g.morphAttributes).flat()]) {
      const prev = a.array,
        n = a.itemSize,
        buf = new prev.constructor(prev.length + n * appended.length);
      buf.set(prev);
      appended.forEach((j, i) => buf.set(prev.subarray(j * n, j * n + n), prev.length + i * n));
      a.array = buf;
      a.count = buf.length / n;
    }
  }
  for (const i of new Set(ids)) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = Math.abs(x);
    const w = fall(y) * smooth(-z, 0.068, 0.105) * (1 - smooth(a, 0.025, 0.159));
    if (!w) continue;
    const shift = width * w * fall(y) * 0.99;
    const current = rise * (1 - smooth(a, 0.013, 0.097)),
      curve = (width ? 0.007 : 0.002) * Math.exp(-a / 0.025);
    p.setXYZ(i, x + (side.get(i) || Math.sign(x)) * shift, y + w * (curve - current), z + shift * 0.24);
  }
  p.needsUpdate = true;
}

export function fitGeometry(g, slot, id, look, indices) {
  const p = g.attributes.position;
  if (slot === 'shoes' && id === 'tennis' && look.bottom !== 'tennis') {
    for (const i of new Set(indices)) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        a = smooth(y, 0.084, 0.145);
      p.setXYZ(
        i,
        x + (Math.sign(x) * 0.088 - x) * 0.47 * a,
        0.08 + (y - 0.08) * (1 - 0.48 * a),
        z * (1 - 0.51 * a)
      );
    }
    p.needsUpdate = true;
  }
  if (slot === 'shoes' && ['bamboo', 'frost', 'sakura'].includes(id) && !robes.has(look.bottom)) {
    for (const i of new Set(indices)) {
      const y = p.getY(i),
        x = p.getX(i),
        z = p.getZ(i),
        a = smooth(y, 0.081, 0.114);
      p.setXYZ(
        i,
        x * (1 - 0.23 * a) + Math.sign(x) * 0.088 * 0.23 * a,
        y - 0.064 * a * smooth(y, 0.095, 0.2),
        z * (1 - 0.37 * a)
      );
    }
    p.needsUpdate = true;
  }
  if (slot === 'top' && look.gadget && !['iron', 'racket'].includes(look.gadget) && robes.has(id)) {
    for (const i of new Set(indices)) {
      const both = ['spruce', 'cedar'].includes(look.gadget);
      const a = smooth(both ? Math.abs(p.getX(i)) : -p.getX(i), 0.32, 0.57);
      if (both && p.getX(i) > 0) {
        p.setY(i, 1.39 + (p.getY(i) - 1.39) * (1 - 0.55 * a));
        p.setZ(i, -0.025 + (p.getZ(i) + 0.025) * (1 - 0.5 * a));
        continue;
      }
      if (!a) continue;
      p.setY(i, 1.39 + (p.getY(i) - 1.39) * (1 - 0.35 * a));
      p.setZ(i, -0.002 + (p.getZ(i) - 0.029) * (1 - 0.63 * a) + 0.031);
    }
    p.needsUpdate = true;
  }
  if (slot === 'top' && look.scarf && ['gray', 'black', 'free'].includes(id)) {
    // Gather the hood below the outer wrap while retaining the back folds.
    for (const i of new Set(indices)) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const k = smooth(z, 0.018, 0.096) * smooth(y, 1.344, 1.489) * (1 - smooth(Math.abs(x), 0.123, 0.2));
      p.setXYZ(i, x * (1 - 0.15 * k), y - 0.109 * k, z * (1 - 0.23 * k));
    }
    p.needsUpdate = true;
  }
  // Blend the rear waist into a continuous fall. Bind-space +Z is the back.
  // Leave the placket, sleeve seams, vents, and fine vertical pleats intact.
  if (slot === 'top' && !robes.has(id) && !['combat', 'space', 'werewolf'].includes(id)) {
    for (const i of new Set(indices)) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        ax = Math.abs(x);
      if (y < 0.54 || y > 1.15 || z < 0.025 || ax > 0.18) continue;
      const w =
        smooth(z, 0.028, 0.082) *
        (1 - smooth(ax, 0.115, 0.173)) *
        smooth(y, 0.54, 0.79) *
        (1 - smooth(y, 1.035, 1.15));
      const radius = 0.119 + 0.068 * (1.015 - y) + 0.008 * (1 - smooth(y, 0.785, 1.045));
      const target = radius * Math.sqrt(Math.max(0.08, 1 - (ax / 0.186) ** 2));
      const scale = heritage[id] || id === 'doctoral' ? 0.92 : 1;
      const gap = scale * target - z;
      const ease = w * 0.86 * smooth(z, 0.044, 0.098);
      p.setZ(i, z + ease * T.MathUtils.clamp(gap, -0.024, 0.019));
    }
    p.needsUpdate = true;
  }
  if (slot === 'top' && heritage[id]) openVent(g, indices, ...heritage[id]);
  if (slot === 'top' && id === 'school-b') {
    // Ease the lap of the jacket instead of a polygonal step into the skirt.
    for (const i of new Set(indices)) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        a = Math.abs(x);
      if (y > 0.997 || z > -0.035) continue;
      const w = (1 - smooth(y, 0.878, 0.997)) * (1 - smooth(a, 0.103, 0.174));
      p.setX(i, x * (1 - 0.134 * w));
      p.setY(i, y + w * 0.015 * Math.cos(a * 24));
    }
    const verts = [...new Set(indices)].filter((i) => p.getY(i) < 0.974 && p.getZ(i) < -0.042);
    const adj = new Map(verts.map((i) => [i, new Set()]));
    for (let i = 0; i < indices.length; i += 3)
      for (let j = 0; j < 3; j++) {
        const k = indices[i + j];
        adj
          .get(k)
          ?.add(indices[i + ((j + 1) % 3)])
          .add(indices[i + ((j + 2) % 3)]);
      }
    for (let n = 0; n < 3; n++) {
      const q = p.array.slice();
      for (const [i, neighbors] of adj)
        if (neighbors.size) {
          for (let d = 0; d < 3; d++) {
            let x = 0;
            for (const j of neighbors) x += q[j * 3 + d];
            p.array[3 * i + d] = q[3 * i + d] * 0.7 + (0.3 * x) / neighbors.size;
          }
        }
    }
    p.needsUpdate = true;
  }
  if (slot === 'bottom' && id !== look.top) {
    const full = robes.has(id);
    for (const i of new Set(indices)) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const tucked = smooth(y, full ? 0.545 : 0.817, full ? 0.884 : 1.003);
      const belt = 1 - smooth(y, 0.97, 1.052);
      const ease = full ? (robes.has(look.top) ? 0.056 : 0.24) : 0.062;
      // Keep the band continuous even when a short jumper meets a low trouser waist.
      p.setXYZ(
        i,
        x * (1 - ease * tucked),
        y + (full ? 0 : 0.026) * tucked * clamp(belt + 0.5, 0, 1),
        z * (1 - (ease + 0.055) * tucked) - (full && !robes.has(look.top) ? 0.018 : 0.004) * tucked
      );
    }
    p.needsUpdate = true;
  }
  if (slot === 'vest' && id !== look.top) {
    for (const i of new Set(indices)) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        k = smooth(Math.abs(x), 0.036, 0.097);
      // Tuck the waistcoat returns under the outer lapels.
      p.setXYZ(i, x * 0.975, y, z + 0.008 * k);
    }
    p.needsUpdate = true;
  }
  if (slot === 'tie' && id !== look.top) {
    for (const i of new Set(indices)) {
      const y = p.getY(i),
        z = p.getZ(i),
        w = smooth(-z, 0.018, 0.08);
      const face = look.top === 'doctoral' ? 0.164 : look.vest ? 0.131 : 0.124;
      const tuck = look.vest ? (1 - smooth(y, 1.15, 1.255)) * 0.018 : 0;
      p.setZ(i, z + (tuck - Math.max(0, face - -z)) * w * (1 - smooth(y, 1.31, 1.436)));
    }
    p.needsUpdate = true;
  }
}

export function textileMotion(id, materials, skin) {
  const armAlbedo = { value: skin.map },
    armTint = { value: skin.color };
  const solve = edgeSprings(),
    drive = { value: solve.out };
  const profile = { value: new T.Vector3(1, 1, 1) },
    seated = { value: 0 };
  const silk = robes.has(id),
    kind = kinds[id] || 0;
  for (const m of materials) {
    if (m.isOutline || (!m.isMeshStandardMaterial && !m.isMToonMaterial)) continue;
    if (/footwear/i.test(m.name) && ['links', 'tennis', 'riviera'].includes(id)) {
      const prev = m.onBeforeCompile.bind(m);
      m.onBeforeCompile = (shader, r) => {
        prev(shader, r);
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          outgoingLight=mix(outgoingLight,diffuseColor.rgb,.59);
          #include <opaque_fragment>`
        );
      };
      continue;
    }
    if (/metal|buckle|acetate|crest|footwear|sandal|calf|shoe|pen|laceups/i.test(m.name)) continue;
    const bareLeg =
      (id === 'tennis' && /Pressed cloth/.test(m.name)) ||
      (id === 'shoreline' && /Shin surface/.test(m.name));
    const snowy = lab.has(id) && /Gabardine|Stitched lapels|White coat|Facings and pockets/.test(m.name);
    const coat =
      /Gabardine|Stitched lapels|White coat|Facings|Embroidered|Woven binding|Pleated|Indigo/.test(m.name);
    const tie = /tie/i.test(m.name);
    const tennis = id === 'tennis' && /Gabardine|Stitched lapels|Pressed cloth/.test(m.name);
    const skirt = /Pleated silk|Indigo waves/.test(m.name);
    const print = /Embroidered|Indigo/.test(m.name);
    const strength = tennis ? 0.64 : snowy ? 0.57 : silk ? 0.35 : 0.24;
    const suit = kind === 5 && /Gabardine|Stitched lapels|waistcoat|Pressed cloth/.test(m.name);
    if (id === 'doctor' && m.isMToonMaterial && /Onepiece|Tops/.test(m.name)) {
      m.color.multiplyScalar(0.91);
      m.shadeColorFactor?.multiplyScalar(0.89);
    }
    if (suit) m.roughness = 0.47;
    const old = m.onBeforeCompile.bind(m),
      cache = m.customProgramCacheKey();
    m.customProgramCacheKey = () =>
      [cache, id, snowy, coat, tie, print, tennis, skirt, suit, bareLeg].join('.');
    m.onBeforeCompile = (shader, r) => {
      old(shader, r);
      shader.uniforms.edgeDisplacement = drive;
      shader.uniforms.seated = seated;
      shader.uniforms.fabricDisplay = profile;
      shader.fragmentShader =
        'uniform vec3 fabricDisplay;\n' +
        shader.fragmentShader.replace(
          '#include <colorspace_fragment>',
          `
        float lum=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
        float temperature=fabricDisplay.z-1.0;
        gl_FragColor.rgb=max(vec3(0.),mix(vec3(lum),gl_FragColor.rgb,fabricDisplay.y))*fabricDisplay.x*
          vec3(1.+temperature,1.,1.-temperature);
        #include <colorspace_fragment>`
        );
      shader.vertexShader =
        'attribute float hemWeight; uniform vec3 edgeDisplacement[6]; uniform float seated; varying vec3 textileCoord;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        textileCoord=position;
        if(hemWeight>0.){
          float side=smoothstep(-.068,.068,position.x);
          float rear=smoothstep(-.079,.079,position.z);
          vec3 back=mix(edgeDisplacement[0],edgeDisplacement[3],side);
          vec3 front=mix(edgeDisplacement[1],edgeDisplacement[4],side);
          vec3 edge=mix(edgeDisplacement[2],edgeDisplacement[5],side);
          float panel=smoothstep(.01,.17,abs(position.x))*(1.-smoothstep(.034,.157,abs(position.z)));
          vec3 delta=mix(mix(front,back,rear),edge,panel);
          vec2 axis=position.xz/max(.04,length(position.xz));
          float inward=min(0.,dot(axis,delta.xz)+.005);
          delta.xz-=inward*axis;
          transformed+=delta*hemWeight*(1.-.95*seated);
        }
        ${
          skirt
            ? `float drop=max(0.,.98-position.y);
        float knee=min(drop,.426);
        float around=clamp(-position.z/.145,-1.,1.);
        transformed.z-=seated*knee*(1.+.09*around);
        transformed.y+=seated*(knee-.015*drop+.115*around*smoothstep(0.,.16,knee)*(1.-smoothstep(.36,.57,drop)));`
            : ''
        }
        `
        );
      // Pull only the trailing part of an overcoat forward onto the seat.
      if (
        !skirt &&
        /Gabardine|Stitched lapels|White coat|Facings|Embroidered|Woven binding|Onepiece|Tops_/i.test(
          m.name
        )
      ) {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <skinning_vertex>',
          `#include <skinning_vertex>
          if(seated>0.0 && position.y>.24 && position.y<.965 && abs(position.x)<.26){
            float tuck=(1.-smoothstep(.895,.965,position.y))*smoothstep(-.04,.058,transformed.z)*seated;
            float fold=max(0.,.919-position.y);
            transformed.y=mix(transformed.y,max(transformed.y,.912+abs(position.x)*.025+.008*sin(27.*fold)),tuck);
            transformed.z-=tuck*min(.305,fold*.78);
          }`
        );
      }
      if (m.isMToonMaterial) return;
      if (bareLeg) {
        shader.uniforms.legSource = armAlbedo;
        shader.uniforms.legTint = armTint;
        shader.fragmentShader =
          'uniform sampler2D legSource;uniform vec3 legTint;\n' + shader.fragmentShader;
        shader.vertexShader = shader.vertexShader.replace(
          'textileCoord=position;',
          `
          textileCoord=position;
          float h=position.y;
          float calf=smoothstep(.19,.35,h)*(1.-smoothstep(.38,.49,h));
          float taper=smoothstep(.08,.18,h)*(1.-smoothstep(.19,.31,h));
          float quad=smoothstep(.51,.63,h)*(1.-smoothstep(.64,.696,h));
          float side=sign(position.x);
          transformed.x+=(position.x-side*.088)*(.115*calf-.10*taper+.078*quad)+side*(.003*calf-.002*quad);
          transformed.z+=(position.z-.03)*(.11*calf-.08*taper)+.006*calf;
        `
        );
      }
      shader.fragmentShader =
        'varying vec3 textileCoord;\n' +
        shader.fragmentShader
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
       ${
         print
           ? `float motif=1.-smoothstep(.66,.984,min(sampledDiffuseColor.r,min(sampledDiffuseColor.g,sampledDiffuseColor.b)));
        diffuseColor.rgb=mix(vec3(1.),sampledDiffuseColor.rgb,motif);`
           : ''
       }`
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
        ${print ? `diffuseColor.rgb=mix(diffuseColor.rgb,${id === 'matsuri' ? 'vec3(.44,.56,.77)' : 'sampledDiffuseColor.rgb'},motif*${id === 'matsuri' ? '.62' : id === 'bamboo' ? '.18' : '.81'});` : ''}
        vec2 q=vec2(textileCoord.x+.43*textileCoord.z,textileCoord.y+.17*textileCoord.z);
        float meshRate=max(length(dFdx(q)),length(dFdy(q)));
        vec2 u=q*2490.;
        float twill=sin(u.x*.64+sin(.27*u.y)+u.y*.78);
        float warp=sin(u.x*1.42)*sin(u.y*1.03)+.41*twill;
        float hue=fract(sin(dot(floor(u*.8),vec2(19.38,31.53)))*7812.75)-.5;
        float yarn=(warp*.082+.125*hue)*(1.-smoothstep(.00044,.0027,meshRate));
        float weave=${
          [
            '.026*cos(482.*q.x+367.*q.y)',
            '.11*sin(q.x*513.+sign(sin(q.x*143.))*q.y*622.)+.080*pow(abs(cos(q.y*63.)),17.)+.110*pow(abs(cos(q.x*63.)),18.)',
            '.122*pow(abs(cos(q.x*210.)),22.)',
            '.068*sin(q.x*822.+2.2*sin(q.y*501.))',
            '.052*cos(q.y*845.)+.04*sin(q.x*133.)',
            '.049*sin(q.x*277.-q.y*442.)',
          ][kind]
        };
        diffuseColor.rgb*=1.+yarn+weave*(1.-smoothstep(.001,.006,meshRate));
        ${tennis ? 'float cotton=smoothstep(.42,.68,diffuseColor.b)*smoothstep(.56,.92,textileCoord.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.945,.959,.998)*(1.+yarn*.88),cotton*.78);' : ''}
        ${snowy ? 'float whiteMask=smoothstep(.49,.85,diffuseColor.g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.928,.954,1.)*(1.+yarn*.86+.031*warp/(1.+800.*meshRate)),whiteMask*.45);' : ''}`
          )
          .replace(
            '#include <opaque_fragment>',
            `outgoingLight=mix(outgoingLight,diffuseColor.rgb,${strength});
        ${snowy ? 'outgoingLight+=whiteMask*vec3(.026,.038,.062);' : ''}
        ${
          suit
            ? `float silkEdge=1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);
          float nap=sin(textileCoord.y*48.+sin(textileCoord.x*12.)*2.2);
          outgoingLight+=diffuseColor.rgb*(.14*pow(silkEdge,1.2)+.047*nap+.027);
          outgoingLight+=vec3(.035,.032,.023)*pow(silkEdge,2.8);`
            : ''
        }
        ${
          bareLeg
            ? `if(textileCoord.y<${id === 'tennis' ? '.698' : '.74'}){
          vec3 arm=texture2D(legSource,vec2(.04044551,.41286242)).rgb;
          float facing=clamp(dot(normal,normalize(vec3(-.35,.5,.8))),0.,1.);
          outgoingLight=arm*legTint*vec3(1.104,1.152,1.319)*(.87+.169*facing);
        }`
            : ''
        }
        #include <opaque_fragment>`
          );
    };
  }
  return (dt, yaw, slide, up, hand, step = 0, display, sit = 0, legs) => {
    armAlbedo.value = skin.map;
    armTint.value = skin.color;
    if (display) profile.value.fromArray(display);
    seated.value = sit;
    solve.advance(dt, yaw, slide, up, hand.y + 0.6 * hand.x, step, legs);
  };
}
