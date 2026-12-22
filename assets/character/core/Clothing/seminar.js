import { hangingStrip, support } from './inertia.js';
 
const backNormal=new T.Vector3(0,0,1).applyEuler(new T.Euler(-.096,.038,-.087));
const backPlane=backNormal.dot(new T.Vector3(.081,1.201,.187))-.0265;
 
 
import * as T from '../vendor/three/build/three.module.js';
import { v } from '../Animation/pose.js';

 
 
function textile(kind) {
  const N=256, tile=new Uint8Array(N*N*4);
  let seed = 6183;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const fiber=(seed/4294967296-.5)*13, herring=(x>>4)&1?1:-1;
    const warp=Math.cos(Math.PI*(x+herring*y)/4);
    const cable=Math.cos(x*Math.PI/16+1.25*Math.sin(y*Math.PI/32+herring*.8));
    const cross=Math.cos(y*Math.PI/4);
    let z=229+warp*9+fiber;
    if(kind==='cricket')z=224+cable*16+cross*7+fiber;
    if(kind==='archives')z=220+warp*11+cross*7+fiber+(x%32<3||y%32<3?9:0);
    if(kind==='quad')z=229+warp*5+cross*6+fiber;
    z=Math.min(255,z);
    tile.set([z,z,z,255],4*(x+y*N));
  }
  const map=new T.DataTexture(tile,N,N,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(kind==='cricket'?2.4:4,kind==='cricket'?2.4:4);
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.anisotropy=4;map.needsUpdate=true;
  return map;
}

 
 
 
function hemMotion(mesh, kind) {
  const attr = mesh.geometry.getAttribute('position');
  const anchor = {
    quad: 1.103,
    seminar: 1.085,
    archives: 1.04,
    cricket: 1.04,
    boathouse: 1.09
  }[kind];
  if (!anchor || attr.count < 23126) return;
  const reach = {
    quad: .416,
    seminar: .25,
    archives: .116,
    cricket: .095,
    boathouse: .234
  }[kind];
  const rest = attr.array.slice(),
    vertices = [],
    spans = [];
  const parts = mesh.userData.neckwear || [];
  const count = 6,
    drift = new Float32Array(count),
    velocity = new Float32Array(count);
  for (const [start, end] of [[5490, 10400], [22628, attr.count]]) {
    let lo = end,
      hi = start;
    for (let i = start; i < end; i++) {
      const x = rest[3 * i],
        y = rest[3 * i + 1],
        z = rest[3 * i + 2];
      if (y >= anchor || y < .62 || parts.some(p => i >= p.first && i < p.end)) continue;
      const a = (Math.atan2(x, z) / (Math.PI * 2) + 1) * count;
      const base = Math.floor(a),
        blend = a - base;
      const weight = Math.min(1, (anchor - y) / reach) ** 2;
      vertices.push({
        k: 3 * i,
        x,
        y,
        z,
        left: base % count,
        right: (base + 1) % count,
        blend: blend * blend * (3 - 2 * blend),
        weight
      });
      lo = Math.min(i, lo);
      hi = Math.max(i, hi);
    }
    if (hi >= lo) spans.push([lo * 3, (hi - lo + 1) * 3]);
  }
  let atRest = true;
  return (dt, omega, vertical, reset) => {
    if (reset) {
      drift.fill(0);
      velocity.fill(0);
    }
    let moving = false;
    const steps = Math.max(1, Math.ceil(dt * 120)),
      h = dt / steps;
    const stiffness = kind === 'quad' ? 64 : 110;
    for (let k = 0; k < steps; k++) {
      for (let i = 0; i < count; i++) {
        const laplace = drift[(i + 5) % 6] + drift[(i + 1) % 6] - 2 * drift[i];
        const wind = -(.82 + .13 * Math.cos(i * 2.09) + .1 * (i % 2)) * omega;
        const target = reset ? 0 : reach * Math.tanh(wind * .6) * .325;
        velocity[i] += h * ((target - drift[i]) * (stiffness + 6 * i) + laplace * 31 - velocity[i] * (8.1 + i * .71));
      }
      for (let i = 0; i < count; i++) drift[i] += h * velocity[i];
    }
    for (let i = 0; i < count; i++) if (Math.abs(drift[i]) + Math.abs(velocity[i]) > .0001) moving = true;
    if (atRest && !moving && !vertical) return;
    atRest = !moving && !vertical;
    const data = attr.array;
    for (const v of vertices) {
      const a = v.weight * (drift[v.left] + (drift[v.right] - drift[v.left]) * v.blend);
      const open = .40 * Math.abs(a);
      data[v.k] = v.x * (1 + open) + a * v.z;
      data[v.k + 1] = v.y + Math.abs(a) * .043 + vertical * v.weight * .002;
      data[v.k + 2] = v.z * (1 + open) - v.x * a;
    }
    for (const [off, len] of spans) attr.addUpdateRange?.(off, len);
    attr.needsUpdate = true;
  };
}

