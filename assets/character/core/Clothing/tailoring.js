import { eveningDress } from './gowns.js?v=777';
import { compressed } from '../Algorithms/transfers.js?v=777';
// Clothing coordinates and joint weights for the Department Chair skeleton.
// Only garment blocks are in chair-fit.bin. All surfaces come from the models.
import * as T from '../vendor/three/build/three.module.js';
import { footwear } from './sandals.js?v=777';
import { drape, clothFaces } from './panels.js?v=777';
import { surface } from './surface.js?v=777';
import { fitTorso } from './proportions.js?v=777';
const folder = new URL('../../extensions/Faculty/', import.meta.url);
const garment = ['top', 'bottom', 'tie', 'shoes'];
const clamp = T.MathUtils.clamp;
async function readFit(id) {
  const r = await compressed(new URL('chair-fit.bin', folder));
  if (!r.ok) throw Error('Missing measurements for ' + id);
  const stream = (r.body || new Blob([await r.arrayBuffer()]).stream()).pipeThrough(
    new DecompressionStream('gzip')
  );
  const u = new Uint8Array(await new Response(stream).arrayBuffer()),
    end = u.indexOf(10);
  const data = JSON.parse(new TextDecoder().decode(u.subarray(0, end)));
  if (data.name !== id) throw Error('Wrong fit for ' + id);
  const bytes = u.slice(end + 1);
  function reader(offset) {
    return function (type, n) {
      const a =
        offset % type.BYTES_PER_ELEMENT
          ? new type(bytes.buffer.slice(offset, offset + n * type.BYTES_PER_ELEMENT))
          : new type(bytes.buffer, offset, n);
      offset += a.byteLength;
      return a;
    };
  }
  function make(source, role, o, i) {
    const [start, n, total] = data.parts[source][role][i];
    const read = reader(start),
      g = new T.BufferGeometry(),
      geo = o.geometry;
    const index = geo.index.array;
    const ids = Array.from(new Set(index)).sort((a, b) => a - b);
    if (ids.length !== n || index.length !== total)
      throw Error('Unexpected cut for ' + source + ' ' + role);
    const reverse = new Uint32Array(ids[n - 1] + 1);
    const uv = new Float32Array(n * 2),
      normal = new Float32Array(n * 3);
    for (let l = 0; l < n; l++) {
      const j = ids[l];
      reverse[j] = l;
      uv[2 * l] = geo.attributes.uv.getX(j);
      uv[2 * l + 1] = geo.attributes.uv.getY(j);
      for (let c = 0; c < 3; c++) normal[l * 3 + c] = geo.attributes.normal.getComponent(j, c);
    }
    g.setIndex(
      new T.BufferAttribute(
        Uint16Array.from(index, (x) => reverse[x]),
        1
      )
    );
    g.setAttribute(
      'position',
      new T.BufferAttribute(
        Float32Array.from(read(Int16Array, n * 3), (x) => x / 16000),
        3
      )
    );
    g.setAttribute('skinIndex', new T.BufferAttribute(read(Uint16Array, n * 4).slice(), 4));
    g.setAttribute(
      'skinWeight',
      new T.BufferAttribute(
        Float32Array.from(read(Uint16Array, n * 4), (x) => x / 65535),
        4
      )
    );
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.computeVertexNormals();
    const a = g.attributes.normal;
    for (let l = 0; l < n; l++) {
      const v = new T.Vector3().fromBufferAttribute(a, l),
        orig = new T.Vector3().fromArray(normal, l * 3);
      if (v.dot(orig) < 0) v.negate();
      v.lerp(orig, 0.62).normalize();
      a.setXYZ(l, v.x, v.y, v.z);
    }
    for (const group of geo.groups) g.addGroup(group.start, group.count, group.materialIndex);
    return g;
  }
  return { data, make };
}

function add(host, geometry, material, name, role) {
  const obj = new T.SkinnedMesh(geometry, material);
  obj.name = name;
  obj.frustumCulled = false;
  obj.userData.layer = role;
  obj.bind(host.skeleton, host.bindMatrix);
  obj.normalizeSkinWeights();
  obj.position.copy(host.position);
  obj.scale.copy(host.scale);
  obj.quaternion.copy(host.quaternion);
  host.parent.add(obj);

  return obj;
}

