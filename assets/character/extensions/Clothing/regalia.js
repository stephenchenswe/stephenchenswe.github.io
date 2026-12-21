// Original doctoral set. Coordinates in meters, relative to the VRM0 standing frame.
import * as T from '../../core/vendor/three/build/three.module.js';
import { v, fade } from '../../core/Animation/pose.js';

const tau = 2 * Math.PI,
  { sin, cos, abs, pow } = Math;
const satin = async (file, renderer) => {
  const path = new URL(file, import.meta.url).href;
  const tex =
    typeof createImageBitmap === 'function'
      ? new T.Texture(
          await createImageBitmap(await (await fetch(path, { priority: 'low' })).blob(), {
            imageOrientation: 'flipY'
          })
        )
      : await new T.TextureLoader().loadAsync(path);
  if (Math.max(tex.image.width, tex.image.height) > renderer.capabilities.maxTextureSize)
    throw Error('Regalia texture too large');
  tex.needsUpdate = true;
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.wrapS = T.RepeatWrapping;
  return tex;
};

export async function makeRegalia(parent, renderer) {
  const [fabric, cover] = await Promise.all([
    satin('satin-4k.webp', renderer),
    satin('research-2k.webp', renderer)
  ]);
  const set = new T.Group(),
    hat = new T.Group(),
    volume = new T.Group();
  set.name = 'Doctoral robes';
  hat.name = 'Mortarboard';
  volume.name = 'Computer System Research';
  set.add(hat, volume);
  parent.add(set);
  const mat = (color, opts = {}) =>
    new T.MeshStandardMaterial({
      color,
      roughness: 0.76,
      side: T.DoubleSide,
      ...opts
    });
  const navy = mat(0xffffff, {
      map: fabric,
      roughness: 0.46
    }),
    velvet = mat(0x161725),
    piping = mat(0x494964, {
      roughness: 0.49
    }),
    ink = mat(0x101526),
    gold = mat(0xe9a52a, {
      roughness: 0.49,
      metalness: 0.09
    }),
    hem = mat(0xffdb81, {
      roughness: 0.44,
      metalness: 0.16
    }),
    burgundy = mat(0x852338, {
      roughness: 0.6
    }),
    wine = mat(0x42182e),
    linen = mat(0xf6f4ed),
    binding = mat(0x4c332d),
    brass = mat(0xbb8751, {
      metalness: 0.28,
      roughness: 0.37
    }),
    foil = mat(0xf8d591),
    leaves = mat(0xe7d4b2);

  function mesh(geo, material, owner = set, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, material);
    owner.add(m);
    m.position.set(x, y, z);
    m.frustumCulled = false;
    return m;
  }
  const box = (x, y, z, w, h, d, m, g) => mesh(new T.BoxGeometry(w, h, d), m, g, x, y, z);
  const cylinder = (a, b, h, m, g, x, y, z) => mesh(new T.CylinderGeometry(a, b, h, 40), m, g, x, y, z);

  function thread(pts, r, m, g) {
    const path = new T.CatmullRomCurve3(pts.map((p) => v(...p)));
    return mesh(new T.TubeGeometry(path, Math.max(16, pts.length * 3), r, 8, false), m, g);
  }
  // A parametric cloth panel with a shared, indexed lattice and a continuous UV layout.
  function panel(cols, rows, m, owner = set, uv = (u, w) => [u, w]) {
    const geo = new T.BufferGeometry(),
      verts = new T.BufferAttribute(new Float32Array((cols + 1) * (rows + 1) * 3), 3);
    const cells = [],
      coords = [];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const a = j * (cols + 1) + i,
          b = a + cols + 1;
        if (i < cols && j < rows) cells.push(a, a + 1, b, b, a + 1, b + 1);
        coords.push(...uv(i / cols, j / rows));
      }
    geo.setIndex(cells);
    geo.setAttribute('position', verts);
    geo.setAttribute('uv', new T.Float32BufferAttribute(coords, 2));
    const obj = mesh(geo, m, owner);
    return (fn) => {
      let k = 0;
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= cols; i++) {
          const p = fn(i / cols, j / rows);
          verts.setXYZ(k++, p.x, p.y, p.z);
        }
      verts.needsUpdate = true;
      geo.computeVertexNormals();
      return obj;
    };
  }
  // Pleated bell skirt. Ease narrows at the waist and opens again over the shoe line.
  const drape = (a, t) => {
    const near = cos(a),
      p = sin(a);
    const open = 1 - fade(t, 0, 0.6),
      waist = fade(t, 0.52, 0.88),
      neck = fade(t, 0.911, 1);
    const taper = 1 - 0.585 * neck;
    const ruffles =
      (0.011 * sin(15 * a + 0.22 * sin(t * 5)) + 0.0048 * cos(26 * a) + 0.003 * sin(33 * a - 0.23)) *
      (1 - 0.54 * waist) *
      (0.23 + 0.77 * fade(abs(a), 0.29, 0.85));
    const xrad = (0.188 + 0.079 * open + 0.029 * waist + ruffles) * taper;
    const zrad = (0.146 + 0.04 * open + 0.029 * waist + ruffles) * taper;
    let x = xrad * p,
      z = zrad * near - 0.023 * neck;
    const notch = 0.147 * pow(Math.max(0, 1 - abs(a) / 0.99), 1.35) * pow(t, 9);
    const y = 0.292 + 1.172 * t - notch + 0.006 * (1 - t) * cos(11 * a) - 0.026 * p * p * pow(t, 12);
    return v(x, y, z);
  };
  const adjustDrape = panel(160, 52, navy, set, (u, t) => [u * 1.25, t]);
  const strips = [];

  function border(a, b, extra, m) {
    const draw = panel(8, 44, m);
    strips.push((step) =>
      draw((u, t) => {
        const angle = T.MathUtils.lerp(a, b, u),
          p = drape(angle, t);
        p.z += extra + 0.002 * sin(Math.PI * u);
        p.z += 0.12 * abs(step) * pow(1 - t, 3) * cos(angle);
        p.y += 0.008 * t;
        p.x += 0.012 * step * (1 - t);
        return p;
      })
    );
  }
  border(-0.115, 0.115, 0.003, velvet);
  for (const s of [-1, 1]) {
    border(s * 0.111, s * 0.154, 0.007, wine);
    border(s * 0.149, s * 0.456, 0.009, gold);
    border(s * 0.151, s * 0.173, 0.012, hem);
    border(s * 0.453, s * 0.53, 0.009, burgundy);
    border(s * 0.525, s * 0.61, 0.008, wine);
    border(s * 0.604, s * 0.62, 0.008, piping);
    // Velvet shoulder cape, two layers of lined silk and a narrow folded edge.
    for (const [low, high, m, bump] of [
      [0, 1, velvet, 0.006],
      [0, 0.54, gold, 0.012],
      [0.44, 0.57, hem, 0.016],
      [0, 0.065, brass, 0.018]
    ]) {
      panel(
        24,
        6,
        m
      )((u, w) => {
        const d = T.MathUtils.lerp(low, high, w);
        const x = s * (0.212 - 0.109 * d) * u;
        const y = 1.293 + 0.121 * u + 0.065 * d - 0.006 * sin(3 * u);
        const z = (0.185 - 0.015 * d) * Math.sqrt(1 - 0.87 * u * u) + bump + 0.007 * sin(d * Math.PI);
        return v(x, y, z);
      });
    }
    // Back of the hood.
    panel(
      18,
      9,
      velvet
    )((u, w) => v(s * 0.18 * u, 1.131 + 0.225 * u + 0.105 * w, -0.182 * Math.sqrt(1 - u * u) - 0.02));
    panel(
      18,
      7,
      gold
    )((u, w) =>
      v(s * (0.198 - 0.052 * w) * u, 1.124 + 0.235 * u + 0.053 * w, -0.19 * Math.sqrt(1 - u * u) - 0.018)
    );
  }

  function skirt(step = 0) {
    adjustDrape((u, t) => {
      const p = drape((u - 0.5) * tau, t);
      p.x += 0.012 * step * (1 - t);
      p.z += 0.12 * abs(step) * pow(1 - t, 3) * cos((u - 0.5) * tau);
      return p;
    });
    for (const fn of strips) fn(step);
  }
  skirt();
  // The same rig drives both sleeves. Gravity keeps the fabric below the wrist.
  function sleeve(s) {
    const groups = [];
    const add = (from, to, m, puff, part, rows = 5) => {
      const draw = panel(40, rows, m, set, (u, w) => [u * 0.4, 1 - w]);
      groups.push((state) => draw((u, w) => state(part, u * tau, T.MathUtils.lerp(from, to, w), puff)));
    };
    add(0.008, 1.13, navy, 0, 0, 25);
    for (const x of [0.176, 0.428, 0.68]) {
      add(x - 0.018, x + 0.16, piping, 0.003, 0);
      add(x, x + 0.142, velvet, 0.005, 0);
    }
    add(-0.235, 0.922, navy, 0, 1, 26);
    add(0.882, 0.921, piping, 0.002, 1);
    add(0.92, 0.94, velvet, 0, 1);
    add(0.936, 0.94, ink, -0.007, 1);
    add(0.72, 1.043, linen, -0.06, 2, 8);
    const lining = panel(40, 4, ink);
    groups.push((shape) =>
      lining((u, t) => shape(1, u * tau, 0.939, 0).lerp(shape(2, u * tau, 0.806, 0), t))
    );
    const dome = mesh(new T.SphereGeometry(1, 32, 24), navy);
    dome.scale.set(0.081, 0.075, 0.081);
    const elbowPatch = mesh(new T.SphereGeometry(1, 28, 18), navy);
    return ({ shoulder, elbow, wrist }) => {
      const deltas = [elbow.clone().sub(shoulder), wrist.clone().sub(elbow)];
      const basis = deltas.map((delta, i) => {
        const axis = delta.clone().normalize();
        const U = axis.clone().cross(v(0, 0, 1));
        if (U.lengthSq() < 0.009) U.copy(axis).cross(v(0, 1, 0));
        U.normalize();
        const V = axis.clone().cross(U);
        return {
          axis,
          U,
          V,
          origin: i ? elbow : shoulder,
          delta
        };
      });
      dome.position.copy(shoulder).addScaledVector(deltas[0], 0.083);
      elbowPatch.position.copy(elbow);
      elbowPatch.position.y -= 0.025;
      elbowPatch.scale.set(0.096, 0.114, 0.097);

      function shape(part, a, t, extra) {
        const { axis, U, V, origin, delta } = basis[part === 0 ? 0 : 1];
        const p = origin.clone().addScaledVector(delta, t);
        if (part === 1 && s === 1) {
          const fold = fade(t, 0.34, 0.9) * fade(delta.z, 0.035, 0.17) * fade(-delta.x, 0.035, 0.11);
          p.x += 0.038 * fold;
          p.z -= 0.016 * fold;
        }
        let r = part === 0 ? 0.076 + 0.013 * t - 0.017 * fade(-t, 0, 0.17) : 0.087 + 0.01 * t;
        const wave =
          0.004 * cos(9 * a + t) + 0.003 * sin(6 * a - 0.4 * t * 5) + 0.003 * sin(23 * t + sin(a));
        r += wave + extra;
        if (part === 2) r = 0.042 + 0.001 * sin(9 * a);
        const dx = r * cos(a),
          dy = r * sin(a);
        p.addScaledVector(U, dx).addScaledVector(V, dy);
        const down = fade(-(U.y * cos(a) + V.y * sin(a)), -0.55, 0.88);
        if (part === 1) {
          const swing = 1 - abs(axis.y);
          p.y -= (0.025 + 0.065 * swing + 0.108 * fade(axis.y, -0.78, 0.5)) * down * (1 - 0.21 * t);
          if (s === 1 && p.z > 0.152 && p.y > 0.91 && p.y < 1.28 && delta.x < -0.045)
            p.x += Math.max(0, 0.212 - p.x) * fade(p.z, 0.152, 0.177) * fade(-delta.x, 0.045, 0.11);
          p.y -= 0.014 * sin(Math.PI * t);
        }
        if (part === 0) p.y -= 0.031 * t * down;
        return p;
      }
      for (const g of groups) g(shape);
    };
  }
  const sleeves = [sleeve(-1), sleeve(1)];
  // Mortarboard with a satin band, knotted cord, brass ferrule and silk tassel.
  const cap = cylinder(0.135, 0.127, 0.069, ink, hat, 0, 0.194, -0.022);
  cap.scale.z = 1.12;
  cylinder(0.132, 0.133, 0.013, velvet, hat, 0, 0.164, -0.022).scale.z = 1.12;
  const board = box(0, 0.228, -0.024, 0.291, 0.019, 0.291, ink, hat);
  board.rotation.y = Math.PI * 0.25;
  board.rotation.x = 0.17;
  cylinder(0.014, 0.016, 0.012, piping, hat, 0, 0.247, -0.021);
  thread(
    [
      [0, 0.25, -0.02],
      [0.061, 0.25, 0.012],
      [0.14, 0.242, 0.016],
      [0.172, 0.23, 0.012],
      [0.177, 0.168, 0.014],
      [0.178, 0.099, 0.028]
    ],
    0.0038,
    gold,
    hat
  );
  cylinder(0.011, 0.009, 0.029, brass, hat, 0.178, 0.09, 0.028);
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14;
    cylinder(
      0.0019,
      0.0034,
      0.103 + 0.005 * cos(a * 5),
      i % 3 ? gold : hem,
      hat,
      0.178 + 0.009 * cos(a),
      0.025,
      0.028 + 0.009 * sin(a)
    ).rotation.z = 0.095 * cos(a);
  }
  // Case-bound volume with independent boards, paper block, gilt rules and a spine.
  const w = 0.231,
    h = 0.303,
    depth = 0.053;
  box(0, 0, 0, w - 0.012, h - 0.014, depth, leaves, volume);
  for (let i = -5; i <= 5; i++)
    box(0.003, h / 2 - 0.006, i * 0.0045, w - 0.022, 0.0008, 0.00055, brass, volume);
  for (const s of [-1, 1]) box(0, 0, s * 0.029, w, h, 0.008, binding, volume);
  mesh(
    new T.PlaneGeometry(w, h),
    mat(0xffffff, {
      map: cover,
      roughness: 0.63
    }),
    volume,
    0,
    0,
    0.0336
  );
  cylinder(0.034, 0.034, h + 0.001, binding, volume, -w / 2 + 0.012, 0, 0).scale.x = 0.59;
  for (const y of [-0.123, -0.112, 0.108, 0.12])
    cylinder(0.0347, 0.0347, 0.0032, foil, volume, -w / 2 + 0.012, y, 0).scale.x = 0.6;
  box(0.047, -0.163, 0.013, 0.012, 0.049, 0.0013, burgundy, volume);
  volume.position.set(0.086, 1.212, 0.197);
  volume.rotation.set(-0.1, 0.03, -0.087);
  let lastStep = 0;
  return {
    set,
    volume,
    update(body, enabled, book = 1) {
      set.visible = enabled;
      if (!enabled) return;
      const j = body.joints;
      hat.position.copy(j.head);
      hat.position.y -= 0.015;
      hat.quaternion.copy(j.headQ);
      volume.visible = book > 0.001;
      if (volume.visible) {
        volume.scale.setScalar(book);
        volume.position.set(
          0.086 + (1 - book) * 0.114,
          1.212 - (1 - book) * 0.109,
          0.197 + (1 - book) * 0.025
        );
      }
      sleeves[0](j[-1]);
      sleeves[1](j[1]);
      if (body.step !== lastStep) {
        skirt(body.step);
        lastStep = body.step;
      }
    },
    dispose() {
      fabric.dispose();
      cover.dispose();
      set.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      set.removeFromParent();
    }
  };
}
