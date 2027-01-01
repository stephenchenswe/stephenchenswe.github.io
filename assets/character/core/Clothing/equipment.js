import * as T from '../vendor/three/build/three.module.js';
import { fade, v } from '../Animation/pose.js?v=777';

// The origin of each prop is in the player's grip. Keep detail geometry in meters.
function guitar(root, k, small) {
  const { mat, mesh, box, ball, ring, tube, surface } = k;
  const edge = mat(0x391c16, 0.13, 0.31),
    finger = mat(0x301c18, 0.09, 0.47);
  const pearl = mat(0xf4dab0, 0.18, 0.35),
    gold = mat(0xd4a76b, 0.58, 0.37),
    string = mat(0xdad9cc, 0.53, 0.47);
  const body = new T.Shape();
  body.moveTo(-0.743, 0);
  if (!small) {
    body.bezierCurveTo(-0.738, 0.204, -0.618, 0.249, -0.524, 0.182);
    body.bezierCurveTo(-0.422, 0.089, -0.392, 0.169, -0.335, 0.161);
    body.bezierCurveTo(-0.236, 0.155, -0.228, 0.069, -0.229, 0);
    body.bezierCurveTo(-0.228, -0.069, -0.236, -0.155, -0.335, -0.161);
    body.bezierCurveTo(-0.392, -0.169, -0.422, -0.089, -0.524, -0.182);
    body.bezierCurveTo(-0.618, -0.249, -0.738, -0.204, -0.743, 0);
  } else {
    body.bezierCurveTo(-0.72, 0.116, -0.71, 0.145, -0.646, 0.144);
    body.bezierCurveTo(-0.594, 0.144, -0.494, 0.087, -0.387, 0.091);
    body.bezierCurveTo(-0.276, 0.098, -0.247, 0.087, -0.216, 0);
    body.bezierCurveTo(-0.254, -0.127, -0.33, -0.097, -0.413, -0.119);
    body.bezierCurveTo(-0.59, -0.151, -0.708, -0.243, -0.733, -0.157);
    body.bezierCurveTo(-0.746, -0.104, -0.743, -0.06, -0.743, 0);
  }
  const rim = small ? 0.034 : 0.043;
  const grain = surface(root, 1, 1, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 0);
    for (const [p, col] of small
      ? [
          [0, '#74331b'],
          [0.4, '#ae5e2e'],
          [1, '#672b18'],
        ]
      : [
          [0, '#c87832'],
          [0.4, '#ffc774'],
          [1, '#d18e41'],
        ])
      g.addColorStop(p, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 490; i++) {
      c.strokeStyle = i % 5 ? '#5024122a' : '#fff5af58';
      c.lineWidth = 0.5 + (i % 7) * 0.24;
      c.beginPath();
      for (let j = 0; j < 540; j += 8)
        c.lineTo(
          j,
          i * 1.34 + 3 * Math.cos(j * 0.011 + Math.sin(i * 0.02)) + Math.sin(j * 0.091 + i * 12) * 0.55
        );
      c.stroke();
    }
    c.fillStyle = '#70341852';
    c.fillRect(0, 320, 512, 1);
  });
  const top = grain.material;
  top.roughness = 0.35;
  grain.removeFromParent();
  grain.geometry.dispose();
  const geo = new T.ExtrudeGeometry(body, {
    depth: 2 * rim - 0.004,
    bevelThickness: 0.002,
    bevelSize: 0.0027,
    bevelSegments: 3,
    curveSegments: 20,
  });
  const frame = new T.Mesh(geo, [top, edge]);
  frame.position.z = -rim + 0.002;
  root.add(frame);
  const p = geo.attributes.position,
    uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 0.76) / 0.59, 0.5 + p.getY(i) / 0.51);
  const rimLine = body.getSpacedPoints(106);
  for (const z of [-rim + 0.001, rim - 0.001])
    tube(
      root,
      small ? gold : pearl,
      rimLine.map((u) => [u.x, u.y, z]),
      0.002,
      144
    );
  const hole = small ? -0.443 : -0.419,
    rad = small ? 0.037 : 0.054;
  mesh(root, new T.CircleGeometry(rad, 64), 0x140e0d, hole, 0, rim + 0.0009);
  for (let i = 0; i < 5; i++)
    ring(root, [edge, gold, edge, pearl, edge][i], hole, 0, rim + 0.0013, rad + 0.00285 * i, 0.0015);
  if (!small) {
    const guard = new T.Shape();
    guard.moveTo(-0.502, -0.018);
    guard.bezierCurveTo(-0.483, -0.115, -0.318, -0.024, -0.347, -0.07);
    guard.bezierCurveTo(-0.408, -0.15, -0.534, -0.172, -0.502, -0.018);
    mesh(root, new T.ShapeGeometry(guard), mat(0x531814, 0.24, 0.29), 0, 0, rim + 0.0011);
  } else for (let j = 0; j < 2; j++) ring(root, edge, -0.54 + j * 0.07, -0.084, rim + 0.001, 0.015, 0.0018);
  box(root, edge, -0.554, 0, rim + 0.005, 0.041, 0.161, 0.01);
  box(root, pearl, -0.539, 0, rim + 0.01, 0.004, 0.089, 0.005);
  const neckZ = rim - 0.008;
  box(root, edge, -0.051, 0, neckZ - 0.013, 0.566, 0.054, 0.03);
  box(root, finger, -0.085, 0, neckZ + 0.008, 0.523, 0.062, 0.011);
  box(root, pearl, 0.151, 0, neckZ + 0.016, 0.006, 0.054, 0.005);
  for (let i = 0; i < 20; i++) {
    const x = 0.151 - 0.688 * (1 - Math.pow(2, -i / 12));
    box(root, gold, x, 0, neckZ + 0.014, 0.0018, 0.061, 0.0024);
    if ([3, 5, 7, 9, 12, 15, 17].includes(i))
      ball(root, pearl, x + 0.009, 0, neckZ + 0.015, 0.0036, 0.0036, 0.0014);
  }
  const head = new T.Shape();
  head.moveTo(0.148, 0.027);
  head.lineTo(0.257, 0.044);
  head.lineTo(0.277, 0.031);
  head.lineTo(0.277, -0.031);
  head.lineTo(0.257, -0.044);
  head.lineTo(0.148, -0.027);
  head.closePath();
  mesh(
    root,
    new T.ExtrudeGeometry(head, {
      depth: 0.016,
      bevelThickness: 0.002,
      bevelSize: 0.003,
      bevelSegments: 3,
    }),
    edge,
    0,
    0,
    neckZ - 0.011
  );
  for (let i = 0; i < 6; i++) {
    const y = (i - 2.5) * 0.009,
      s = i < 3 ? -1 : 1,
      tx = 0.178 + Math.min(i, 5 - i) * 0.034;
    ball(root, pearl, -0.565, y * 1.39, rim + 0.011, 0.004);
    tube(
      root,
      i >= 3 ? gold : string,
      [
        [-0.564, y * 1.39, rim + 0.011],
        [-0.54, y * 1.33, rim + 0.013],
        [-0.4, y * 1.27, rim + 0.013],
        [-0.064, y * 1.095, rim + 0.012],
        [0.151, y, rim + 0.011],
        [tx, 0.023 * s, rim + 0.004],
      ],
      i >= 3 ? 0.00089 : 0.00067,
      25
    );
    ball(root, gold, tx, 0.024 * s, neckZ + 0.006, 0.005, 0.005, 0.009);
    box(root, string, tx, 0.043 * s, neckZ - 0.004, 0.006, 0.028, 0.006);
    ball(root, pearl, tx, 0.054 * s, neckZ - 0.004, 0.008, 0.005, 0.011);
  }
  // Place the fingerboard just behind the fingertips of the fretting hand.
  for (const o of root.children) o.position.z -= rim + 0.009;
}