function finishCuff(g, id, part, rest) {
  const p = g.attributes.position,
    end = Math.abs(rest.wrist.x);
  const shell = { 'visiting-scholar': 0, 'associate-professor': 1, 'doctoral-candidate': 0 }[id];
  if (shell !== undefined && (part === shell || part === shell + 2)) {
    // Separate the opaque sleeve from its lining where both touch the elbow.
    const start = Math.abs(rest.arm.x),
      span = end - start;
    for (let i = 0; i < p.count; i++) {
      const u = (Math.abs(p.getX(i)) - start) / span;
      const blend = T.MathUtils.smoothstep(u, 0.37, 0.535) * (1 - T.MathUtils.smoothstep(u, 0.74, 0.96));
      if (!blend) continue;
      const dy = p.getY(i) - T.MathUtils.lerp(rest.arm.y, rest.wrist.y, u);
      const dz = p.getZ(i) + T.MathUtils.lerp(rest.arm.z, rest.wrist.z, u);
      const r = Math.hypot(dy, dz);
      if (r < 0.007 || r > 0.142) continue;
      const scale = (blend * (part === shell ? 0.009 : -0.0025)) / r;
      p.setY(i, p.getY(i) + dy * scale);
      p.setZ(i, p.getZ(i) + dz * scale);
    }
    p.needsUpdate = true;
  }
  if (id === 'associate-professor' && part === 8) {
    // The long glove continues inside an opaque bell sleeve. Stop its hidden
    // backing short of the elbow so the two layers can flex independently.
    const cut = end - 0.07,
      tri = g.index.array,
      keep = [];
    for (let i = 0; i < tri.length; i += 3) {
      if (
        Math.max(Math.abs(p.getX(tri[i])), Math.abs(p.getX(tri[i + 1])), Math.abs(p.getX(tri[i + 2]))) > cut
      )
        keep.push(tri[i], tri[i + 1], tri[i + 2]);
    }
    if (keep.length) {
      g.setIndex(keep);
      for (const group of g.groups) group.count = keep.length;
    }
  }
  if (id === 'college-fellow' && part === 3) {
    // The robe cuff surrounds a separate white cuff. Keep the inner and
    // outer layers concentric through the last part of the forearm.
    const radius = (0.056 * rest.head.y) / 1.5;
    for (let i = 0; i < p.count; i++) {
      const x = Math.abs(p.getX(i)),
        amount = T.MathUtils.smoothstep(x, end - 0.178, end - 0.103);
      if (amount === 0) continue;
      const y = p.getY(i) - rest.wrist.y,
        z = p.getZ(i) + rest.wrist.z;
      const r = Math.hypot(y, z);
      if (r < 0.012 || r > 0.105) continue;
      const scale = 1 + (amount * (Math.hypot(Math.max(0, r - radius), 0.01) + radius - r)) / r;
      p.setY(i, rest.wrist.y + scale * y);
      p.setZ(i, scale * z - rest.wrist.z);
    }
    p.needsUpdate = true;
  }
}

