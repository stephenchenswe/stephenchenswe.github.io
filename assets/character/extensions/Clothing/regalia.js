import { edgeSprings } from '../../core/Clothing/hem.js?v=777';
import * as T from '../../core/vendor/three/build/three.module.js';
import { v, fade } from '../../core/Animation/pose.js?v=777';

const tau = 2 * Math.PI,
  { sin, cos, abs, pow } = Math;
const satin = async (file, renderer) => {
  const path = new URL(file, import.meta.url).href;
  const tex =
    typeof createImageBitmap === 'function'
      ? new T.Texture(
          await createImageBitmap(await (await fetch(path, { priority: 'low' })).blob(), {
            imageOrientation: 'flipY',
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
  const fabric = await satin('satin-4k.webp', renderer);
  const set = new T.Group(),
    hat = new T.Group(),
    guides = edgeSprings();
  set.name = 'Doctoral robes';
  hat.name = 'Mortarboard';
  set.add(hat);
  parent.add(set);
  const mat = (color, opts = {}) =>
    new T.MeshStandardMaterial({
      color,
      roughness: 0.76,
      side: T.DoubleSide,
      ...opts,
    });
  const navy = mat(0xffffff, {
      map: fabric,
      roughness: 0.46,
    }),
    velvet = mat(0x161725),
    piping = mat(0x494964, {
      roughness: 0.49,
    }),
    ink = mat(0x101526),
    gold = mat(0xe9a52a, {
      roughness: 0.49,
      metalness: 0.09,
    }),
    hem = mat(0xffdb81, {
      roughness: 0.44,
      metalness: 0.16,
    }),
    burgundy = mat(0x852338, {
      roughness: 0.6,
    }),
    wine = mat(0x42182e),
    linen = mat(0xf6f4ed),
    brass = mat(0xbb8751, {
      metalness: 0.28,
      roughness: 0.37,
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
  // Apply the same six free edges to the robe and every piece of its trim.
  for (const material of [navy, velvet, wine, gold, hem, burgundy, piping]) {
    material.customProgramCacheKey = () => 'academic-hem-v1';
    material.onBeforeCompile = (shader) => {
      shader.uniforms.robeTail = { value: guides.out };
      shader.vertexShader =
        'uniform vec3 robeTail[6];\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        if(position.y<.64&&position.y>.23){
          float left=smoothstep(-.095,.095,position.x);
          float front=smoothstep(-.08,.08,position.z);
          vec3 d=mix(mix(robeTail[3],robeTail[0],left),mix(robeTail[4],robeTail[1],left),front);
          d=mix(d,mix(robeTail[5],robeTail[2],left),1.-smoothstep(.015,.165,abs(position.z)));
          transformed+=d*vec3(-1.,1.,-1.)*(1.-smoothstep(.29,.64,position.y));
        }`
        );
    };
  }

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

    for (const [low, high, m, bump] of [
      [0, 1, velvet, 0.006],
      [0, 0.54, gold, 0.012],
      [0.44, 0.57, hem, 0.016],
      [0, 0.065, brass, 0.018],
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
          delta,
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

  const midnight = mat(0x192139, { roughness: 0.84 });
  const capBinding = mat(0x252e4b, { roughness: 0.59 });
  const boardY = 0.239;
  const underside = boardY - 0.006;
  const centerZ = 0.003;
  const bandY = (a) => 0.128 + 0.018 * cos(a) + 0.005 * cos(2 * a);
  const cut = (a, t, seam = 0) => {
    const ease = sin(Math.PI * t);
    const pleat = ease * (0.002 * cos(8 * a) + 0.0011 * sin(16 * a));
    const width = 0.119 + 0.004 * t + 0.016 * ease + pleat + seam;
    const depth = 0.132 + 0.002 * t + 0.014 * ease + pleat + seam;
    return v(width * sin(a), T.MathUtils.lerp(bandY(a), underside + 0.0003, t), centerZ + depth * cos(a));
  };
  panel(112, 18, midnight, hat)((u, t) => cut(tau * u, t));
  panel(112, 5, velvet, hat)((u, t) => cut(tau * u, t * 0.185, 0.0016));
  panel(
    112,
    5,
    ink,
    hat
  )((u, t) => {
    const p = cut(tau * u, 0, 0.0016);
    p.x *= 1 - 0.19 * t;
    p.z = centerZ + (p.z - centerZ) * (1 - 0.19 * t);
    p.y -= 0.0025 * sin(Math.PI * t);
    return p;
  });
  for (const height of [0.01, 0.18]) {
    const points = Array.from({ length: 97 }, (_, i) => cut((tau * i) / 96, height, 0.0018).toArray());
    thread(points, 0.001, capBinding, hat);
  }
  for (let i = 0; i < 8; i++) {
    const angle = (tau * (i + 0.5)) / 8;
    const points = Array.from({ length: 12 }, (_, k) =>
      cut(angle, 0.18 + (0.82 * k) / 11, 0.0005).toArray()
    );
    thread(points, 0.00072, ink, hat);
  }

  const board = box(0, boardY, centerZ, 0.298, 0.012, 0.298, ink, hat);
  board.name = 'Silk-bound mortarboard';
  board.rotation.y = Math.PI / 4;
  box(0, boardY + 0.0046, centerZ, 0.299, 0.0024, 0.299, capBinding, hat).rotation.y = board.rotation.y;
  box(0, boardY + 0.0063, centerZ, 0.296, 0.0014, 0.296, midnight, hat).rotation.y = board.rotation.y;
  cylinder(0.013, 0.014, 0.006, brass, hat, 0, boardY + 0.009, centerZ);
  cylinder(0.009, 0.012, 0.004, gold, hat, 0, boardY + 0.014, centerZ);

  const drop = new T.Group();
  drop.name = 'Silk tassel';
  drop.position.set(0.188, 0.222, 0.037);
  hat.add(drop);
  thread(
    [
      [0.005, 0.239, 0.003],
      [0.053, 0.2375, 0.009],
      [0.117, 0.2375, 0.021],
      [0.168, 0.2375, 0.033],
      [0.181, 0.237, 0.036],
      [0.187, 0.232, 0.037],
      drop.position.toArray(),
    ],
    0.0029,
    gold,
    hat
  );
  cylinder(0.0029, 0.0031, 0.109, gold, drop, 0, -0.054, 0);
  cylinder(0.0087, 0.0102, 0.026, brass, drop, 0, -0.118, 0);
  for (const y of [-0.106, -0.111, -0.128]) {
    cylinder(0.0105, 0.0105, 0.0021, gold, drop, 0, y, 0);
  }
  cylinder(0.007, 0.012, 0.098, brass, drop, 0, -0.179, 0);
  for (let i = 0; i < 19; i++) {
    const a = (tau * i) / 19;
    const length = 0.101 + 0.0038 * cos(a * 5);
    const strand = cylinder(
      0.0017,
      0.0022,
      length,
      i % 4 ? gold : hem,
      drop,
      0.0106 * cos(a),
      -0.129 - length / 2,
      0.0106 * sin(a)
    );
    strand.rotation.z = 0.058 * cos(a);
    strand.rotation.x = -0.058 * sin(a);
  }
  const down = v(0, -1, 0);
  const localDown = v();
  const inverseHead = new T.Quaternion();

  const anchor = v();
  const previousAnchor = v();
  const velocity = v();
  const swing = v();
  const rate = v();
  const target = v();
  const acceleration = v();
  let tracking = false;

  function moveTassel(dt, slide) {
    anchor.copy(drop.position).multiply(hat.scale).applyQuaternion(hat.quaternion).add(hat.position);
    anchor.applyQuaternion(parent.quaternion).add(parent.position);
    if (!tracking || !(dt > 0)) {
      velocity.set(0, 0, 0);
      swing.set(0, 0, 0);
      rate.set(0, 0, 0);
      tracking = true;
    } else {
      target.subVectors(anchor, previousAnchor).multiplyScalar(1 / dt);
      target.x += slide;
      target.y = 0;
      target.clampLength(0, 2);
      const steps = Math.ceil(240 * dt);
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        acceleration.subVectors(target, velocity).multiplyScalar(-Math.expm1(-24 * h) / h);
        velocity.addScaledVector(acceleration, h);
        acceleration.clampLength(0, 3.5);
        rate.addScaledVector(acceleration, -h / 0.16);
        rate.addScaledVector(swing, (-9.81 * h) / 0.16);
        rate.multiplyScalar(Math.exp(-5.5 * h));
        swing.addScaledVector(rate, h).clampLength(0, 0.35);
      }
    }
    previousAnchor.copy(anchor);
    inverseHead.copy(parent.quaternion).multiply(hat.quaternion).invert();
    localDown.copy(down).add(swing).applyQuaternion(inverseHead);
    localDown.x = Math.max(-0.145, localDown.x);
    drop.quaternion.setFromUnitVectors(down, localDown.normalize());
  }

  const cant = new T.Quaternion(),
    offset = new T.Vector3();
  const pivot = new T.Vector3(0, 0.159, -0.014);
  for (const o of hat.children)
    if (o === drop || (o.geometry?.type === 'TubeGeometry' && o.geometry.parameters?.radius === 0.0029))
      o.position.y += 0.012;
  let lastStep = 0;
  return {
    set,
    update(body, enabled, book = 1, showHat = enabled, dt = 0, slide = 0, crownHeight = 0.19) {
      if (!showHat) tracking = false;
      set.visible = enabled || showHat;
      if (!set.visible) return;
      for (const child of set.children) child.visible = child === hat ? showHat : enabled;
      const j = body.joints;
      hat.position.copy(j.head);
      const classic = showHat === 'graduate';
      cant.setFromEuler(
        new T.Euler(classic ? 0.287 : 0.232, classic ? -0.065 : 0.1, classic ? 0.069 : -0.086, 'YXZ')
      );
      hat.scale.setScalar(classic ? 0.353 : 0.379);
      hat.quaternion.copy(j.headQ).multiply(cant);
      offset
        .copy(pivot)
        .multiply(hat.scale)
        .applyQuaternion(cant)
        .negate()
        .add(pivot)
        .applyQuaternion(j.headQ);
      hat.position.add(offset);
      hat.position.add(offset.set(0, crownHeight - 0.158, -0.006).applyQuaternion(j.headQ));
      if (showHat) moveTassel(dt, slide);
      if (!enabled) return;
      guides.advance(
        dt,
        parent.rotation.y,
        slide,
        0,
        j[-1].wrist.y + 0.6 * j[-1].wrist.x,
        body.step,
        j.legs
      );
      sleeves[0](j[-1]);
      sleeves[1](j[1]);
      if (body.step !== lastStep) {
        skirt(body.step);
        lastStep = body.step;
      }
    },
    dispose() {
      fabric.dispose();
      set.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      set.removeFromParent();
    },
  };
}