export function neckMotion(mesh) {
  const { position, normal } = mesh.geometry.attributes;
  const driver = support();
  const pieces = (mesh.userData.neckwear || []).map((part) => {
    const start = part.first * 3;
    const end = part.end * 3;
    const rest = position.array.slice(start, end);
    const normals = normal.array.slice(start, end);
    const chain = hangingStrip(part);
    const band = new Uint8Array(rest.length / 3);
    const blend = new Float32Array(band.length);
    for (let i = 0; i < band.length; i++) {
      const t = (part.upper - rest[3 * i + 1]) / (part.upper - part.lower);
      const f = T.MathUtils.clamp(t, 0, 1) * chain.count;
      band[i] = Math.min(Math.floor(f), chain.count - 1);
      blend[i] = f - band[i];
    }
    return { ...part, chain, start, rest, normals, band, blend, moving: false };
  });

  return (elapsed, yaw, vertical, reset, arm, book, slide = 0, orientation = 0) => {
    const dt = T.MathUtils.clamp(elapsed, 0, 0.1);
    const steps = Math.max(1, Math.ceil(dt * 240));
    const h = reset ? 0 : dt / steps;
    let force;
    for (let step = 0; step < steps; step++) {
      force = driver(h, yaw, slide, vertical, orientation);
      if (force) for (const p of pieces) p.chain.advance(h, force);
    }
    for (const p of pieces) {
      const { chain, start, rest, normals, band, blend } = p;
      if (!force) chain.clear();
      const moving = !!force && chain.project(force.quiet);
      if (!moving && !p.moving) continue;
      p.moving = moving;
      const scarf = p.kind === 'scarf';
      const { side, out, rise } = chain;
      for (let i = 0, j = 0; i < band.length; i++, j += 3) {
        const k = band[i], u = blend[i], index = start + j;
         
         
        const pin = scarf ? 0 : p.underScarf ? 0.72 : T.MathUtils.smoothstep(book, 0.45, 0.98) *
          (1 - T.MathUtils.smoothstep(rest[j + 1], 1.341, 1.395));
        const travel = (side[k] + (side[k + 1] - side[k]) * u) * (1 - 0.91 * pin);
        const lift = (rise[k] + (rise[k + 1] - rise[k]) * u) * (1 - 0.98 * pin);
        const forward = out[k] + (out[k + 1] - out[k]) * u;
        const twist = travel * (scarf ? 3.7 : 7.8);
        const sn = Math.sin(twist), cs = Math.cos(twist);
        const offset = rest[j] - (scarf ? p.side * 0.058 : 0);
        position.array[index] = rest[j] + travel + (cs - 1) * offset;
        position.array[index + 1] = rest[j + 1] + lift;
        let reach = (forward + Math.abs(travel) * 0.32 - sn * offset) * (1 - 0.94 * pin);
        if (!scarf && book > 0 && rest[j + 1] < 1.37) {
          const plane = (backPlane + backNormal.x * position.array[index] -
            backNormal.y * position.array[index + 1]) / backNormal.z;
          const room = Math.max(0.0001, plane + rest[j + 2]);
           
           
          const gap = room + 0.017 * (1 - book);
          reach = Math.min(gap, gap * Math.tanh(reach / gap));
        }
        position.array[index + 2] = rest[j + 2] - reach;
        normal.array[index] = cs * normals[j] - sn * normals[j + 2];
        normal.array[index + 2] = sn * normals[j] + cs * normals[j + 2];
      }
      for (const attr of [position, normal]) {
        attr.addUpdateRange(start, rest.length);
        attr.needsUpdate = true;
      }
    }
  };
}

