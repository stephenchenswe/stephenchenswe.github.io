// The reference contains 12 poses spaced 480 ms apart, including the final rest.
import { fade } from '../Animation/pose.js';
import * as T from '../vendor/three/build/three.module.js';
import { makeField } from './field.js';

export const duration = 5.76,
  transfer = 3.16;
const { sin, cos, PI } = Math;
const keys = [
  // time, shoulder turn, wrist x/y/z in the turning frame, shaft angle, reach, finger grip, look
  [0, 0, 0.244, 0.925, 0.078, 12, 0, 0.19, 0],
  [0.29, 0.1, 0.268, 1.045, 0.224, 5, 0, 0.16, 0.075],
  [0.52, 0.36, 0.307, 1.169, 0.299, 6, 0.18, 0.23, 0.12],
  [0.74, 0.41, 0.337, 1.321, 0.318, 30, 0.77, 0.77, 0.09],
  [0.96, 0.51, 0.347, 1.451, 0.285, 53, 1, 0.92, 0.01],
  [1.115, 0.66, 0.365, 1.54, 0.277, 49, 1, 0.91, -0.04],
  [1.295, 0.92, 0.348, 1.435, 0.355, 17, 1, 0.9, -0.02],
  [1.48, 1.24, 0.24, 1.294, 0.431, -15, 1, 0.87, 0.02],
  [1.64, 1.32, 0.18, 1.255, 0.418, -39, 1, 0.87, 0.04],
  [1.79, 1.16, 0.238, 1.333, 0.383, -123, 1, 0.91, 0],
  [1.98, 1.04, 0.167, 1.515, 0.334, -217, 1, 0.9, -0.085],
  [2.2, 0.88, 0.152, 1.486, 0.306, -223, 1, 0.84, -0.051],
  [2.52, 0.55, 0.208, 1.31, 0.272, -219, 1, 0.83, 0.01],
  [3.13, 0.23, 0.237, 1.257, 0.256, -229, 0.97, 0.8, 0],
  [3.2, 0, 0.135, 1.261, 0.287, 132, 1, 0.83, 0],
  [3.84, 0, 0.126, 1.207, 0.277, 131, 1, 0.85, 0],
  [4.32, 0.09, 0.233, 1.171, 0.351, 124, 1, 0.87, 0.03],
  [4.61, 0.119, 0.301, 1.191, 0.325, 128, 0.67, 0.46, 0.09],
  [4.83, 0.105, 0.325, 1.229, 0.31, 132, 0.03, 0.055, 0.13],
  [5.03, 0.061, 0.315, 1.151, 0.243, 132, 0, 0.08, 0.085],
  [5.39, 0, 0.244, 0.925, 0.078, 132, 0, 0.19, 0],
  [5.76, 0, 0.244, 0.925, 0.078, 132, 0, 0.19, 0]
];
// Shape-preserving cubic interpolation prevents angular overshoot at changes of direction.
function interpolate(t) {
  let j = 0;
  while (j < keys.length - 2 && keys[j + 1][0] < t) j++;
  const a = keys[j],
    b = keys[j + 1],
    p = keys[Math.max(0, j - 1)],
    q = keys[Math.min(keys.length - 1, j + 2)];
  const d = b[0] - a[0],
    x = Math.min(1, (t - a[0]) / d);
  return a.map((v, i) => {
    const sec = (b[i] - v) / d,
      left = (v - p[i]) / (a[0] - p[0] || 1),
      right = (q[i] - b[i]) / (q[0] - b[0] || 1);
    const slope = z => (z * sec > 0 ? (2 * sec * z) / (sec + z) : 0);
    return (
      v + (b[i] - v) * x * x * (3 - 2 * x) + d * x * (1 - x) * ((1 - x) * slope(left) - x * slope(right))
    );
  });
}