function profileFor(e, list, cut) {
  const edge = new Float32Array(205),
    arm = e.rest.arm.y,
    hip = e.rest.hip.y,
    wrist = -e.rest.wrist.x;
  let hipEdge = 0,
    band = 0.021;
  for (const o of list) {
    const g = o.geometry,
      p = g.attributes.position;
    for (const i of new Set(g.index.array)) {
      const x = Math.abs(p.getX(i)),
        y = p.getY(i),
        z = p.getZ(i),
        row = Math.round(y * 100);
      if (x < 0.147 && row >= 0 && row < 205) {
        edge[row] = Math.max(edge[row], -z);
      }
      if (
        o.userData.layer === 'body' &&
        y > hip - 0.24 &&
        y < hip + 0.032 &&
        Math.abs(z) < 0.118 &&
        x < 0.3
      )
        hipEdge = Math.max(x, hipEdge);
      if (!o.userData.evening && Math.abs(x - Math.abs(wrist) + 0.025) < 0.012 && Math.abs(y - arm) < 0.072)
        band = Math.max(band, Math.hypot(y - arm, z + e.rest.wrist.z));
    }
  }
  const depth = (y) => {
    const row = Math.round(y * 100);
    let z = 0.035;
    for (let i = Math.max(0, row - 3); i <= Math.min(204, row + 3); i++)
      z = Math.max(z, edge[i] - 0.003 * Math.abs(i - row));
    return z;
  };
  depth.shoulder = arm;
  depth.rim = () => clamp(depth(arm), 0.077, 0.154);
  return {
    headSpan: clamp((e.skull?.width || 0.086) / 0.086, 0.88, 1.16),
    hipEdge: clamp(Math.max(hipEdge + 0.027, cut + 0.028), 0.16, (0.375 * e.rest.head.y) / 1.55),
    band: clamp(band, 0.021, 0.056),
    depth,
    height: e.rest.head.y,
    hip,
    arm,
  };
}
// Some source outfits store cuffs, belts and skirts inside "Tops" primitives.
// Assign each panel once. A shared panel stays intact until its two halves
// actually come from different items.
const cutList = {
  'research-associate': { lower: [0, 2] },
  'visiting-scholar': { lower: [3, 4, 5, 6], boots: [7], trim: [0] },
  'associate-professor': { lower: [4, 5, 6, 7], boots: [9], trim: [0] },
  'laboratory-supervisor': { split: [5], lining: [0] },
  'research-director': { split: [5], lining: [0] },
  'faculty-fellow': { split: [5, 7], lower: [0, 6], boots: [2], trim: [0] },
  'visiting-professor': { split: [5, 7], lower: [0, 6], boots: [2], trim: [0] },
  'senior-scientist': { split: [0] },
  'studio-lecturer': { split: [0] },
  'laboratory-assistant': { lower: [0], split: [2] },
  'research-scientist': { split: [1] },
  'doctoral-candidate': { trim: [0] },
  'graduate-fellow': { split: [0] },
  'fellow-apron': { split: [0] },
  'fellow-bluebell': { split: [0] },
  'fellow-iris': { split: [0] },
};
function layers(next) {
  const result = [];
  for (const source of new Set(garment.map((role) => next[role]).filter(Boolean))) {
    const id = source.profile.id,
      plan = cutList[id] || {};
    for (const slot of garment)
      for (const [i, mesh] of source.groups[slot].entries()) {
        // The exported padded glove shares the skin UV layout. Transfer its
        // fabric to the actual hand and forearm in surface.js.
        if (
          slot === 'top' &&
          ((id === 'graduate-fellow' && i === 1) || (id === 'associate-professor' && i === 8))
        )
          continue;
        let role = slot,
          section = '';
        if (slot === 'bottom' && plan.trim?.includes(i)) role = 'shoes';
        if (slot === 'top') {
          if (plan.lower?.includes(i)) role = 'bottom';
          if (plan.boots?.includes(i)) role = 'shoes';
          if (
            plan.lining?.includes(i) &&
            (source !== next.body || source !== next.bottom || source !== next.top)
          )
            continue;
          if (plan.split?.includes(i)) {
            if (next.top !== source && next.bottom !== source) continue;
            if (next.top !== next.bottom) role = section = next.top === source ? 'top' : 'bottom';
          }
        }
        if (next[role] === source) result.push({ source, slot, i, mesh, role, section });
      }
  }
  return result;
}
// Cut only triangles crossing the waist. Interpolate UVs and merge coincident
// bone influences at the crossing so the new edge follows the original folds.
function splitPanel(input, section, level) {
  const a = input.attributes,
    tri = input.index.array,
    top = section === 'top';
  const out = new T.BufferGeometry(),
    indices = [],
    vert = new Map(),
    edges = new Map();
  const names = ['position', 'normal', 'uv', 'skinIndex', 'skinWeight'];
  const arrays = Object.fromEntries(names.map((k) => [k, []]));
  function point(i) {
    if (vert.has(i)) return vert.get(i);
    const r = arrays.position.length / 3;
    vert.set(i, r);
    for (const k of names) for (let c = 0; c < a[k].itemSize; c++) arrays[k].push(a[k].getComponent(i, c));
    return r;
  }
  function crossing(i, j) {
    if (i > j) [i, j] = [j, i];
    const key = i * 65536 + j;
    if (edges.has(key)) return edges.get(key);
    const f = (level - a.position.getY(i)) / (a.position.getY(j) - a.position.getY(i));
    if (f <= 0.00001) return point(i);
    if (f >= 0.99999) return point(j);
    const r = arrays.position.length / 3;
    edges.set(key, r);
    for (const k of ['position', 'normal', 'uv'])
      for (let c = 0; c < a[k].itemSize; c++)
        arrays[k].push(T.MathUtils.lerp(a[k].getComponent(i, c), a[k].getComponent(j, c), f));
    const weights = new Map();
    for (const [v, s] of [
      [i, 1 - f],
      [j, f],
    ])
      for (let c = 0; c < 4; c++) {
        const k = a.skinIndex.getComponent(v, c);
        weights.set(k, (weights.get(k) || 0) + s * a.skinWeight.getComponent(v, c));
      }
    const ranked = Array.from(weights).sort((a, b) => b[1] - a[1]);
    for (let c = 0; c < 4; c++) {
      arrays.skinIndex.push(ranked[c]?.[0] || 0);
      arrays.skinWeight.push(ranked[c]?.[1] || 0);
    }
    return r;
  }
  const inside = (i) => (top ? a.position.getY(i) >= level : a.position.getY(i) <= level);
  for (let i = 0; i < tri.length; i += 3) {
    const q = [];
    for (let c = 0; c < 3; c++) {
      const v = tri[i + c],
        w = tri[i + ((c + 1) % 3)];
      if (inside(v)) q.push(point(v));
      if (inside(v) !== inside(w)) q.push(crossing(v, w));
    }
    for (let k = 2; k < q.length; k++)
      if (q[0] !== q[k - 1] && q[k - 1] !== q[k] && q[k] !== q[0]) indices.push(q[0], q[k - 1], q[k]);
  }
  for (const k of names) {
    const type = k === 'skinIndex' ? Uint16Array : Float32Array;
    out.setAttribute(k, new T.BufferAttribute(type.from(arrays[k]), a[k].itemSize));
  }
  out.setIndex(indices);
  for (const group of input.groups) out.addGroup(0, indices.length, group.materialIndex);
  out.normalizeNormals();
  return out;
}

