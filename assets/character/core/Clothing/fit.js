import {customColour} from '../../../atelier/colour.js?v=777';
import { roots } from './pigment.js?v=777';
import { seatNape } from './nape.js?v=777';
import { dyes } from '../../../atelier/faculty.js?v=777';
import * as T from '../vendor/three/build/three.module.js';
const clamp = T.MathUtils.clamp, smooth = T.MathUtils.smoothstep;
const hairTones = {
  "laboratory-director": "151313",
  "research-fellow": "a3a3a3",
  "graduate-assistant": "bbbabb",
  "research-associate": "bdbeca",
  "graduate-instructor": "e1e0e1",
  "visiting-scholar": "e1dada",
  "associate-professor": "e9e9e9",
  "senior-researcher": "c5ab8b",
  "laboratory-supervisor": "c2c2c2",
  "faculty-fellow": "ab9e58",
  "visiting-professor": "ab9d58",
  "research-director": "151313",
  "senior-scientist": "614233",
  "doctoral-fellow": "222226",
  "studio-lecturer": "90c2b2",
  "college-fellow": "817059",
  "laboratory-assistant": "c2bcbc",
  "staff-scientist": "cfbd6b",
  "postdoctoral-fellow": "beb0b0",
  "research-scientist": "cfbd6b",
  "laboratory-analyst": "75513f",
  "program-director": "e1e0e1",
  "doctoral-candidate": "000000",
  "graduate-student": "f3d1b8",
  "research-student": "1f1600",
  "graduate-fellow": "f4e7a3",
  "department-chair": "74686f",
  "doctoral-researcher": "000000"
};
function fields(meshes) {
  const byPosition = new Map();
  for (const m of meshes) {
    const g = m.geometry, p = g.attributes.position;
    if (!p) continue;
    if (!byPosition.has(p)) byPosition.set(p, new Set());
    const ids = byPosition.get(p);
    if (g.index) for (const i of g.index.array) ids.add(i);
    else for (let i = 0; i < p.count; i++) ids.add(i);
  }
  return byPosition;
}
// Measurements use bind-space coordinates, before normalization and eye motion.
// Fit against the upper skull rather than against the ears or the hairstyle.
export function skull(entry) {
  const head = entry.rest.head, center = new T.Vector3(-head.x, head.y, -head.z);
  let height = 0, width = 0, depth = 0;
  for (const [p, ids] of fields(entry.groups.face)) {
    for (const i of ids) {
      const y = p.getY(i) - center.y, x = Math.abs(p.getX(i) - center.x), z = p.getZ(i) - center.z;
      if (y < .015 || y > .25 || x > .137 || Math.abs(z) > .16) continue;
      if (x < .052) height = Math.max(height, y);
      if (y > .098 && y < .131 && z < -.008) width = Math.max(width, x);
      if (y > .07 && y < .145) depth = Math.max(depth, -z);
    }
  }
  return {
    center,
    height: clamp(entry.profile.id === 'college-fellow' ? .172 : height || .17, .143, .214),
    width: clamp(width || .074, .061, .11),
    depth: clamp(depth || .092, .079, .13)
  };
}

