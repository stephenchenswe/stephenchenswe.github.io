import * as T from '../vendor/three/build/three.module.js';
import { motionData as ref } from './motion-data.js?v=777';
import { reference } from './hem-data.js?v=777';

// The downloaded GLB is immutable. Retarget its parser copy using bone roles,
// since node indices, rest lengths and even bone names differ by exporter.
export function fitSprings(json) {
  const vr = json.extensions?.VRM, sec = vr?.secondaryAnimation;
  if (!sec?.boneGroups?.some(g => /^(bust|breast)$/i.test(g.comment))) return;
  const nodes = json.nodes, byBone = new Map(vr.humanoid.humanBones.map(b => [b.bone, b.node]));
  if (vr.firstPerson) Object.assign(vr.firstPerson, ref.gaze);
  const native = sec.colliderGroups || [], targets = [];
  for (const { bone, spheres } of ref.colliders) {
    const node = byBone.get(bone) ?? (bone === 'upperChest' ? byBone.get('chest') : undefined);
    const original = native.filter(g => g.node === node);
    // Use an exporter's fitted volumes on a nonstandard, multi-collider skeleton.
    if (native.length > 12 && original.length) {
      targets.push(original.map(g => native.indexOf(g)));
      continue
    }
    if (node === undefined) {
      targets.push([]);
      continue
    }
    const ratio = T.MathUtils.clamp((original[0]?.colliders[0]?.radius || spheres[0].radius) / spheres[0].radius,
      .72, 1.22);
    const colliders = spheres.map(({ radius, offset: { x, y, z } }) => ({ radius: ratio * radius, offset: { x: x * ratio,
      y: y * ratio, z: z * ratio } }));
    const group = { node, colliders };
    if (original.length) {
      original[0].colliders = colliders;
      targets.push([native.indexOf(original[0])])
    }
    else targets.push([native.push(group) - 1]);
  }
  sec.colliderGroups = native;
  const contacts = ids => [...new Set(ids.flatMap(i => targets[i] || []))];
  const children = i => nodes[i].children || [];
  const span = i => Math.hypot(...(nodes[i].translation || [0, 0, 0])) + Math.max(0, ...children(i).map(span));
  const groups = [], visited = new Set();
  function group(root, comment, data, ids) {
    if (visited.has(root)) return;
    visited.add(root);
    const { stiffiness, dragForce, gravityDir, gravityPower, hitRadius } = data;
    groups.push({ bones: [root], comment, center: -1, stiffiness, dragForce, gravityDir, gravityPower,
      hitRadius, colliderGroups: contacts(ids) });
  }
  for (const g of sec.boneGroups) {
    const tag = g.comment || '';
    for (const i of g.bones || []) {
      const name = tag + ' ' + nodes[i].name;
      if (/bust|breast|胸/i.test(name)) group(i, 'Bust', ref.bust, ref.bust.colliderGroups);
      else if (/Hair|Fringe|SideLock|bangs|髪/i.test(name)) {
        const length = Math.max(0, ...children(i).map(span));
        const preset = reference.hair.reduce((a, b) => Math.abs(a.length - length) <= Math.abs(b.length - length) ? a : b);
        group(i, 'Hair', preset, ref.hairContacts);
      } else if (/Skirt|裙|coat|コート|sleeve|袖|tops|dress|hood|ribbon|cloth|cape|tie/i.test(name)) {
        const lower = /Skirt|裙|coat|コート/i.test(name);
        group(i, tag, reference.skirt, lower ? reference.skirt.colliderGroups : []);
      } else if (!visited.has(i)) {
        visited.add(i);
        groups.push({ ...g, bones: [i], center: -1 })
      }
    }
  }
  sec.boneGroups = groups;
}
