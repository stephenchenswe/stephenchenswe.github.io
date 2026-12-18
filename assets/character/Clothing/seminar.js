// The connected jacket, sleeves, and trousers are in seminar.glb.
// Coordinates use the same meter frame as the normalized wrists and the notebook.
import * as T from '../vendor/three/build/three.module.js';
import { v } from '../Animation/pose.js';



function textile() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d'),
    pixels = ctx.createImageData(256, 256);
  let seed = 492;
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const d = (x >> 4) % 2 ? -1 : 1;
      const thread = (y + d * x + 256) % 8 < 3;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const z = 217 + 19 * thread + 13 * (seed / 4294967296) + (x % 2 ? 4 : 0);
      pixels.data.set([z, z, z, 255], 4 * (y * 256 + x));
    }
  ctx.putImageData(pixels, 0, 0);
  const map = new T.CanvasTexture(c);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(4, 4);
  map.anisotropy = 4;
  return map;
}

export function makeSeminar(parent, wardrobe) {
  const root = new T.Group(),
    notes = new T.Group(),
    weave = textile();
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
  const brass = mat(0xd7ac67, { metalness: .35, roughness: .42 });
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

  // A bound lab notebook with rounded spine, elastic, bookmark and ruled cover.
  block(0.211, 0.259, 0.036, v(0, 0, 0), paper, notes);
  for (const s of [-1, 1]) block(0.219, 0.269, 0.006, v(0, 0, s * 0.021), leather, notes);
  add(new T.CylinderGeometry(0.024, 0.024, 0.269, 24), leather, v(-0.098, 0, 0), notes).scale.x = 0.67;
  block(0.008, 0.271, 0.003, v(0.082, 0, 0.025), strap, notes);
  block(0.011, 0.045, 0.002, v(-0.05, -0.137, 0.007), strap, notes);
  for (const y of [0.112, -0.111]) block(0.143, 0.0023, 0.002, v(-0.006, y, 0.025), brass, notes);
  // Embossed open-book mark and an unlettered title plate.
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


  // The skinned garment is already on the avatar. Apply only the two outward
  // hem targets, leaving each leg and the entire waist anchored to the rig.
  let lastAngle, lastLift = 0, garment = null, previousWrist = null;
  const spread = [0, 0], speed = [0, 0];
  let gesture = 0;
  function flex(dt, angle, lift, reset) {
    if (!root.visible || !garment) return;
    const weights = garment.morphTargetInfluences;
    if (lastAngle === undefined || reset || !(dt>0)) {
      spread.fill(0);
      speed.fill(0);
      weights[0] = weights[1] = 0;
    } else {
      const rotation = Math.atan2(Math.sin(angle-lastAngle), Math.cos(angle-lastAngle));
      const turn = T.MathUtils.clamp(rotation / dt, -7, 7);
      const vertical = Math.min(1, Math.abs(lift-lastLift)/dt);
      const arm = Math.min(1, gesture / dt);
      const energy = Math.min(.9, .22*Math.abs(turn) + .11*arm + .36*vertical);
      const bias = .67*Math.tanh(turn*.85);
      const steps = Math.max(1, Math.ceil(dt*120));
      const h = dt/steps;
      for (let i = 0; i < 2; i++) {
        const target = energy * .5 * (1 + (i ? -bias : bias));
        const damping = i ? 14.6 : 15.2;
        for (let k = 0; k < steps; k++) {
          speed[i] += ((target - spread[i])*124 - damping*speed[i])*h;
          spread[i] += speed[i]*h;
          if (spread[i] < 0) spread[i] = speed[i] = 0;
        }
      }
      const total = Math.max(1,spread[0]+spread[1]);
      weights[0] = spread[0]/total;
      weights[1] = spread[1]/total;
    }
    gesture = 0;
    lastAngle = angle;
    lastLift = lift;
  }
  return {
    update(body, visible, scale) {
      root.visible = visible;
      const current = visible ? wardrobe.seminar : null;
      if (garment !== current) {
        garment = current;
        lastAngle = undefined;
        previousWrist = null;
        if (garment) {
          garment.material.map = weave;
          garment.material.needsUpdate = true;
        }
      }
      if (!visible) return;
      const wrist = body.joints[-1].wrist;
      gesture = previousWrist ? wrist.distanceTo(previousWrist) : 0;
      if (!previousWrist) previousWrist = wrist.clone();
      else previousWrist.copy(wrist);
      notes.visible = scale > .001;
      notes.scale.setScalar(scale);
      notes.position.set(.081 + .08*(1-scale), 1.201 - .1*(1-scale), .187);
    },
    flex,
    dispose() {
      const materials = new Set();
      root.traverse(o => {
        o.geometry?.dispose();
        if (o.material) materials.add(o.material);
      });
      materials.forEach(m => m.dispose());
      weave.dispose();
      root.removeFromParent();
    }
  };
}