export function fitHair(e, face, hat) {
  const a = e.skull, b = face.skull, low = ['graduate', 'doctoral'].includes(hat), state = face.profile.id + ' ' + low + ' ' + face.root.scale.toArray().join() + ' ' + e.root.scale.toArray().join();
  if (e.hairState === state) return;
  e.hairState = state;
  const scale = face.root.scale.clone().divide(e.root.scale);
  const sx = clamp(scale.x * b.width / a.width, .73, 1.39), sy = clamp(scale.y * b.height / a.height, .73, 1.39),
    sz = clamp(scale.z * b.depth / a.depth, .73, 1.39);
  e.hairField ??= fields(e.groups.hair);
  e.buffers ??= new Map();
  for (const [p, ids] of e.hairField) {
    if (!e.buffers.has(p)) e.buffers.set(p, p.array.slice());
    const base = e.buffers.get(p), h = a.center;
    for (const i of ids) {
      const x = base[3 * i] - h.x, y = base[3 * i + 1] - h.y, z = base[3 * i + 2] - h.z;
      const root = smooth(y, -.173, .005), top = low ? smooth(y, .073, .18) : 0;
      const edge = e === face ? 0 : .019 * root;
      const across = 1 + (sx - 1) * (.54 + .46 * root) + edge;
      const depth = 1 + (sz - 1) * (.4 + .6 * root) + edge;
      const length = y + (sy - 1) * Math.max(-.075, y) * root;
      p.setXYZ(i, h.x + x * across * (1 - top * .145), h.y + length - top * Math.max(0, length - .116) * .75,
        h.z + z * depth * (1 - top * .115) + (e !== face ? .009 * (1 - root) * smooth(z, .01, .056) : 0));
    }
    p.needsUpdate = true;
  }
  seatNape(e, face);
}
// Lining is anchored to the rigid head, behind the weighted bangs and locks.
// A higher front edge follows the forehead and leaves the eye line clear.
function scalpPatch(f) {
  // Some exports have a flat crown on the face mesh and a separate open hair cap.
  // Follow the actual scalp surface, right up to the parting, under the hair cards.
  const vertices = [], faces = [], origin = f.skull.center;
  for (const o of f.groups.face) {
    const g = o.geometry, p = g.attributes.position, ids = g.index?.array;
    if (!ids || !/Face_.*SKIN|Body_.*SKIN|Face_Reference/.test([o.material].flat()[0]?.name)) continue;
    const lookup = new Map();
    function add(i) {
      if (lookup.has(i)) return lookup.get(i);
      const x = origin.x - p.getX(i), y = p.getY(i) - origin.y, z = origin.z - p.getZ(i);
      const index = vertices.length / 3;
      vertices.push(x * 1.016, y * 1.012, z * 1.018);
      lookup.set(i, index);
      return index;
    }
    for (let k = 0; k < ids.length; k += 3) {
      const a = ids[k], b = ids[k + 1], d = ids[k + 2];
      const y = (p.getY(a) + p.getY(b) + p.getY(d)) / 3 - origin.y;
      const z = origin.z - (p.getZ(a) + p.getZ(b) + p.getZ(d)) / 3;
      const x = Math.abs((p.getX(a) + p.getX(b) + p.getX(d)) / 3 - origin.x);
      const side = smooth(x / f.skull.width, .6, .96);
      const edge = .057 + .042 * smooth(z, -.018, .073) + .017 * side * (1 - smooth(z, .006, .043));
      if (y < edge * f.skull.height / .174 || Math.min(p.getY(a), p.getY(b), p.getY(d)) - origin.y < .055 || x > f.skull.width * 1.035) continue;
      faces.push(add(a), add(b), add(d));
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeLining(turn) {
  const g = new T.SphereGeometry(1, 48, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), x = p.getX(i), y = p.getY(i), phi = Math.atan2(z, x);
    const side = Math.sin(phi), v = Math.acos(clamp(y, -1, 1)) / Math.PI;
    const arc = v * (1.95 - .87 * smooth(side, -.66, .94) - .20 * Math.abs(Math.cos(phi)));
    p.setXYZ(i, Math.sin(arc) * Math.cos(phi), Math.cos(arc), Math.sin(arc) * side);
  }
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }));
  mesh.visible = false;
  mesh.name = 'Hair underlayer';
  mesh.userData.layer = 'hair';
  turn.add(mesh);
  const offset = new T.Vector3(), patch = new T.Mesh(new T.BufferGeometry(), mesh.material);
  patch.visible = false;
  patch.name = 'Parting';
  patch.userData.layer = 'hair';
  turn.add(patch);
  let portrait = null;
  return {
    fit(live) {
      const f = live.face, a = f.skull;
      const root = roots[live.hair.profile.id],pick=customColour(live.look?.hairColor);
      mesh.visible = live.person.sex === 'f' && !!a && (!!root || f !== live.hair || (!!dyes[live.look?.hairColor]||!!pick?.amount));
      patch.visible = mesh.visible;
      if (patch.visible && portrait !== f.profile.id) {
        portrait = f.profile.id;
        patch.geometry.dispose();
        patch.geometry = scalpPatch(f);
      }
      patch.scale.copy(f.root.scale);
      if (!mesh.visible) return;
      const h = a.height, sc = f.root.scale;
      const low = ['graduate', 'doctoral'].includes(live.look?.hat);
      offset.set(0, h * .54, -a.depth * .068).multiply(sc);
      mesh.scale.set(a.width * .955, h * (low ? .365 : .449), a.depth * .97).multiply(sc);
      mesh.material.color.set('#' + (dyes[live.look?.hairColor] || root || hairTones[live.hair.profile.id] ||
        '7f654a'));if(pick)mesh.material.color.lerp(new T.Color('#'+pick.hex),pick.amount);
    },
    sync(joints) {
      if (!mesh.visible) return;
      if (patch.visible) {
        patch.position.copy(joints.head);
        patch.quaternion.copy(joints.headQ)
      }
      mesh.position.copy(offset).applyQuaternion(joints.headQ).add(joints.head);
      mesh.quaternion.copy(joints.headQ);
    },
    dispose() {
      patch.removeFromParent();
      patch.geometry.dispose();
      mesh.removeFromParent();
      g.dispose();
      mesh.material.dispose()
    }
  };
}
// Sample current panel widths between the palm and fingertips at rest.
// A coat's open back is excluded from the side clearance calculation.
export function handSpace(live) {
  if (live.person.sex !== 'f') return 0;
  let edge = .18;
  for (const name of ['bottom', 'top']) {
    const e = live[name];
    if (!e) continue;
    const shift = e === live.body ? 0 : e.anchor === 'hips' ? live.body.rest.hip.y * live.body.root.scale.y - e.rest.hip.y * e.root.scale.y : live.body.rest.head.y * live.body.root.scale.y - e.rest.head.y * e.root.scale.y;
    const sc = e.root.scale;
    for (const m of e.groups[name]) {
      const g = m.geometry, p = g.attributes.position, arr = g.index?.array;
      if (!arr) continue;
      for (let ix = 0; ix < arr.length; ix++) {
        const i = arr[ix], y = p.getY(i) * sc.y + shift;
        if (y < .714 || y > 1.013 || Math.abs(p.getZ(i) * sc.z) > .164) continue;
        edge = Math.max(edge, Math.abs(p.getX(i) * sc.x));
      }
    }
  }
  return clamp(edge + .026, .203, .282);
}

