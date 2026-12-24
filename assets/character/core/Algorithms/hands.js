import * as T from '../vendor/three/build/three.module.js';

export function finishHands(mesh) {
  const g = mesh.geometry,
    a = g.attributes,
    pos = a.position,
    norm = a.normal,
    count = pos.count;
  const fields = Object.keys(a),
    arrays = {},
    edges = new Map(),
    V = T.Vector3;
  for (const key of fields) arrays[key] = Array.from(a[key].array);
  const isHand = (i) => Math.abs(pos.getX(i)) > 0.646;
  const near = (i) => isHand(i) || pos.getY(i) < 0.17;
  const at = (attr, i) => new V().fromBufferAttribute(attr, i);
  const hand = [],
    digit = [],
    crease = [];
  for (let i = 0; i < count; i++) {
    if (!isHand(i)) continue;
    hand.push(i);
    const bone = mesh.skeleton.bones[a.skinIndex.getX(i)]?.name || '';
    digit[i] = bone.replace(/[123]$/, '');
    const blends = 1 - Math.abs(2 * a.skinWeight.getX(i) - 1);
    crease[i] = /Thumb|Index|Middle|Little|Ring/.test(bone) ? blends * blends : 0;
  }
  const detail = new Float32Array(count * 3);

  for (const i of hand) {
    const p = at(pos, i),
      n = at(norm, i),
      w = T.MathUtils.smoothstep(Math.abs(p.x), 0.645, 0.694);
    let shade = 0;
    for (const j of hand) {
      if (digit[i] === digit[j]) continue;
      const x = pos.getX(j) - p.x,
        y = pos.getY(j) - p.y,
        z = pos.getZ(j) - p.z,
        d = x * x + y * y + z * z;
      if (d < 1e-9 || d > 0.00059) continue;
      shade = Math.max(shade, ((x * n.x + y * n.y + z * n.z) / Math.sqrt(d)) * (1 - d / 0.00059));
    }
    detail.set([w, w * (0.21 * shade + 0.048 * crease[i]), crease[i]], 3 * i);
  }
  const foot = [];
  for (let i = 0; i < count; i++) if (pos.getY(i) < 0.17) foot.push(i);
  for (const i of foot) {
    const p = at(pos, i),
      n = at(norm, i);
    let shade = 0;
    if (p.z < -0.072)
      for (const j of foot) {
        const dx = pos.getX(j) - p.x,
          dy = pos.getY(j) - p.y,
          dz = pos.getZ(j) - p.z;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < 1e-9 || d > 0.00019) continue;
        shade = Math.max(shade, ((n.x * dx + n.y * dy + n.z * dz) / Math.sqrt(d)) * (1 - d / 0.00019));
      }
    const arch = Math.max(n.y, 0),
      z = p.z * 1000;
    const tendon = arch * Math.exp(-(((z + 101) / 6) ** 2));
    const ankle = Math.exp(-(((p.y - 0.076) / 0.021) ** 2)) * 0.37;
    crease[i] = tendon + ankle;
    const contact = 0.115 * (1 - T.MathUtils.smoothstep(p.y, 0.006, 0.023));
    detail.set([1, 0.27 * shade + 0.042 * tendon + contact, 0.42 * crease[i]], 3 * i);
  }
  arrays.handDetail = Array.from(detail);
  function mid(i, j) {
    const key = Math.min(i, j) * count + Math.max(i, j);
    if (edges.has(key)) return edges.get(key);
    const id = arrays.position.length / 3;
    edges.set(key, id);
    const p = at(pos, i),
      q = at(pos, j),
      u = at(norm, i),
      v = at(norm, j);
    const delta = q.clone().sub(p),
      n = u.clone().add(v).normalize();
    const lift = T.MathUtils.clamp(delta.dot(v.sub(u)) * 0.125, 0, 0.00072);
    const ridge = (crease[i] + crease[j]) * 0.5 * Math.max(0, n.y) * 0.00032;
    arrays.position.push(
      ...p
        .lerp(q, 0.5)
        .addScaledVector(n, lift + ridge)
        .toArray()
    );
    arrays.normal.push(...n.toArray());
    const weights = new Map();
    for (const k of [i, j])
      for (let r = 0; r < 4; r++) {
        const b = a.skinIndex.getComponent(k, r);
        weights.set(b, (weights.get(b) || 0) + a.skinWeight.getComponent(k, r));
      }
    const best = Array.from(weights)
      .sort((x, y) => y[1] - x[1])
      .slice(0, 4);
    const total = best.reduce((sum, pair) => sum + pair[1], 0) || 1;
    for (let r = 0; r < 4; r++) {
      arrays.skinIndex.push(best[r]?.[0] ?? 0);
      arrays.skinWeight.push((best[r]?.[1] ?? 0) / total);
    }
    for (const key of [...fields, 'handDetail']) {
      if (['position', 'normal', 'skinWeight', 'skinIndex'].includes(key)) continue;
      const size = a[key]?.itemSize || 3,
        src = a[key]?.array || detail;
      for (let k = 0; k < size; k++) arrays[key].push((src[size * i + k] + src[size * j + k]) * 0.5);
    }
    return id;
  }
  let length = count;
  for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
    if (!m.isMToonMaterial || m.isOutline) continue;
    const compile = m.onBeforeCompile.bind(m),
      oldKey = m.customProgramCacheKey();
    m.customProgramCacheKey = () => oldKey + '-skin-v3';
    m.onBeforeCompile = (s, r) => {
      compile(s, r);
      s.vertexShader =
        'attribute vec3 handDetail; varying vec3 vFinger; varying vec3 skinPoint;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n vFinger=handDetail; skinPoint=position;'
        );
      s.fragmentShader =
        `varying vec3 vFinger; varying vec3 skinPoint;
        float nail(vec2 p,vec2 center,vec2 span){
          vec2 d=abs((p-center)/span);
          return 1.-smoothstep(.68,1.09,dot(d*d,d));
        }
        vec4 skinTone(vec4 base){
          if(abs(skinPoint.x)>.606 && base.a<.99)
            return vec4(mix(vec3(.96,.81,.74),base.rgb,base.a),1.);
          if(skinPoint.y>.205)return base;
          vec2 p=vec2(abs(skinPoint.x),-skinPoint.z)*1000.;
          float plate=nail(p,vec2(69.5,133.),vec2(5.7,4.6))
             +nail(p,vec2(83.,135.),vec2(4.25,4.))
             +nail(p,vec2(95.7,133.),vec2(3.85,3.7))
             +nail(p,vec2(107.,128.),vec2(3.6,3.4))
             +nail(p,vec2(117.7,119.),vec2(3.1,3.));
          plate*=smoothstep(.015,.021,skinPoint.y);
          float top=smoothstep(.009,.055,skinPoint.y);
          vec3 tone=mix(vec3(.884,.666,.562),vec3(.955,.810,.733),top);
          float toes=smoothstep(98.,123.,p.y);
          tone+=toes*vec3(.031,.013,.017);
          tone=mix(tone,vec3(.984,.787,.746),plate*.83);
          float skin=smoothstep(.55,.86,base.r)*(1.-smoothstep(.79,.89,base.g))*base.a;
          tone=mix(tone,base.rgb,skin*.24*(1.-plate));
          return mix(vec4(tone,1.),base,smoothstep(.164,.205,skinPoint.y));
        }
      ` +
        s.fragmentShader
          .replace('texture2D( map, mapUv )', 'skinTone(texture2D( map, mapUv ))')
          .replace(
            'texture2D( shadeMultiplyTexture, shadeMultiplyTextureUv )',
            'skinTone(texture2D( shadeMultiplyTexture, shadeMultiplyTextureUv ))'
          )
          .replace(
            'mapN.xy *= normalScale;',
            'mapN.xy *= normalScale * (1.0 + 0.32*vFinger.x + 0.18*vFinger.z);'
          )
          .replaceAll(
            'gl_FragColor = vec4( col, diffuseColor.a );',
            `
          {
            float grain = 0.61 + vFinger.z * .15;
            vec3 highlightDir = normalize(normalize(vViewPosition) + normalize(vec3(-.45,.74,.64)));
            float sheen = pow(max(0.,dot(normal,highlightDir)), 2.0 / pow(grain,4.));
            gl_FragColor=vec4(col*(1.-vFinger.y)+vec3(.018,.014,.012)*sheen*vFinger.x, diffuseColor.a);
          }`
          );
    };
  }
  return (indices) => {
    const out = [];
    for (let k = 0; k < indices.length; k += 3) {
      let i = indices[k],
        j = indices[k + 1],
        l = indices[k + 2];
      const n = Number(near(i)) + Number(near(j)) + Number(near(l));
      if (n < 2) {
        out.push(i, j, l);
        continue;
      }
      if (n === 2) {
        if (!near(i)) [i, j, l] = [j, l, i];
        else if (!near(j)) [i, j, l] = [l, i, j];
        const x = mid(i, j);
        out.push(i, x, l, x, j, l);
        continue;
      }
      const x = mid(i, j),
        y = mid(j, l),
        z = mid(l, i);
      out.push(i, x, z, x, j, y, z, y, l, x, y, z);
    }
    if (length !== arrays.position.length / 3) {
      g.dispose();
      for (const key of fields) {
        const old = a[key];
        g.setAttribute(
          key,
          new T.BufferAttribute(new old.array.constructor(arrays[key]), old.itemSize, old.normalized)
        );
      }
      g.setAttribute('handDetail', new T.Float32BufferAttribute(arrays.handDetail, 3));
      length = arrays.position.length / 3;
    }
    return new T.BufferAttribute(new Uint32Array(out), 1);
  };
}
