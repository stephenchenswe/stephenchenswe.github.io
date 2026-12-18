// A short, single-breasted jacket tailored to the standing skeleton.
// Coordinates use the same meter frame as the normalized wrists and the notebook.
import * as T from '../vendor/three/build/three.module.js';
import { v, fade } from '../Animation/pose.js';

const { cos, sin, PI } = Math,
  tau = 2 * PI;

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
  map.repeat.set(5, 3);
  map.anisotropy = 4;
  return map;
}

export function makeSeminar(parent) {
  const root = new T.Group(),
    notes = new T.Group(),
    weave = textile();
  root.name = 'Seminar jacket';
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
  const cloth = mat(0x29435d, {
      map: weave
    }),
    lapel = mat(0x36546e, {
      map: weave
    }),
    seam = mat(0x192d40);
  const shell = mat(0xf8f5ed),
    brass = mat(0xd7ac67, {
      metalness: 0.35,
      roughness: 0.42
    });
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

  function round(p, s, m) {
    const obj = add(new T.SphereGeometry(1, 20, 14), m, p);
    obj.scale.set(...s);
    return obj;
  }

  function surface(n, k, m) {
    const geom = new T.BufferGeometry(),
      xyz = new T.BufferAttribute(new Float32Array(3 * (n + 1) * (k + 1)), 3);
    const faces = [],
      uv = [];
    for (let j = 0; j <= k; j++)
      for (let i = 0; i <= n; i++) {
        uv.push(i / n, j / k);
        let a = j * (n + 1) + i,
          b = a + n + 1;
        if (i < n && j < k) faces.push(a, a + 1, b, b, a + 1, b + 1);
      }
    geom.setIndex(faces);
    geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geom.setAttribute('position', xyz);
    add(geom, m);
    return sample => {
      for (let j = 0, z = 0; j <= k; j++)
        for (let i = 0; i <= n; i++) {
          const p = sample(i / n, j / k);
          xyz.setXYZ(z++, p.x, p.y, p.z);
        }
      xyz.needsUpdate = true;
      geom.computeVertexNormals();
    };
  }
  for (const s of [-1, 1]) {
    function jacket(u, t) {
      const neck = fade(t, 0.883, 1),
        bust = fade(t, 0.35, 0.77),
        upper = fade(t, 0.462, 1);
      const open = 0.018 + 0.71 * upper + 0.145 * (1 - fade(t, 0, 0.22));
      const a = open + u * (PI - open);
      const roll = 0.003 * sin(11 * a + 3 * t) * (0.22 + 0.78 * (1 - t));
      const x = (0.171 + 0.028 * bust + 0.01 * (1 - fade(t, 0.12, 0.36)) - 0.104 * neck + roll) * sin(a);
      const y =
        0.804 + 0.658 * t - 0.035 * sin(a) ** 2 * t ** 8 + 0.036 * (1 - fade(u, 0, 0.08)) * (1 - t) ** 6;
      const z = (0.14 + 0.012 * bust - 0.082 * neck + roll) * cos(a) - 0.016 * (1 - cos(a));
      return v(s * x, y, z);
    }
    surface(58, 38, cloth)(jacket);
    const at = (u, t, d) => jacket(u, t).add(v(s * 0.3 * d, 0, d));
    const opening = Array.from(
      {
        length: 22
      },
      (_, i) => at(0, i / 21, 0.002)
    );
    cord(opening, 0.002, seam);
    // Cut notches into the folded lapels, then add a fine topstitch at the edge.
    const edge = t =>
      0.005 +
      0.183 * fade(t, 0.465, 0.853) -
      0.094 * fade(t, 0.81, 0.841) +
      0.051 * fade(t, 0.841, 0.856) -
      0.055 * fade(t, 0.88, 1);
    surface(
      12,
      52,
      lapel
    )((u, w) => {
      const t = 0.459 + w * 0.541;
      return at(edge(t) * u, t, 0.006 + 0.009 * sin(PI * u));
    });
    cord(
      Array.from(
        {
          length: 50
        },
        (_, i) => {
          const t = 0.462 + (i * 0.531) / 49;
          return at(edge(t), t, 0.007);
        }
      ),
      0.00165,
      seam
    );
    const flap = block(0.104, 0.023, 0.011, at(0.196, 0.245, 0.005), lapel);
    flap.rotation.set(0.025, 0.55 * s, 0.054 * s);
    if (s < 0) {
      const pocket = block(0.071, 0.012, 0.009, at(0.16, 0.707, 0.009), lapel);
      pocket.rotation.set(0.02, 0.71 * s, -0.09);
      const pin = round(at(0.063, 0.787, 0.024), [0.009, 0.009, 0.004], brass);
      pin.rotation.y = -0.6;
    }
  }
  for (const y of [1.024, 1.104]) round(v(-0.006, y, 0.15), [0.01, 0.01, 0.005], brass);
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

  function sleeve(side) {
    const cap = round(null, [0.073, 0.066, 0.073], cloth),
      patch = round(null, [0.066, 0.068, 0.064], cloth);
    const top = surface(28, 14, cloth),
      lower = surface(28, 15, cloth);
    const cuff = surface(28, 4, shell),
      piping = surface(28, 2, seam);
    const buttons = Array.from(
      {
        length: 3
      },
      () => round(null, [0.005, 0.005, 0.005], brass)
    );
    return ({ shoulder, elbow, wrist }) => {
      const segment = (A, B, r0, r1) => {
        const along = B.clone().sub(A),
          normal = along.clone().normalize();
        const u = normal
          .clone()
          .cross(Math.abs(normal.z) > 0.96 ? v(0, 1, 0) : v(0, 0, 1))
          .normalize();
        const q = normal.clone().cross(u);
        return (a, t, extra = 0) => {
          const radius =
            r0 + (r1 - r0) * t + extra + 0.0016 * sin(a * 6 + 2 * t) + 0.0015 * cos(21 * t + sin(a));
          return A.clone()
            .addScaledVector(along, t)
            .addScaledVector(u, cos(a) * radius)
            .addScaledVector(q, sin(a) * radius);
        };
      };
      const up = segment(shoulder, elbow, 0.072, 0.064),
        down = segment(elbow, wrist, 0.063, 0.044);
      cap.position.copy(shoulder);
      patch.position.copy(elbow);
      top((u, t) => up(u * tau, t));
      lower((u, t) => down(u * tau, 0.904 * t));
      cuff((u, t) => down(u * tau, 0.89 + 0.12 * t, -0.005));
      piping((u, t) => down(u * tau, 0.89 + 0.018 * t, 0.001));
      buttons.forEach((b, i) =>
        b.position.copy(down(side > 0 ? PI * 0.86 : PI * 0.14, 0.715 + i * 0.066, 0.001))
      );
    };
  }
  const left = sleeve(1),
    right = sleeve(-1);
  return {
    update(body, visible, scale) {
      root.visible = visible;
      if (!visible) return;
      left(body.joints[1]);
      right(body.joints[-1]);
      notes.visible = scale > 0.001;
      notes.scale.setScalar(scale);
      notes.position.set(0.081 + 0.08 * (1 - scale), 1.201 - 0.1 * (1 - scale), 0.187);
    },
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
