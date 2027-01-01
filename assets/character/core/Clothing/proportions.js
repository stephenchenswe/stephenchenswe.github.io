// Per-avatar anterior projection from the original V666 bind pose, divided
// by the hips-to-ground plus hips-to-head height used by the wardrobe.
// Average the two Bust1-to-skin depths. College Fellow has no chest skin
// under the sweater, so use the depth between its paired chest joints.
const depthByHead = Object.freeze({
  'laboratory-director': 0.0577759577,
  'research-fellow': 0.0496984661,
  'graduate-assistant': 0.0523650872,
  'research-associate': 0.0472143132,
  'graduate-instructor': 0.0523650872,
  'visiting-scholar': 0.0577837321,
  'associate-professor': 0.0551763088,
  'laboratory-supervisor': 0.0492824411,
  'faculty-fellow': 0.0572488013,
  'visiting-professor': 0.0572488059,
  'research-director': 0.0594389196,
  'senior-scientist': 0.0332304053,
  'doctoral-fellow': 0.0570455024,
  'studio-lecturer': 0.0448701744,
  'college-fellow': 0.0332103245,
  'laboratory-assistant': 0.0298102840,
  'staff-scientist': 0.0434779724,
  'postdoctoral-fellow': 0.0358680103,
  'research-scientist': 0.0434779724,
  'laboratory-analyst': 0.0590040399,
  'program-director': 0.0523650779,
  'doctoral-candidate': 0.0573642598,
  'research-student': 0.0576836521,
  'graduate-fellow': 0.0550298224,
  'department-chair': 0.0496041952,
  'doctoral-researcher': 0.0570455024,
  });
const reference = depthByHead['department-chair'];
const source = new WeakMap();
const clamp = t => Math.min(1, Math.max(0, t));
const ease = t => t * t * (3 - 2 * t);
const slope = t => 6 * t * (1 - t);

// A single continuous deformation in the Chair's rest coordinates is shared
// by skin, trim, ties and all overlapping panels. Only store affected vertices.
function region(g) {
  const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.tangent;
  const rows = [];
  for (const i of new Set(g.index.array)) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y <= 1.247 || y >= 1.466 || Math.abs(x) >= .168 || z >= -.071) continue;
    const tx = clamp((.168 - Math.abs(x)) / .075);
    const ty = clamp((y - 1.247) / .082);
    const tu = clamp((1.466 - y) / .086);
    const tz = clamp((-z - .071) / .085);
    const a = ease(tx), b = ease(ty) * ease(tu), c = ease(tz);
    const wx = -Math.sign(x) * slope(tx) * b * c / .075;
    const wy = a * c * (slope(ty) * ease(tu) / .082 - slope(tu) * ease(ty) / .086);
    const wz = -a * b * slope(tz) / .085;
    rows.push([
      i,
      x,
      y,
      z,
      n.getX(i),
      n.getY(i),
      n.getZ(i),
      a * b * c,
      wx,
      wy,
      wz,
      t?.getX(i),
      t?.getY(i),
      t?.getZ(i)
      ]);
  }
  return { rows, previous: reference };
}

function fit(g, depth, height) {
  const old = source.get(g);
  if ((old?.previous ?? reference) === depth) return;
  const data = old || region(g);
  if (!old) source.set(g, data);
  data.previous = depth;
  if (!data.rows.length) return;
  const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.tangent;
  // Match measured projection exactly at the apex. Taper width and height
  // more gently to keep the ribcage, shoulders and waist unchanged.
  const dz = (reference - depth) * height;
  const radial = Math.sqrt(depth / reference) - 1;
  const ax = .36 * radial, ay = .48 * radial;
  for (const [i, x, y, z, nx, ny, nz, w, wx, wy, wz, tx, ty, tz] of data.rows) {
    if (depth === reference) {
      p.setXYZ(i, x, y, z);
      n.setXYZ(i, nx, ny, nz);
      if (t) t.setXYZ(i, tx, ty, tz);
      continue;
    }
    const dx = ax * (x - .00059), dy = ay * (y - 1.349);
    p.setXYZ(i, x + w * dx, y + w * dy, z + w * dz);
    // Inverse-transpose of the same local transform preserves shading at UV seams.
    const sx = 1 + w * ax, sy = 1 + w * ay;
    const k = (nx * dx / sx + ny * dy / sy + nz * dz) / (1 + wx * dx / sx + wy * dy / sy + wz * dz);
    const a = (nx - k * wx) / sx, b = (ny - k * wy) / sy, c = nz - k * wz;
    const length = Math.hypot(a, b, c) || 1;
    n.setXYZ(i, a / length, b / length, c / length);
    if (t) {
      const s = wx * tx + wy * ty + wz * tz;
      const u = sx * tx + s * dx, v = sy * ty + s * dy, r = tz + s * dz;
      const length = Math.hypot(u, v, r) || 1;
      t.setXYZ(i, u / length, v / length, r / length);
    }
  }
  p.needsUpdate = n.needsUpdate = true;
  if (t) t.needsUpdate = true;
  g.boundingBox = g.boundingSphere = null;
}

export function fitTorso(body, panels, headId) {
  const target = depthByHead[headId] ?? reference;
  for (const mesh of body.groups.body) fit(mesh.geometry, target, body.profile.height);
  for (const mesh of panels) {
    if (mesh.userData.layer !== 'shoes') fit(mesh.geometry, target, body.profile.height);
  }
}
