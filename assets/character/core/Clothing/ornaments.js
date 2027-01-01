import * as T from '../vendor/three/build/three.module.js';
import { mount } from './jewel-cuts.js?v=777';

const tau = Math.PI * 2;
export function makeOrnament(kit, id, cast) {
  const root = kit.group(),
    piece = kit.group(root);
  root.name = id;
  const height = cast.crownHeight;
  let veil;
  if (id === 'veil-tiara') {
    piece.position.set(0, height - 0.029, -0.009);
    const metal = mount(kit, piece);
    const arc = (a, h, r = 1) =>
      new T.Vector3(76 * r * Math.sin(a), h - 12 * Math.abs(Math.sin(a)), 86 * r * Math.cos(a));
    for (let k = 0; k < 2; k++)
      metal.line(
        Array.from({ length: 89 }, (_, i) => arc((i * tau) / 88, k * 6)),
        1.45
      );
    for (let j = -6; j <= 6; j++) {
      const a = j * 0.235,
        h = 48 - (24 * Math.abs(j)) / 6;
      for (let s of [-1, 1]) {
        metal.line(
          [arc(a + s * 0.16, 2), arc(a + s * 0.09, h * 0.42), arc(a + s * 0.12, h * 0.65), arc(a, h, 1.06)],
          1.3
        );
      }
      const p = arc(a, h * 0.45, 1.04);
      metal.gem(p.x, p.y, p.z, 6.3, h * 0.36, 'marquise', -0.14 * j);
      const t = arc(a, h, 1.06);
      metal.gem(t.x, t.y, t.z, 5, 6);
    }
    metal.finish();
    const g = new T.PlaneGeometry(1, 1, 48, 25),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = 0.5 - p.getY(i),
        a = u * 2.9;
      const r = 0.083 + 0.096 * v + 0.008 * Math.sin(u * 52) * v;
      p.setXYZ(
        i,
        Math.sin(a) * r,
        -v * (0.287 + 0.032 * Math.cos(12 * u) + 0.005 * Math.cos(72 * u)),
        -Math.cos(a) * r - 0.1 * v
      );
    }
    g.computeVertexNormals();
    const material = new T.MeshStandardMaterial({
      color: 0x282038,
      transparent: true,
      opacity: 0.41,
      roughness: 0.68,
      side: T.DoubleSide,
      depthWrite: false,
    });
    material.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec2 veilUV;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n veilUV=uv;');
      s.fragmentShader =
        'varying vec2 veilUV;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
     float lattice=sin(veilUV.x*176.)*sin(veilUV.y*156.);
     diffuseColor.a*=.68+.51*smoothstep(.6,.9,abs(lattice))+.75*(1.-smoothstep(.02,.1,veilUV.y));
     outgoingLight+=.2*(1.-smoothstep(.004,.018,abs(veilUV.y-.026)));
     #include <opaque_fragment>
   `
        );
    };
    veil = kit.mesh(piece, g, material);
  } else {
    piece.position.set(0.089, height - 0.063, 0.044);
    piece.rotation.set(-0.28, 0.71, 0.16);
    const petal = kit.mat(0x5a245a, 0.13, 0.34),
      leaf = kit.mat(0xaf8d78, 0.33, 0.3);
    for (let i = 0; i < 20; i++) {
      const a = i * 2.4,
        t = i / 19,
        r = 0.026 * Math.sqrt(t);
      const p = kit.ball(
        piece,
        petal,
        r * Math.cos(a),
        r * Math.sin(a),
        0.012 - 0.014 * t,
        0.007 + 0.009 * t,
        0.004 + 0.006 * t,
        0.011
      );
      p.rotation.set(0.3 + t * 0.59, 0, a + 1.57, 'ZXY');
    }
    for (const s of [-1, 1]) {
      kit.ball(piece, leaf, 0.024, -s * 0.023, -0.007, 0.023, 0.009, 0.003).rotation.z = -s * 0.7;
      kit.tube(
        piece,
        leaf,
        [
          [0, 0, -0.004],
          [s * 0.006, -0.026, -0.01],
          [s * 0.01, -0.063, -0.017],
        ],
        0.0012
      );
    }
  }
  return (j, fall) => {
    root.position.copy(j.head);
    root.quaternion.copy(j.headQ);
    if (veil) veil.rotation.set(fall * 0.15, 0, 0.7 * fall);
  };
}