// These two jacket shells cover another cloth layer. Ease the jacket,
// leaving the fitted garment beneath, the skin and the spring rig intact.
const flared = new Set([
  'fellow-apron',
  'fellow-bluebell',
  'fellow-iris',
  'senior-scientist',
  'studio-lecturer',
  'graduate-fellow',
  'research-scientist',
  'faculty-fellow',
  'visiting-professor',
  'visiting-scholar',
  'associate-professor',
]);
function easeShell(g, mode, rest) {
  const p = g.attributes.position,
    span = rest.arm.y - rest.hip.y;
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j),
      z = p.getZ(j),
      t = (p.getY(j) - rest.hip.y) / span;
    const front = T.MathUtils.smoothstep(-z, 0.025, 0.116);
    if (mode === 'bolero') {
      const amount =
        T.MathUtils.smoothstep(t, 0.165, 0.35) *
        (1 - T.MathUtils.smoothstep(t, 0.78, 0.98)) *
        (1 - T.MathUtils.smoothstep(Math.abs(x), 0.107, 0.171));
      p.setZ(j, z - 0.022 * amount * front);
      p.setX(j, x * (1 + 0.043 * amount * front));
    } else if (mode === 'hem' && t < 0.49) {
      const amount =
        (1 - T.MathUtils.smoothstep(t, 0.024, 0.49)) * (1 - T.MathUtils.smoothstep(Math.abs(x), 0.2, 0.26));
      p.setX(j, x * (1 + 0.19 * amount));
      p.setZ(j, z * (1 + 0.135 * amount) - 0.019 * front * amount);
    }
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
}

// Paired dresses from the same pattern share the entire waist. Clip both
// sides at one height, then use identical boundary positions and weights.
// Preserve the independent UVs, normals, materials and silhouette.
const waistGroups = [
  ['fellow-iris', 'fellow-bluebell', 'fellow-apron'],
  ['studio-lecturer', 'graduate-fellow', 'research-scientist'],
  ['laboratory-supervisor', 'research-director'],
  ['faculty-fellow', 'visiting-professor'],
];
function joinWaist(list, level) {
  const edges = (role) =>
    list
      .filter((o) => o.userData.section === role)
      .flatMap((o) => {
        const a = o.geometry.attributes,
          result = [];
        for (let i = 0; i < a.position.count; i++) {
          if (Math.abs(a.position.getY(i) - level) < 1e-6)
            result.push({ a, i, x: a.position.getX(i), z: a.position.getZ(i) });
        }
        return result;
      });
  const top = edges('top');
  for (const v of edges('bottom')) {
    let hit = null,
      best = 0.0015 ** 2;
    for (const u of top) {
      const d = (u.x - v.x) ** 2 + (u.z - v.z) ** 2;
      if (d < best) {
        hit = u;
        best = d;
      }
    }
    if (hit)
      for (const k of ['position', 'skinIndex', 'skinWeight']) {
        v.a[k].copyAt(v.i, hit.a[k], hit.i);
        v.a[k].needsUpdate = true;
      }
  }
}

