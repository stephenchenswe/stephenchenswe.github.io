const gravity = 9.81;
const count = 6;
const limit = (x, maximum) => maximum * Math.tanh(x / maximum);

export function support() {
  let turn = 0,
    slide = 0,
    lift = 0;
  return (h, yaw, lateral, vertical, orientation) => {
    if (!h) {
      turn = slide = lift = 0;
      return;
    }
    const gain = -Math.expm1(-28 * h);
    const alpha = ((yaw - turn) * gain) / h;
    const along = ((lateral - slide) * gain) / h;
    const up = ((vertical - lift) * gain) / h;
    turn += h * alpha;
    slide += h * along;
    lift += h * up;
    return {
      turn,
      alpha,
      lateral: along * Math.cos(orientation),
      depth: -along * Math.sin(orientation),
      gravity: gravity + limit(up, 6),
      quiet: Math.abs(turn) + Math.abs(slide) + Math.abs(lift) < 1e-5,
    };
  };
}

export function hangingStrip(part) {
  const wool = part.kind === 'scarf';
  const spacing = (part.upper - part.lower) / count;
  const width = wool ? 0.058 * part.side : 0;
  const radius = wool ? 0.154 : 0.132;
  const resistance = wool ? 7.9 : 10.8;
  const bend = wool ? 8 : 30;
  const reach = wool ? (part.side < 0 ? 0.048 : 0.061) : 0.025;
  const array = () => new Float64Array(count + 1);
  const x = array(),
    z = array(),
    vx = array(),
    vz = array();
  const side = array(),
    rise = array(),
    out = array();

  function clear() {
    for (const data of [x, z, vx, vz, side, rise, out]) data.fill(0);
  }

  function tension(d, i, g) {
    const above = (count + 1 - i) * (d[i - 1] - d[i]);
    const below = i === count ? 0 : (count - i) * (d[i + 1] - d[i]);
    return ((above + below) * g) / spacing;
  }

  function advance(h, force) {
    const { turn, alpha, lateral, depth, gravity: g } = force;

    const air = 1.4 * radius * turn;
    const ax = limit(radius * alpha + lateral, 13) + width * turn ** 2 + air;
    const az = limit(depth - width * alpha, 9) + radius * turn ** 2;
    const drag = Math.exp(-resistance * h);
    for (let i = 1; i <= count; i++) {
      const fx = ax + 2 * turn * vz[i] + tension(x, i, g) - bend * x[i];
      const fz = az - 2 * turn * vx[i] + tension(z, i, g) - (bend + 24) * z[i];
      vx[i] = (vx[i] + fx * h) * drag;
      vz[i] = (vz[i] + fz * h) * drag;
    }
    for (let i = 1; i <= count; i++) {
      x[i] += h * vx[i];
      z[i] += h * vz[i];

      if (z[i] < 0) {
        z[i] = 0;
        vz[i] = Math.max(0, vz[i]);
      }
    }
  }

  function project(quiet) {
    let speed = 0;
    for (let i = 1; i <= count; i++) {
      speed += Math.abs(x[i]) + Math.abs(z[i]) + 0.1 * (Math.abs(vx[i]) + Math.abs(vz[i]));
      const t = i / count;
      const flex = t * (2 - t);
      side[i] = flex * limit(x[i], reach);
      out[i] = flex * limit(z[i], wool ? 0.039 : 0.018);
      const dx = side[i] - side[i - 1],
        dz = out[i] - out[i - 1];

      rise[i] = rise[i - 1] + spacing - Math.sqrt(Math.max(0, spacing ** 2 - dx ** 2 - dz ** 2));
    }
    if (quiet && speed < 0.00024) {
      clear();
      return false;
    }
    return true;
  }

  return { count, side, rise, out, clear, advance, project };
}