export function pose(t, dir) {
  const [_, turn, x, y, z, degrees, length, curl, nod] = interpolate(t);
  const arrival = t >= transfer,
    s = arrival ? -dir : dir,
    angle = (degrees * PI) / 180;
  const weight = fade(t, 0.13, 0.49) * (1 - fade(t, 4.99, 5.39)),
    view = fade(t, 0, 0.44) * (1 - fade(t, 5.18, 5.64));
  const open = 1 - fade(curl, 0.22, 0.75);
  const book = 1 - fade(t, 0, 0.31) + fade(t, 5.04, 5.49);
  // Keep the wrist neutral during the sweep. The elbow lifts as the hand crosses the chest.
  const flex = arrival
    ? 0.45
    : 0.43 + 0.34 * fade(t, 0.67, 0.98) - 0.77 * fade(t, 1.1, 1.49) + 0.54 * fade(t, 1.64, 1.97);
  const fingers = [s * (0.48 - 0.31 * turn), flex + 0.13 * open, 0.83];
  const palm = [-s * (0.78 - 0.65 * open), 0.18 + 0.8 * open, 0.29 - 0.34 * open];
  const opacity = 1 - fade(t, 2.015, 2.57) + fade(t, 3.44, 3.98);
  const phase = [
    'summon',
    'raise',
    'sweep',
    'envelop',
    'vanish',
    'transfer',
    'gather',
    'return',
    'release',
    'settle'
  ][[0.66, 1.07, 1.91, 2.28, 2.69, 3.2, 3.68, 4.43, 5.08].filter(k => t >= k).length];
  return {
    phase,
    weight,
    view,
    book,
    arm: s,
    wrist: [x * s, y, z],
    fingers,
    palm,
    curl,
    nod,
    angle,
    length,
    yaw: turn * s,
    tilt: -dir * 0.053 * fade(t, 1, 1.46) * (1 - fade(t, 1.7, 2.19)),
    head: -s * turn * 0.39,
    eyes: fade(t, 4.64, 4.78) * (1 - fade(t, 4.898, 5.04)),
    opacity
  };
}
let ready;

export async function prepare(canvas, scene, hidden = false) {
  if (!ready)
    ready = (async () => {
      const img = new Image();
      img.src = new URL('./nebula-2k.webp', import.meta.url).href;
      await img.decode();
      return img;
    })().catch(e => {
      ready = null;
      throw e;
    });
  const img = await ready;
  const layer = document.createElement('canvas');
  layer.className = 'starlight-field';
  if (hidden) layer.style.visibility = 'hidden';
  layer.setAttribute('aria-hidden', 'true');
  (canvas.closest('#portfolio-overlays') || document.body).append(layer);
  let field;
  try {
    field = makeField(layer, img);
  } catch (e) {
    layer.remove();
    throw e;
  }
  // Narrow taper held at the live finger joints. The optical core is projected on the field.
  const wand = new T.Group(),
    axis = new T.Vector3(0, 1, 0),
    aim = new T.Vector3();
  wand.name = 'Starlight wand';

  function part(geo, y, color) {
    const mesh = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.25,
        roughness: 0.33
      })
    );
    mesh.position.y = y;
    wand.add(mesh);
  }
  part(new T.CylinderGeometry(0.003, 0.006, 0.319, 16), 0.131, 0xdddfff);
  part(new T.CylinderGeometry(0.008, 0.008, 0.046, 16), -0.005, 0x776da6);
  for (const y of [-0.025, 0.019, 0.032, 0.271])
    part(new T.CylinderGeometry(0.0086, 0.0086, 0.006, 16), y, 0xf4d295);
  part(new T.OctahedronGeometry(0.011), 0.292, 0xeaffff);
  scene.add(wand);
  return {
    conceal() {
      layer.style.visibility = 'hidden';
      wand.visible = false;
    },
    reveal() {
      layer.style.visibility = 'visible';
    },
    draw(t, s, view) {
      wand.position.copy(view.worldGrip);
      aim.set(view.direction * cos(s.angle), sin(s.angle), 0.075).normalize();
      wand.quaternion.setFromUnitVectors(axis, aim);
      wand.scale.setScalar(s.length);
      wand.visible = s.length > 0.005;
      field(t, s, view);
    },
    dispose() {
      wand.removeFromParent();
      for (const m of wand.children) {
        m.geometry.dispose();
        m.material.dispose();
      }
      layer.remove();
      layer.width = layer.height = 1;
    }
  };
}