export function dressmaker() {
  let fitting,
    active = [],
    fitted = null;
  const base = surface(),
    sandals = footwear();
  async function prepare(body) {
    if (body.profile.id !== 'fellow-blossom') throw Error('Unexpected body rig');
    fitting ??= readFit('department-chair').catch((e) => {
      fitting = null;
      throw e;
    });
    const [fit] = await Promise.all([fitting, base.prepare(body)]);
    return { host: body.groups.body[0], fit };
  }
  let gown;
  const textileTime = { value: 0 };
  function clear() {
    gown?.dispose();
    gown = null;
    sandals.clear();
    fitted?.motion?.reset();
    for (const o of active) {
      o.removeFromParent();
      o.geometry.dispose();
    }
    active = [];
    fitted = null;
  }
  function install(next) {
    if (!next.seams) {
      clear();
      return;
    }
    fitted?.motion?.reset();
    const body = next.body,
      { host, fit } = next.seams;
    const shoes = next.shoes?.profile.id || 'none';
    const heelHeight = sandals.wear(body, next.sandal, host, add, textileTime);
    const attached = [],
      previous = active,
      plan = layers(next);
    const upper = next.top?.profile.id,
      lower = next.bottom?.profile.id;
    const paired =
      upper !== lower && waistGroups.some((group) => group.includes(upper) && group.includes(lower));
    const pair = paired ? upper + '/' + lower : '';
    const level = body.rest.hip.y + body.rest.head.y * 0.055;
    const lift = ['fellow-apron', 'fellow-bluebell'].includes(shoes) ? 0.005 : 0;
    active = [];
    for (const { source, slot, i, mesh, role, section } of plan) {
      clothFaces([mesh.material].flat());
      mesh.userData.panelRole = role;
      mesh.userData.pieceId = source.profile.id;

      const id = source.profile.id;
      // Keep original primitives (including their exact UVs, weights and
      // cutouts) when this garment already belongs to the current character.
      const shell =
        role !== 'top'
          ? ''
          : id === 'senior-scientist' && i === 1 && source !== body
            ? 'bolero'
            : (id === 'doctoral-researcher' || id === 'research-student') &&
                i === 0 &&
                flared.has(next.bottom?.profile.id)
              ? 'hem'
              : '';
      if (source === body && !section && !shell) {
        mesh.visible = true;
        attached.push(mesh);

        continue;
      }
      const same = previous.find(
        (x) =>
          x.skeleton === host.skeleton &&
          x.userData.sourceMesh === mesh.uuid &&
          x.userData.section === section &&
          x.userData.pair === pair &&
          x.userData.ease === shell
      );
      if (same) {
        attached.push(same);
        active.push(same);
        continue;
      }
      let g = source === body ? mesh.geometry : fit.make(id, slot, mesh, i);
      // Lower only the shoe relative to the foot and offset the rig by
      // exactly the same amount. The sole remains planted on the platform.
      if (role === 'shoes' && lift) g.translate(0, -lift, 0);
      if (role === 'shoes' && id === 'college-fellow') {
        const p = g.attributes.position;
        const rise = fit.data.rise[id];
        // The original lace-up rocks on its rear edge. Correct the welt only.
        for (let j = 0; j < p.count; j++) {
          const z = p.getZ(j), y = p.getY(j) + rise;
          const front = 1 - T.MathUtils.smoothstep(z, -0.022, 0.006);
          const target = front * (0.00965 + 0.072 * Math.abs(z + 0.032))
            + (1 - front) * Math.max(0, 0.0064 - z * 0.064);
          const taper = 1 - T.MathUtils.smoothstep(y, 0.016, 0.048);
          p.setY(j, Math.max(0, y - target * taper) - rise);
        }
        p.needsUpdate = true;
        g.computeVertexNormals();
      }
      if (shell) {
        if (g === mesh.geometry) g = g.clone();
        easeShell(g, shell, body.rest);
      }
      if (slot === 'top' && source !== body) finishCuff(g, id, i, body.rest);
      if (section) {
        const cut = paired || section === 'top' ? level : body.rest.hip.y + body.rest.head.y * 0.077;
        const part = splitPanel(g, section, cut);
        if (g !== mesh.geometry) g.dispose();
        g = part;
      }
      if (!g.index.count) {
        g.dispose();
        continue;
      }
      const obj = add(host, g, mesh.material, id + ' / ' + slot + ' / ' + i, role);
      obj.userData.pair = pair;
      obj.userData.ease = shell;
      obj.userData.panelRole = role;
      obj.userData.pieceId = id;
      obj.userData.section = section;
      obj.userData.sourceMesh = mesh.uuid;
      obj.userData.garment = id;
      obj.userData.wholeDress = !section && slot === 'top' && !!cutList[id]?.split?.includes(i);
      obj.renderOrder = mesh.renderOrder;
      active.push(obj);
      attached.push(obj);
    }
    for (const old of previous)
      if (!active.includes(old)) {
        old.removeFromParent();
        old.geometry.dispose();
      }
    let cut = 0;
    for (const { source, role, slot, section } of plan) {
      if ((role === 'bottom' || role === 'top') && section !== 'top')
        cut = Math.max(cut, fit.data.edge[source.profile.id]?.[slot] || 0);
    }
    if (paired) joinWaist(attached, level);
    fitTorso(body, attached, next.person.id);
    gown?.dispose();
    gown = next.look.gown ? eveningDress(next.look.gown, host, add, textileTime, next.look.cape, heelHeight) : null;
    if (gown) {
      active.push(...gown.pieces);
      attached.push(...gown.pieces);
      cut = Math.max(cut, 0.215);
    }
    fitted = profileFor(body, [...body.groups.body, ...attached], cut);
    fitted.rise = !next.shoes || next.shoes === body ? heelHeight : (fit.data.rise?.[shoes] ?? 0) + lift;
    fitted.panels = attached;
    fitted.skin = body.groups.body;
    const motion = gown?.advance || drape(attached, body, next.look);
    // Advance one clock per frame, independent of the number of materials.
    fitted.motion = (dt, ...args) => {
      textileTime.value += Math.max(0, Math.min(0.065, dt || 0));
      const walk=args[1]?.walk;
      base.lining(gown && walk?.campus && walk.stride>.025 && !['mantilla','chantilly','rubellite','carmine'].includes(next.look.gown));
      motion?.(dt, ...args);
    };
    fitted.motion.reset = () => motion?.reset();

    const open = ['none', 'fellow-iris', 'staff-scientist', 'research-scientist'].includes(shoes);
    const boot = {
      'research-associate': 0.105,
      'visiting-scholar': 0.151,
      'associate-professor': 0.17,
      'laboratory-supervisor': 0.15,
      'faculty-fellow': 0.143,
      'visiting-professor': 0.143,
      'research-director': 0.193,
      'doctoral-fellow': 0.106,
      'doctoral-researcher': 0.106,
      'laboratory-assistant': 0.098,
      'doctoral-candidate': 0.099,
      'research-student': 0.091,
    }[shoes];
    const heel = ['fellow-apron', 'fellow-bluebell'].includes(shoes);
    const low = [
      'staff-scientist',
      'research-scientist',
      'department-chair',
      'studio-lecturer',
      'program-director',
      'graduate-assistant',
      'graduate-instructor',
    ].includes(shoes);
    const foot = body.rest.foot;

    base.wear(next, attached, [
      open ? 0 : heel ? 0.043 : low ? 0.021 : 0.029,
      fitted.rise,
      -foot.z,
      open ? 0 : heel ? 0.014 : boot ? boot - 0.029 : low ? 0.019 : 0.024,
    ]);
    body.root.userData.fit = fitted;
  }
  return {
    prepare,
    install,
    release: base.release,
    get fit() {
      return fitted;
    },
    dispose() {
      clear();
      base.dispose();
    },
  };
}
