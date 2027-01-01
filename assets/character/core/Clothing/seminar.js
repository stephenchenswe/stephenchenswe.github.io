import { hangingStrip, support } from './inertia.js?v=777';

const backNormal = new T.Vector3(0, 0, 1).applyEuler(new T.Euler(-0.096, 0.038, -0.087));
const backPlane = backNormal.dot(new T.Vector3(0.081, 1.201, 0.187)) - 0.0265;

import * as T from '../vendor/three/build/three.module.js';
import { v } from '../Animation/pose.js?v=777';

function textile(kind) {
  const N = 256,
    tile = new Uint8Array(N * N * 4);
  let seed = 6183;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const fiber = (seed / 4294967296 - 0.5) * 13,
        herring = (x >> 4) & 1 ? 1 : -1;
      const warp = Math.cos((Math.PI * (x + herring * y)) / 4);
      const cable = Math.cos((x * Math.PI) / 16 + 1.25 * Math.sin((y * Math.PI) / 32 + herring * 0.8));
      const cross = Math.cos((y * Math.PI) / 4);
      let z = 229 + warp * 9 + fiber;
      if (kind === 'cricket') z = 224 + cable * 16 + cross * 7 + fiber;
      if (kind === 'archives') z = 220 + warp * 11 + cross * 7 + fiber + (x % 32 < 3 || y % 32 < 3 ? 9 : 0);
      if (kind === 'quad') z = 229 + warp * 5 + cross * 6 + fiber;
      z = Math.min(255, z);
      tile.set([z, z, z, 255], 4 * (x + y * N));
    }
  const map = new T.DataTexture(tile, N, N, T.RGBAFormat);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(kind === 'cricket' ? 2.4 : 4, kind === 'cricket' ? 2.4 : 4);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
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
        const k = band[i],
          u = blend[i],
          index = start + j;

        const pin = scarf
          ? 0
          : p.underScarf
            ? 0.72
            : T.MathUtils.smoothstep(book, 0.45, 0.98) *
              (1 - T.MathUtils.smoothstep(rest[j + 1], 1.341, 1.395));
        const travel = (side[k] + (side[k + 1] - side[k]) * u) * (1 - 0.91 * pin);
        const lift = (rise[k] + (rise[k + 1] - rise[k]) * u) * (1 - 0.98 * pin);
        const forward = out[k] + (out[k + 1] - out[k]) * u;
        const twist = travel * (scarf ? 3.7 : 7.8);
        const sn = Math.sin(twist),
          cs = Math.cos(twist);
        const offset = rest[j] - (scarf ? p.side * 0.058 : 0);
        position.array[index] = rest[j] + travel + (cs - 1) * offset;
        position.array[index + 1] = rest[j + 1] + lift;
        let reach = (forward + Math.abs(travel) * 0.32 - sn * offset) * (1 - 0.94 * pin);
        if (!scarf && book > 0 && rest[j + 1] < 1.37) {
          const plane =
            (backPlane + backNormal.x * position.array[index] - backNormal.y * position.array[index + 1]) /
            backNormal.z;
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
    weaves = new Map();
  root.name = 'Tailoring details';
  root.visible = false;
  parent.add(root);
  let lastAngle,
    lastLift = 0,
    garment = null,
    previousWrist = null;
  let gesture = 0,
    neck = null,
    bookAmount = 0;
  const drapes = new WeakMap();
  function flex(dt, angle, lift, reset, slide = 0, up = 0) {
    if (!root.visible || !garment) return;
    // The hem solver in textiles.js owns the coat. This pass only updates ties.
    if (lastAngle === undefined || reset || !(dt > 0)) neck?.(0, 0, 0, true, 0, bookAmount);
    else {
      const omega = T.MathUtils.clamp(
        Math.atan2(Math.sin(angle - lastAngle), Math.cos(angle - lastAngle)) / dt,
        -7,
        7
      );
      neck?.(
        dt,
        omega,
        T.MathUtils.clamp((lift - lastLift) / dt + up, -2, 2),
        false,
        Math.min(1, gesture / dt),
        bookAmount,
        slide,
        angle
      );
    }
    gesture = 0;
    lastAngle = angle;
    lastLift = lift;
  }
  return {
    update(body, visible, scale) {
      bookAmount = scale;
      root.visible = visible;
      const current = visible ? wardrobe.seminar : null;
      if (garment !== current) {
        garment = current;
        lastAngle = undefined;
        previousWrist = null;
        if (garment) {
          const surfaces = wardrobe.fabrics;
          const motions = [];
          for (const panel of surfaces) {
            const kind =
              panel.userData.kind === 'school-a'
                ? 'archives'
                : panel.userData.kind === 'school-b'
                  ? 'boathouse'
                  : panel.userData.kind;
            if (!weaves.has(kind)) weaves.set(kind, textile(kind));
            const weave = weaves.get(kind);
            panel.material.map = panel.material.bumpMap = weave;
            panel.material.bumpScale = kind === 'cricket' ? 0.032 : 0.013;
            panel.material.needsUpdate = true;
            if (!drapes.has(panel)) drapes.set(panel, neckMotion(panel));
            motions.push(drapes.get(panel));
          }
          neck = (...args) => motions.forEach((n) => n(...args));
        }
      }
      if (!visible) return;
      const wrist = body.joints[-1].wrist;
      gesture = previousWrist ? wrist.distanceTo(previousWrist) : 0;
      if (!previousWrist) previousWrist = wrist.clone();
      else previousWrist.copy(wrist);
    },
    flex,
    dispose() {
      const materials = new Set();
      root.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) materials.add(o.material);
      });
      materials.forEach((m) => m.dispose());
      weaves.forEach((m) => m.dispose());
      root.removeFromParent();
    },
  };
}