export function makeSeminar(parent, wardrobe) {
  const root = new T.Group(),
    notes = new T.Group(),
    weaves = new Map();
  root.name = 'Seminar notebook';
  root.visible = false;
  parent.add(root);
  root.add(notes);
  const mat = (color, extra = {}) =>
    new T.MeshStandardMaterial({
      color,
      side: T.DoubleSide,
      roughness: 0.82,
      ...extra
    });
  const brass = mat(0xd7ac67, { metalness: 0.35, roughness: 0.42 });
  const leather = mat(0x164943),
    paper = mat(0xf2dfb5),
    strap = mat(0x9c5039);

  function add(geometry, material, p, g = root) {
    const obj = new T.Mesh(geometry, material);
    obj.frustumCulled = false;
    g.add(obj);
    if (p) obj.position.copy(p);
    return obj;
  }

  function block(w, h, d, p, m, g) {
    return add(new T.BoxGeometry(w, h, d), m, p, g);
  }

  function cord(ps, r, m, g) {
    return add(new T.TubeGeometry(new T.CatmullRomCurve3(ps), 24, r, 6, false), m, null, g);
  }

   
  block(0.211, 0.259, 0.036, v(0, 0, 0), paper, notes);
  for (const s of [-1, 1]) block(0.219, 0.269, 0.006, v(0, 0, s * 0.021), leather, notes);
  add(new T.CylinderGeometry(0.024, 0.024, 0.269, 24), leather, v(-0.098, 0, 0), notes).scale.x = 0.67;
  block(0.008, 0.271, 0.003, v(0.082, 0, 0.025), strap, notes);
  block(0.011, 0.045, 0.002, v(-0.05, -0.137, 0.007), strap, notes);
  for (const y of [0.112, -0.111]) block(0.143, 0.0023, 0.002, v(-0.006, y, 0.025), brass, notes);
   
  for (const s of [-1, 1]) {
    cord(
      [v(-0.004, 0.056, 0.026), v(s * 0.019 - 0.004, 0.064, 0.026), v(s * 0.035 - 0.004, 0.062, 0.026)],
      0.002,
      brass,
      notes
    );
    cord(
      [
        v(-0.004, 0.056, 0.026),
        v(-0.004, 0.09, 0.026),
        v(s * 0.035 - 0.004, 0.096, 0.026),
        v(s * 0.035 - 0.004, 0.062, 0.026)
      ],
      0.00165,
      brass,
      notes
    );
  }
  for (const [i, w] of [0.102, 0.081, 0.054].entries())
    block(w, 0.003, 0.002, v(-0.005, 0.029 - 0.012 * i, 0.026), paper, notes);
  notes.rotation.set(-0.096, 0.038, -0.087);

   
   
  let lastAngle,
    lastLift = 0,
    garment = null,
    previousWrist = null;
  const spread = [0, 0],
    speed = [0, 0];
  let gesture = 0, cloth = null, neck=null, bookAmount=0;
  const drapes = new WeakMap();
   
  const drape = {
    seminar:[1,124,15], boathouse:[1.08,114,14], cricket:[.63,155,17],
    archives:[.56,163,18], quad:[1.48,80,11.7]
  };
  function flex(dt, angle, lift, reset, slide = 0, up = 0) {
    if (!root.visible || !garment) return;
    const weights = garment.morphTargetInfluences;
    if (lastAngle === undefined || reset || !(dt > 0)) {
      spread.fill(0);
      speed.fill(0);
      weights[0] = weights[1] = 0;
      cloth?.(0, 0, 0, true);
      neck?.(0, 0, 0, true, 0, bookAmount);

    } else {
      const rotation = Math.atan2(Math.sin(angle - lastAngle), Math.cos(angle - lastAngle));
      const turn = T.MathUtils.clamp(rotation / dt, -7, 7);
      const vertical = Math.min(1, Math.abs(lift - lastLift) / dt);
      cloth?.(dt, turn, vertical, false);
      const arm = Math.min(1, gesture / dt);
      const verticalSpeed = T.MathUtils.clamp((lift - lastLift) / dt + up, -2, 2);
      neck?.(dt, turn, verticalSpeed, false, arm, bookAmount, slide, angle);

      const [fall, stiffness, drag] = drape[wardrobe.current] || drape.seminar;
      const energy = Math.min(.95, fall * (.28 * Math.abs(turn) + .105 * arm + .4 * vertical));
      const bias = 0.67 * Math.tanh(turn * 0.85);
      const steps = Math.max(1, Math.ceil(dt * 120));
      const h = dt / steps;
      for (let i = 0; i < 2; i++) {
        const target = energy * 0.5 * (1 + (i ? -bias : bias));
        const damping = drag + (i ? -.45 : .45);
        for (let k = 0; k < steps; k++) {
          speed[i] += ((target - spread[i]) * stiffness - damping * speed[i]) * h;
          spread[i] += speed[i] * h;
          if (spread[i] < 0) spread[i] = speed[i] = 0;
        }
      }
      const total = Math.max(1, spread[0] + spread[1]);
      weights[0] = spread[0] / total;
      weights[1] = spread[1] / total;
    }
    gesture = 0;
    lastAngle = angle;
    lastLift = lift;
  }
  return {
    update(body, visible, scale) {
      bookAmount=scale;
      root.visible = visible;
      const current = visible ? wardrobe.seminar : null;
      if (garment !== current) {
        garment = current;
        lastAngle = undefined;
        previousWrist = null;
        if (garment) {
          const surfaces=wardrobe.fabrics;
          const motions=[];
          for(const panel of surfaces){
            const kind=panel.userData.kind==='school-a'?'archives':panel.userData.kind==='school-b'?'boathouse':panel.userData.kind;
            if(!weaves.has(kind))weaves.set(kind,textile(kind));
            const weave=weaves.get(kind);
            panel.material.map=panel.material.bumpMap=weave;
            panel.material.bumpScale=kind==='cricket' ? .032 : .013;
            panel.material.needsUpdate=true;
            if(!drapes.has(panel))drapes.set(panel,[hemMotion(panel,kind),neckMotion(panel)]);
            motions.push(drapes.get(panel));
          }
          cloth=(...args)=>motions.forEach(([h])=>h?.(...args));
          neck=(...args)=>motions.forEach(([,n])=>n(...args));
        }
      }
      if (!visible) return;
      const wrist = body.joints[-1].wrist;
      gesture = previousWrist ? wrist.distanceTo(previousWrist) : 0;
      if (!previousWrist) previousWrist = wrist.clone();
      else previousWrist.copy(wrist);
      notes.visible = scale > 0.001;
      notes.scale.setScalar(scale);
      notes.position.set(0.081 + 0.08 * (1 - scale), 1.201 - 0.1 * (1 - scale), 0.187);
    },
    flex,
    dispose() {
      const materials = new Set();
      root.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) materials.add(o.material);
      });
      materials.forEach((m) => m.dispose());
      weaves.forEach(m=>m.dispose());
      root.removeFromParent();
    }
  };
}