// Pair the actual open rims in bind space. UV cuts may duplicate vertices,
// so weld positions for adjacency only. Keep the source meshes untouched.
function skinRim(entry, role) {
  const key = role + 'Rim';
  if (entry[key]) return entry[key];
  const meshPoints = new Map(), edges = new Map(), h = entry.skull.center;
  function edge(a, b) {
    if (a === b) return;
    const k = Math.min(a.id, b.id) * 1000000 + Math.max(a.id, b.id);
    if (edges.has(k)) edges.set(k, null);
    else edges.set(k, [a, b]);
  }
  for (const mesh of entry.groups[role]) {
    if (!/Body_.*SKIN|Face_00_SKIN|Face_Reference/.test([mesh.material].flat()[0]?.name)) continue;
    const p = mesh.geometry.attributes.position, ix = mesh.geometry.index?.array;
    if (!ix) continue;
    const cache = [];
    function at(i) {
      if (cache[i]) return cache[i];
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = [x, y, z].map(c => Math.round(c * 1e5)).join();
      if (!meshPoints.has(k)) meshPoints.set(k, { id: meshPoints.size, x: x - h.x, y: y - h.y, z: z - h.z, mesh,
        i, near: [] });
      return cache[i] = meshPoints.get(k);
    }
    for (let j = 0; j < ix.length; j += 3) {
      if (Math.abs(p.getY(ix[j]) - h.y) > .21) continue;
      const a = at(ix[j]), b = at(ix[j + 1]), c = at(ix[j + 2]);
      edge(a, b);
      edge(b, c);
      edge(c, a);
    }
  }
  const open = [...edges.values()].filter(Boolean);
  for (const [a, b] of open) {
    a.near.push(b);
    b.near.push(a)
  }
  const rings = [], ears = [], crown = [];
  for (const seed of meshPoints.values()) {
    if (!seed.near.length || seed.seen) continue;
    const ring = [seed];
    seed.seen = true;
    for (const a of ring) for (const b of a.near) if (!b.seen) {
      b.seen = true;
      ring.push(b)
    }
    const xs = ring.map(v => v.x), ys = ring.map(v => v.y), zs = ring.map(v => v.z);
    if (entry.profile.id === 'college-fellow' && role === 'face' && ring.length > 32 && Math.min(...ys) > .04 &&
      Math.max(...ys) > .13) crown.push(...ring);
    if (Math.min(...ys) < -.090 || Math.max(...ys) > .072 || ring.length < 3) continue;
    if (Math.max(...xs) > .018 && Math.min(...xs) < -.018 && Math.min(...ys) < .005 && Math.max(...zs) > 0 &&
      Math.min(...zs) < 0) rings.push(ring);
    else if (role === 'face' && ring.every(a => Math.abs(a.x) > .038 && a.z > -.018) && ring.length < 18) ears.push(ring);
  }
  const points = rings.sort((a, b) => b.length - a.length)[0] || [];
  if (points.length) {
    const zs = points.map(a => a.z), mid = (Math.min(...zs) + Math.max(...zs)) / 2;
    for (const a of points) a.angle = Math.atan2(a.x, mid - a.z);
  }
  // Feather only the last row of skin at the cut. Other vertices, the
  // normal map, outlines, and the source image remain unchanged.
  for (const mesh of entry.groups[role]) {
    if (!/Face_.*SKIN|Body_.*SKIN|Face_Reference/.test([mesh.material].flat()[0]?.name)) continue;
    const g = mesh.geometry, p = g.attributes.position, fade = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) - h.x, y = p.getY(i) - h.y, z = p.getZ(i) - h.z;
      if (y < -.078 || y > .04 || Math.abs(x) > .063 || z < -.063) continue;
      let d = Infinity;
      for (const a of points) d = Math.min(d, (x - a.x) ** 2 + (y - a.y) ** 2 + (z - a.z) ** 2);
      fade[i] = 1 - smooth(Math.sqrt(d), .002, .016);
    }
    g.setAttribute('rimWeight', new T.BufferAttribute(fade, 1));
  }
  return entry[key] = { points, edges: open.filter(([a]) => points.includes(a)), ears, crown };
}