function tennis(root, k) {
  const { mat, mesh, group, box, tube, ball } = k;
  const frame = mat(0x162336, 0.29, 0.3),
    inset = mat(0x8c3924, 0.29, 0.27),
    linen = mat(0xebe5d7, 0, 0.91);
  const loop = (r, t, z) =>
    Array.from({ length: 81 }, (_, n) => [
      0.46 + r * Math.cos((n * Math.PI) / 40),
      t * Math.sin((n * Math.PI) / 40),
      z,
    ]);
  tube(root, frame, loop(0.179, 0.133, 0), 0.0099, 108);
  for (const s of [-1, 1]) {
    tube(root, inset, loop(0.182, 0.136, s * 0.009), 0.0017, 108);
    tube(
      root,
      frame,
      [
        [0.052, 0.005 * s, 0],
        [0.142, 0.011 * s, 0],
        [0.205, 0.039 * s, 0],
        [0.282, 0.084 * s, 0],
        [0.347, 0.104 * s, 0],
      ],
      0.0091
    );
    tube(
      root,
      inset,
      [
        [0.135, 0.013 * s, 0.008],
        [0.207, 0.041 * s, 0.008],
        [0.277, 0.081 * s, 0.008],
      ],
      0.0016
    );
  }
  for (let j = -9; j <= 9; j++) {
    const y = 0.0136 * j,
      x = 0.175 * Math.sqrt(1 - (y / 0.133) ** 2);
    box(root, linen, 0.46, y, 0, 2 * x, 0.0014, 0.0014);
  }
  for (let j = -10; j <= 10; j++) {
    const x = 0.0165 * j,
      y = 0.131 * Math.sqrt(1 - (x / 0.179) ** 2);
    box(root, linen, 0.46 + x, 0, 0.0009, 0.0015, 2 * y, 0.0014);
  }
  for (let i = 0; i < 19; i++) {
    const x = -0.074 + 0.011 * i;
    const grip = mesh(
      root,
      new T.CylinderGeometry(0.016, 0.015, 0.0125, 12),
      i === 18 ? frame : linen,
      x,
      0,
      0
    );
    grip.rotation.z = Math.PI / 2;
  }
  box(root, frame, -0.082, 0, 0, 0.008, 0.03, 0.03);
  const sphere = group(root);
  const felt = mat(0xd1dd45, 0, 0.99);
  ball(sphere, felt, 0, 0, 0, 0.0334);
  const seam = Array.from({ length: 81 }, (_, i) => {
    const th = (i * Math.PI) / 40,
      y = 0.0215 * Math.cos(2 * th),
      r = Math.sqrt(0.0334 ** 2 - y * y);
    return [Math.cos(th) * r, y, r * Math.sin(th)];
  });
  tube(sphere, linen, seam, 0.0012, 108);
  return sphere;
}

