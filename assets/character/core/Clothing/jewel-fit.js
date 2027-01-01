import * as T from '../vendor/three/build/three.module.js';

const { clamp, smoothstep } = T.MathUtils;

// Work in mm in the bind space of the fitted torso. Read only indexed
// triangles: the unused part of a shared atlas can contain other outfits.
export function collarSurface(fit) {
  const triangles = [];
  const torso = [...fit.skin, ...fit.panels.filter((o) => ['top', 'tie'].includes(o.userData.layer))];
  for (const mesh of torso) {
    if (!mesh.visible) continue;
    const { index, attributes } = mesh.geometry;
    const p = attributes.position,
      list = index.array,
      points = [];
    function point(i) {
      return (points[i] ??= new T.Vector3(-p.getX(i), p.getY(i), -p.getZ(i)).multiplyScalar(1000));
    }
    for (let k = 0; k < list.length; k += 3) {
      const i = list[k],
        j = list[k + 1],
        l = list[k + 2];
      if (
        Math.max(p.getY(i), p.getY(j), p.getY(l)) < 1.27 ||
        Math.min(p.getY(i), p.getY(j), p.getY(l)) > 1.535
      )
        continue;
      const a = point(i),
        b = point(j),
        c = point(l);
      if (Math.min(a.x, b.x, c.x) > 125 || Math.max(a.x, b.x, c.x) < -125) continue;
      triangles.push({
        a,
        b,
        c,
        skin: fit.skin.includes(mesh),
        bottom: Math.min(a.y, b.y, c.y),
        top: Math.max(a.y, b.y, c.y),
      });
    }
  }
  const ray = new T.Ray(),
    hit = new T.Vector3();
  function distance(x, y, angle) {
    ray.origin.set(x, y, -8);
    ray.direction.set(Math.sin(angle), 0, Math.cos(angle));
    let skin = Infinity,
      outer = 0;
    for (const t of triangles) {
      if (t.bottom > y || t.top < y || !ray.intersectTriangle(t.a, t.b, t.c, false, hit)) continue;
      const r = hit.distanceTo(ray.origin);
      if (t.skin) skin = Math.min(skin, r);
      else if (r < 210) outer = Math.max(outer, r);
    }
    if (!Number.isFinite(skin)) skin = y > 1490 ? 37 : 8 + 1000 * fit.depth(y * 0.001);
    // Sleeves and distant bow tails cannot prop up the back of the chain.
    const limit = 14 + 65 * smoothstep(Math.cos(angle), 0.22, 0.86);
    return outer < skin + limit ? Math.max(outer, skin) : skin;
  }

  function drape(low, rounded) {
    const rows = [],
      count = 192;
    for (let i = 0; i < count; i++) {
      const angle = (i / count - 0.5) * 2 * Math.PI;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      const t = c < 0 ? 0 : 1 - Math.abs(s);
      const drop = rounded ? Math.pow(Math.max(0, c), 5) : Math.pow(t, 1.36);
      const y = 1524 - 9 * (1 + c) - (1506 - low) * drop;
      const r = distance(-0.58, y, angle);
      const support = smoothstep(y, low, 1478) * (1 - smoothstep(y, 1508, 1524));
      const bridge = (42 * support) / Math.max(0.46, Math.abs(s));
      rows.push({ s, c, y, r, min: Math.max(r + 2.5 + 1.3 * Math.max(c, 0), bridge) });
    }
    // Let adjacent links bridge seams, without crossing the measured surface.
    for (let pass = 0; pass < 66; pass++) {
      const before = rows.map((p) => p.r);
      rows.forEach((p, i) => {
        const a = before[(i + count - 1) % count],
          b = before[(i + 1) % count];
        p.r = Math.max(p.min, (a + 2 * p.r + b) / 4);
      });
    }
    const vertices = rows.map(({ s, c, y, r }) => new T.Vector3(-0.58 + r * s, y, -8 + r * c));
    const prev = vertices.map((v) => v.clone()),
      mid = new T.Vector3();
    for (let pass = 0; pass < 12; pass++) {
      vertices.forEach((v, i) => prev[i].copy(v));
      for (let i = 0; i < count; i++) {
        if (Math.abs(i - count / 2) < 2) continue;
        const a = prev[(i - 1 + count) % count],
          b = prev[(i + 1) % count];
        vertices[i].lerp(mid.copy(a).lerp(b, 0.5), 0.68);
      }
    }
    const curve = new T.CatmullRomCurve3(vertices, true, 'centripetal');
    curve.arcLengthDivisions = 512;
    // Measure each side from the bail, independently of any asymmetry.
    const lengths = curve.getLengths(),
      middle = lengths[256],
      total = lengths.at(-1);
    const at = (mm) => curve.getPointAt(clamp((middle + mm) / total, 0, 1));
    return { at, vertices, middle, total };
  }

  function pendantSeat(start, depth, half) {
    let slope = 0;
    for (let i = 1; i <= 10; i++) {
      const down = (depth * i) / 10;
      const side = half * Math.sin((i * Math.PI) / 12);
      for (const x of [-side, 0, side]) {
        const z = distance(start.x + x, start.y - down, 0) - 8;
        slope = Math.max(slope, (z + 2 - start.z) / (down + 3));
      }
    }
    return -Math.atan(Math.min(slope, 1.35));
  }
  return { drape, pendantSeat };
}

// Carry the closed chain with the chest bone, including its bind transform.
// Head turns then move only the earrings, never the back of the necklace.
export function chestAnchor(root, skin, turn) {
  const rig = skin.skeleton,
    index = rig.bones.findIndex((b) => b.name === 'J_Bip_C_Chest');
  const bind = rig.boneInverses[index]
    .clone()
    .multiply(skin.bindMatrix)
    .multiply(new T.Matrix4().makeRotationY(Math.PI));
  root.matrixAutoUpdate = false;
  return () => {
    root.matrix.copy(turn.matrixWorld).invert().multiply(rig.bones[index].matrixWorld).multiply(bind);
    root.matrixWorldNeedsUpdate = true;
  };
}

// Find the lower, front-facing lobe on each actual head. Use local offsets,
// so changing face scale or the pose leaves the stud in the same place.
export function earlobe(face, sign) {
  const { center, width } = face.skull;
  const vertices = [],
    seen = new Map();
  for (const mesh of face.groups.face) {
    const p = mesh.geometry.attributes.position;
    if (!seen.has(p)) seen.set(p, new Set());
    const ids = seen.get(p);
    for (const i of mesh.geometry.index.array) {
      if (ids.has(i)) continue;
      ids.add(i);
      const x = sign * (center.x - p.getX(i)),
        y = p.getY(i) - center.y,
        z = center.z - p.getZ(i);
      if (x > 0.87 * width && x < 0.118 && y > -0.002 && y < 0.069 && z > -0.041 && z < 0.008) {
        vertices.push({ x, y, z });
      }
    }
  }
  const outside = vertices.reduce((r, p) => Math.max(r, p.x), 0);
  const lobe = vertices.filter((p) => p.x > 0.89 * outside);
  const base = lobe.reduce((y, p) => Math.min(p.y, y), Infinity);
  const seat = lobe.filter((p) => p.y < base + 0.007).sort((a, b) => b.z - a.z)[0];
  const p = seat || { x: width * 1.02, y: 0.029, z: -0.011 };
  return new T.Vector3(sign * (p.x + 0.0015), p.y + 0.001, p.z + 0.0018).multiply(face.root.scale);
}