export function neckJoin(turn) {
  const point = new T.Vector3();
  let fill, refs, parents;
  function dispose() {
    if (!fill) return;
    fill.removeFromParent();
    fill.geometry.dispose();
    fill.material.dispose();
    fill = refs = parents = null;
  }
  function fit(next) {
    dispose();
    if (!next.seams) return;
    const top = skinRim(next.face, 'face'), base = skinRim(next.body, 'body');
    const rim = base.points.slice().sort((a, b) => a.angle - b.angle), n = rim.length;
    if (!n || !top.points.length) return;
    refs = [...rim, ...top.points, ...top.ears.flat(), ...top.crown];
    parents = new Set(refs.map(a => a.mesh));
    const indices = [], uv = [], border = [];
    for (const [k, v] of refs.entries()) {
      v.slot = k;
      // Short strip of intact arm skin. UV and tint come from this body's map.
      uv.push(.12 + v.x * .24, .36 + v.z * .18);
      border.push(top.crown.includes(v) ? -1 : k >= n + top.points.length ? 0 : 1);
      if (k >= n) {
        let best = -Infinity;
        for (let j = 0; j < n; j++) {
          const score = Math.cos(v.angle - rim[j].angle);
          if (score > best) {
            v.match = j;
            best = score
          }
        }
      }
    }
    for (const [a, b] of top.edges) {
      let j = a.match;
      const step = (b.match - j + n) % n > n / 2 ? -1 : 1;
      indices.push(b.slot, a.slot, j);
      while (j !== b.match) {
        const k = (j + step + n) % n;
        indices.push(b.slot, j, k);
        j = k;
      }
    }
    for (const ring of top.ears) for (const a of ring) for (const b of a.near) {
      if (a.slot < b.slot && a !== ring[0] && b !== ring[0]) indices.push(ring[0].slot, a.slot, b.slot);
    }
    // The College Fellow rim sits inside the high standing collar of
    // the common rig. Round the rear edge into the nape behind the jaw.
    if (top.crown.length) {
      const ends = rim.map(v => {
        if (v.z < -.01) return v.slot;
        const tip = new T.Vector3(-v.x * .84, .041, -.021 + .026 * (v.x / .031) ** 2).multiply(next.face.root.scale);
        uv.push(.12 + v.x * .24, .36 + v.z * .18);
        border.push(-1);
        return refs.push({ offset: tip }) - 1;
        });
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        if (i !== ends[i]) indices.push(i, j, ends[i]);
        if (j !== ends[j]) indices.push(ends[i], j, ends[j]);
      }
    }
    // Only this export ends at an open hairline. Close its missing
    // back with curved strips below the hair, fixed to the head joint.
    if (top.crown.length) {
      const dir = new T.Vector3(0, .57, .82), size = new T.Vector3(.068, .067, .080);
      const pivot = new T.Vector3(0, .103, -.013), sc = next.face.root.scale;
      for (const v of top.crown) {
        const start = new T.Vector3(v.x, v.y, v.z).sub(pivot).divide(size).normalize();
        v.bands = [v.slot];
        for (let j = 1; j <= 10; j++) {
          const a = start.clone().lerp(dir, j / 10).normalize().multiply(size).add(pivot);
          v.bands.push(refs.length);
          refs.push({ offset: a.multiply(new T.Vector3(-1, 1, -1)).multiply(sc) });
          uv.push(.12 + .23 * a.x, .36 + .12 * a.z);
          border.push(-1);
        }
      }
      for (const v of top.crown) for (const w of v.near) if (w.slot > v.slot) {
        for (let j = 0; j < 10; j++) indices.push(v.bands[j], w.bands[j], w.bands[j + 1], v.bands[j], w.bands[j + 1],
          v.bands[j + 1]);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('border', new T.Float32BufferAttribute(border, 1));
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(refs.length * 3), 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    const skin = [rim[0].mesh.material].flat()[0];
    const mat = new T.MeshBasicMaterial({ side: T.DoubleSide, map: skin.map, color: skin.color });
    if (top.crown.length) mat.color.multiply(new T.Color(.985, .93, .99));
    mat.onBeforeCompile = s => {
      s.vertexShader = 'attribute float border; varying float neckEdge;\n' + s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n neckEdge=border;');
      s.fragmentShader = 'varying float neckEdge;\n' + s.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n diffuseColor.rgb*=mix(mix(vec3(1.06,.987,1.055),vec3(1.05,.912,.923),max(0.,neckEdge)),vec3(1.05,.902,1.061),max(0.,-neckEdge));');
    };
    fill = new T.Mesh(g, mat);
    fill.frustumCulled = false;
    fill.name = 'Skin join';
    turn.add(fill);
  }
  function sync(inverse, joints) {
    if (!fill) return;
    for (const obj of parents) obj.updateMatrixWorld(true);
    const pos = fill.geometry.attributes.position;
    let i = 0;
    for (const v of refs) {
      if (v.offset) point.copy(v.offset).applyQuaternion(joints.headQ).add(joints.head);
      else v.mesh.getVertexPosition(v.i, point).applyMatrix4(v.mesh.matrixWorld).applyMatrix4(inverse);
      pos.setXYZ(i++, point.x, point.y, point.z);
    }
    pos.needsUpdate = true;
  }
  return { fit, sync, dispose };
}