function iron(root, k) {
  const { mat, mesh, box, ball, ring } = k;
  const steel = mat(0xc0c9d0, 0.55, 0.27),
    rubber = mat(0x202334, 0.07, 0.96);
  mesh(root, new T.CylinderGeometry(0.0067, 0.0043, 0.742, 18), steel, 0, -0.468, 0);
  mesh(root, new T.CylinderGeometry(0.0149, 0.012, 0.24, 19), rubber, 0, -0.074, 0);
  for (let i = 0; i < 21; i++)
    ring(
      root,
      i === 18 || i === 2 ? 0xc7a85d : 0x353649,
      0,
      0.04 - i * 0.0114,
      0,
      0.0137 - i * 0.00012,
      0.001
    ).rotation.x = Math.PI / 2;
  mesh(root, new T.CylinderGeometry(0.007, 0.009, 0.069, 16), steel, 0, -0.808, 0);
  const club = new T.Shape();
  club.moveTo(0.005, -0.829);
  club.bezierCurveTo(-0.039, -0.827, -0.106, -0.775, -0.115, -0.814);
  club.bezierCurveTo(-0.122, -0.86, -0.054, -0.86, -0.008, -0.855);
  club.lineTo(0.005, -0.84);
  club.closePath();
  mesh(
    root,
    new T.ExtrudeGeometry(club, {
      depth: 0.019,
      bevelSize: 0.004,
      bevelThickness: 0.005,
      bevelSegments: 3,
    }),
    steel,
    0,
    0,
    -0.009
  );
  for (let i = 0; i < 6; i++)
    box(root, 0x737e86, -0.069, -0.809 - 0.007 * i, 0.015, 0.048 + i * 0.006, 0.0011, 0.001);
  ball(root, 0x2c364e, -0.061, -0.834, -0.016, 0.029, 0.012, 0.002);
}

export function equipment(root, id, k) {
  root.name = id;
  const racquet = id === 'racket',
    club = id === 'iron';
  const sphere = racquet ? tennis(root, k) : null;
  if (club) iron(root, k);
  else if (!racquet) guitar(root, k, id === 'cedar');
  return (body, drift) => {
    const s = fade(body.still, 0.65, 1);
    root.visible = s > 0.01;
    if (!root.visible) return;
    root.scale.setScalar(s);
    const j = body.joints;
    if (racquet) {
      root.position.copy(j.handle).add(v(-0.002, 0.008, -0.023));
      root.rotation.set(0.017, -0.188, -0.068 + drift * 0.33 + body.step * 0.12);
      sphere.position
        .copy(j.support)
        .add(v(-0.013, -0.003, -0.012))
        .sub(root.position)
        .applyQuaternion(root.quaternion.clone().invert());
    } else if (club) {
      root.position.copy(j.handle).add(v(0.003, 0, -0.004));
      root.rotation.set(-0.062, -0.09, -0.112 + body.step * 0.42 + drift * 0.66);
      root.scale.y *= Math.min(1, (j.handle.y + body.lift - 0.006) / 0.863);
    } else {
      root.position.copy(j.support).add(v(0.006, 0.012, -0.011));
      root.rotation.set(0, 0.028, 0.243 + drift * 0.09 + body.step * 0.016);
    }
  };
}
