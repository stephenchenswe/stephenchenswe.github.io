import * as T from '../vendor/three/build/three.module.js';
import { edgeSprings } from './hem.js?v=777';
import { skirt } from '../../../atelier/faculty.js?v=777';

const installed = new WeakSet();
export function clothFaces(materials) {
  for (const m of materials) {
    if (!m || installed.has(m)) continue;
    installed.add(m);
    // An expanded black outline projected through an opening looks like a lining.
    if (m.isOutline) {
      m.visible = false;
      continue;
    }
    m.side = T.DoubleSide;
    if (m.isMToonMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial) {
      const previous = m.onBeforeCompile,
        stamp = m.customProgramCacheKey();
      m.customProgramCacheKey = () => stamp + '-lining';
      m.onBeforeCompile = (shader, r) => {
        previous.call(m, shader, r);
        // Retain the outward normal, including tangent-space normal mapping,
        // on the reverse of a thin cloth. UV, light and albedo stay identical.
        shader.fragmentShader = shader.fragmentShader
          .replace(/gl_FrontFacing\s*\?\s*1\.0\s*:\s*-1\.0/g, '1.0')
          .replace(
            '#include <normal_fragment_begin>',
            T.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing\s*\?\s*1\.0\s*:\s*-1\.0/g, '1.0')
          );
      };
    }
    m.needsUpdate = true;
  }
}

// Existing garment weights already follow the native VRM solver. Other panels
// use the exported six chains, pinned at the waist, shoulder or tie knot.
export function drape(panels, body, look) {
  const pieces = [],
    isSkirt = skirt(look);
  for (const o of panels) {
    const role = o.userData.panelRole || o.userData.layer;
    if (!['top', 'tie', 'bottom'].includes(role)) continue;
    const g = o.geometry,
      { position: p, skinIndex: joint, skinWeight: weight } = g.attributes;
    const spring = o.skeleton.bones.map((b) => /Skirt|Cloth|Coat|Ribbon|Sleeve/i.test(b.name));
    let floor = Infinity, top = -Infinity;
    const vertices = g.index ? new Set(g.index.array) : Array.from({ length: p.count }, (_, i) => i);
    for (const i of vertices) {
      floor = Math.min(floor, p.getY(i));
      top = Math.max(top, p.getY(i));
    }
    const tie = role === 'tie',
      lower = role === 'bottom',
      loose = (lower && isSkirt) || (!lower && floor < body.rest.hip.y - 0.12);
    const pin = tie ? top : loose ? Math.min(top, body.rest.hip.y + 0.044) : top;
    const span = Math.max(0.034, pin - floor),
      amount = tie ? 0.29 : loose ? 0.77 : lower ? 0.046 : 0.085;
    const list = [];
    for (const i of vertices) {
      // A driven ribbon can share a primitive with an unweighted cuff.
      let native = 0;
      for (let k = 0; k < 4; k++) {
        if (spring[joint.getComponent(i, k)]) native += weight.getComponent(i, k);
      }
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const t = T.MathUtils.smoothstep(pin - y, 0, span);
      const gain = (1 - Math.min(1, native)) * amount * t * (loose ? 1 - T.MathUtils.smoothstep(Math.abs(x), 0.31, 0.5) : 1);
      if (gain < 0.0001) continue;
      const side = x < 0 ? 0 : 3,
        blend = Math.abs(x) / (Math.abs(x) + Math.abs(z) + 0.0001);
      list.push({ i, x, y, z, gain, side: side + 2, center: side + Number(z < 0), blend });
    }
    if (list.length) pieces.push({ p, list,loose });
  }
  if (!pieces.length) return null;
  const solver = edgeSprings();
  function advance(dt, yaw, params, joints, step) {
    solver.advance(dt, yaw, params.slide || 0, params.up || 0, joints[1].wrist.y, step || 0, joints.legs);
    for (const { p, list,loose } of pieces) {
      for (const { i, x, y, z, gain, side, center, blend } of list) {
        const a = solver.out[center],
          b = solver.out[side],
          u = gain * (1 - blend),
          v = gain * blend;
        const dx = a.x * u + b.x * v,
          dz = a.z * u + b.z * v;
        // Limit inward travel around the active leg, keeping the bind silhouette.
        const r = Math.hypot(x, z) || 1,
          protect = Math.min(0, (x * dx + z * dz) / r + 0.0015);
        const arc=loose&&params.walk?.campus?params.walk.stride*gain:0;
        const ease=arc*Math.min(.101,.022+.108*Math.abs(step));
        p.setXYZ(i, x + dx - (protect * x) / r+ease*x/r*.43, y + a.y * u + b.y * v, z + dz - (protect * z) / r+ease*z/r);
      }
      p.needsUpdate = true;
    }
  }
  advance.reset = () => {
    for (const { p, list } of pieces) {
      for (const { i, x, y, z } of list) p.setXYZ(i, x, y, z);
      p.needsUpdate = true;
    }
  };
  return advance;
}
