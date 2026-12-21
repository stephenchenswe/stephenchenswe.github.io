import { pose as starlightPose } from './Magic/starlight.js?v=175';
import { connect } from './bridge.js?v=175';
import { clampViewTilt } from './Algorithms/view.js';
import { duration as durations } from './Animation/actions.js';

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const smooth = (value) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

// This canvas is only a presentation surface. It does not own any WebGL state.
export async function prepareRuntime(canvas, config, progress) {
  const display = canvas.getContext('2d', { alpha: true });
  if (!display) throw Error('Presentation surface unavailable');
  let session = await connect(config);
  progress(68);
  let active = false,
    closed = false,
    rendering = false,
    swapping = false;
  let raf = 0,
    last = 0,
    clock = 0,
    blinkAt = 4.1,
    settle = 0,
    recovering = false;
  let outfit = config.chosen,
    action = 'idle',
    start = 0,
    duration = 0,
    direction = 1;
  let yaw = 0,
    pitch = 0,
    roll = 0,
    lighting = 1,
    quality = 'auto';
  let gaze = [0, 0],
    target = [0, 0],
    cast = null,
    dirty = true,
    castToken = 0;
  const initialHeight = Math.round(
    0.9 *
      (innerWidth < 960
        ? clamp(innerHeight * 0.22, 162, 214)
        : clamp(Math.min(innerHeight * 0.33, innerWidth * 0.24), 236, 356))
  );
  function options() {
    const h = canvas.clientHeight || initialHeight;
    return {
      w: canvas.clientWidth || Math.round(h * 1.2),
      h,
      dpr: window.devicePixelRatio || 1,
      quality,
      lighting,
      yaw,
      pitch,
      roll,
      action,
      t: clock - start,
      duration,
      direction,
      gaze,
      state: null,
      dt: 0,
      lid: 0,
    };
  }
  function present(result) {
    const image = result.frame;
    try {
      if (!image?.width || !image.height || !result.outfit) throw Error('Empty frame');
      if (canvas.width !== image.width || canvas.height !== image.height) {
        canvas.width = image.width;
        canvas.height = image.height;
      }
      display.globalCompositeOperation = 'copy';
      display.drawImage(image, 0, 0);
      canvas.dataset.outfit = result.outfit;
      canvas.dataset.quality = quality;
      canvas.dataset.complete = 'true';
    } finally {
      image?.close?.();
    }
  }
  async function test(candidate, boot = false) {
    const poses = [
      ['idle', 0],
      ['wave', 1.2],
      ['spell', 1.115],
      ['idle', 0],
    ];
    for (const [index, [key, time]] of poses.entries()) {
      await frame();
      const result = await candidate.call('render', {
        ...options(),
        action: key === 'spell' ? 'idle' : key,
        state: key === 'spell' ? starlightPose(time, 1) : null,
        wand: key === 'spell',
        t: time,
        duration: durations[key] || 1,
        dt: index ? 0.033 : 0,
        trial: true,
      });
      if (key === 'spell' && !result.grip?.every(Number.isFinite)) {
        result.frame?.close?.();
        throw Error('No wand projection');
      }
      if (index === poses.length - 1) {
        present(result);
        // A valid WebGL frame may still arrive as a transparent bitmap. Verify
        // the actual presentation surface before exposing any avatar controls.
        if (boot) {
          const { width: w, height: h } = canvas;
          const pixels = display.getImageData(0, 0, w, h).data;
          const bands = [0, 0, 0];
          for (let y = 0; y < h; y += 4)
            for (let x = 0; x < w; x += 4)
              if (pixels[(y * w + x) * 4 + 3] > 64) bands[Math.floor((y * 3) / h)]++;
          if (bands.some((n) => n < (w * h) / 8000)) throw Error('Incomplete presentation');
        }
      } else result.frame.close?.();
      if (boot) progress(77 + index * 7);
    }
  }
  try {
    await test(session, true);
    canvas.dataset.renderer = session.mode;
  } catch (error) {
    session.stop();
    // Some drivers create an offscreen context but fail to export its first bitmap.
    if (session.mode !== 'worker') throw error;
    session = await connect({ ...config, detached: true, attempt: config.attempt || 1 });
    try {
      await test(session, true);
      canvas.dataset.renderer = session.mode;
    } catch (retry) {
      session.stop();
      throw retry;
    }
  }

  function play(key, spec = {}) {
    action = key;
    start = clock;
    duration = spec.duration ?? durations[key] ?? 0;
    direction = spec.direction || 1;
    canvas.dataset.action = key;
    dirty = true;
  }

  function endCast(cancelled = false) {
    castToken++;
    const previous = cast;
    cast = null;
    try {
      previous?.fx.dispose();
    } catch {}
    if (previous) canvas.dataset.spellStatus = cancelled ? 'interrupted' : 'complete';
    if (!previous?.events.departureOnly || cancelled) canvas.style.opacity = '1';
    dirty = true;
    if (previous) previous.events.finish(cancelled);
  }

  async function performCast(spell, events) {
    if (cast || closed || swapping || !spell) {
      events.finish(true);
      return;
    }
    const token = ++castToken;
    try {
      const module = await spell.load();
      const fx = await module.prepare(canvas);
      if (closed || token !== castToken) {
        fx.dispose();
        return;
      }
      play('idle');
      canvas.dataset.spellStatus = 'casting';
      cast = {
        sample: null,
        previousTime: 0,
        fieldError: false,
        module,
        fx,
        events,
        spell,
        elapsed: 0,
        moved: false,
      };
      last = 0;
    } catch {
      events.finish(true);
    }
  }

  function drawSpell(current, state, result, age) {
    const { events, module, fx } = current;
    if (!current.moved && age >= module.transfer) {
      current.moved = true;
      events.relocate();
    }
    const rect = canvas.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height * (0.5 + 0.918 / (2 * result.hh));
    const H = (rect.height * 1.792) / (2 * result.hh);
    const grip = [
      x + (result.grip[0] * rect.width) / 2,
      rect.top + (0.5 - 0.5 * result.grip[1]) * rect.height,
    ];
    if (!current.fieldError) {
      try {
        // Attach light to the wand actually on screen. A worker can be several
        // frames behind the particle clock, especially during the circular sweep.
        const tip =
          current.spell.id === 'starlight' && result.angle != null
            ? { ...state, angle: result.angle, length: result.length }
            : state;
        fx.draw(age, tip, { x, y, H, grip, direction: events.direction });
      } catch (error) {
        current.fieldError = true;
        fx.dispose();
        console.info('Optical layer interrupted', error.message);
      }
    }
    events.onFrame?.(age, state, { x, y, H });
    canvas.style.opacity = String(clamp(state.opacity, 0, 1));
    events.onPhase(state.phase);
  }

  async function recover(reason) {
    if (closed || recovering) return;
    recovering = true;
    // A context interruption freezes the last complete picture and cannot resize the page.
    // A presentation interruption must never restart the passage clock.
    play('idle');
    if (reason.message === 'CONTEXT_LOST') {
      for (let count = 0; count < 10 && !closed; count++) {
        await delay(450);
        try {
          const result = await session.call('render', { ...options(), trial: true });
          present(result);
          recovering = false;
          return;
        } catch {}
      }
    }
    session.stop();
    for (let attempt = 1; attempt <= 11 && !closed; attempt++) {
      await delay(Math.min(4000, attempt * 400));
      let replacement;
      try {
        replacement = await connect({ ...config, attempt });
        await test(replacement);
        session = replacement;
        if (outfit.id !== config.chosen.id) {
          try {
            await session.call('check', outfit);
            present(await session.call('wear', { item: outfit, params: options() }));
          } catch {
            outfit = config.chosen;
            canvas.dispatchEvent(new Event('outfit-reset'));
          }
        }
        recovering = false;
        dirty = true;
        return;
      } catch {
        replacement?.stop();
      }
    }
    // Keep the last visible frame and local controls if the device cannot recover.
    recovering = false;
    closed = true;
    if (cast) endCast(true);
  }

  // The optics follow foreground time. There is at most one 3D request in flight.
  // A slow frame may change the sampling density, never the order of the phases.
  function advancePassage(current, now) {
    const delta = current.previousTime ? Math.min(0.1, Math.max(0, (now - current.previousTime) / 1000)) : 0;
    current.previousTime = now;
    const age = (current.elapsed = Math.min(current.module.duration, current.elapsed + delta));
    const state = current.module.pose(age, current.events.direction);
    const dx = state.wrist?.[0] || 0;
    const dy = state.wrist?.[1] || 1;
    if (!current.moved && age >= current.module.transfer) current.sample = null;
    const sample = current.sample || { hh: 0.984, grip: [dx / 1.18, (dy - 0.918) / 0.984] };
    drawSpell(current, state, sample, age);
    if (age >= current.module.duration) {
      endCast();
      return null;
    }
    return state;
  }

  async function tick(now) {
    raf = 0;
    if (!active || closed) return;
    raf = requestAnimationFrame(tick);
    if (document.hidden || swapping) {
      if (cast) cast.previousTime = 0;
      last = 0;
      return;
    }
    const current = cast;
    let state = null;
    if (current) {
      try {
        state = advancePassage(current, now);
      } catch (error) {
        console.info('Passage stopped safely', error.message);
        endCast(true);
        return;
      }
      if (!state) return;
      // The transfer is invisible. Render the new pose under the arriving
      // cloud before the figure becomes opaque, never the old departing pose.
      if (state.opacity <= 0 && current.elapsed > 0.2 && !current.moved) return;
    }
    if (recovering || rendering || (last && now - last < 1000 / 60 - .6)) return;
    const elapsed = last ? clamp((now - last) / 1000, 0, 0.25) : 0;
    const dt = Math.min(elapsed, 0.1);
    last = now;
    clock += elapsed;
    if (action !== 'idle' && clock - start >= duration) play('idle');
    if (clock > blinkAt + 0.25) blinkAt = clock + 3.7 + Math.random() * 1.9;
    const lid = smooth((clock - blinkAt) / 0.082) * (1 - smooth((clock - blinkAt - 0.09) / 0.12));
    if (gaze.some((v, i) => Math.abs(v - target[i]) > 0.0001)) {
      gaze = gaze.map((v, i) => v + (target[i] - v) * (1 - Math.exp(-10 * dt)));
      dirty = true;
    }
    if (dirty || cast || action !== 'idle' || lid) settle = clock + 1.12;
    if (!dirty && !cast && action === 'idle' && !lid && clock >= settle) return;
    const age = current?.elapsed || 0;
    rendering = true;
    dirty = false;
    try {
      const params = { ...options(), dt, lid };
      if (current) {
        params.state = state;
        params.direction = current.events.direction;
        params.wand = current.spell.id === 'starlight';
      }
      const result = await session.call('render', params);
      const oldSide = current?.moved && age < current.module.transfer;
      if (closed || current !== cast || swapping || oldSide) {
        result.frame.close?.();
        return;
      }
      if (current) {
        current.sample = { hh: result.hh, grip: result.grip, angle: state.angle, length: state.length };
      }
      present(result);
    } catch (error) {
      // Keep the validated bitmap. Diagnostics and recovery stay in the companion.
      void recover(error);
    } finally {
      rendering = false;
    }
  }

  function clearTime() {
    last = 0;
    if (cast) cast.previousTime = 0;
  }
  document.addEventListener('visibilitychange', clearTime);
  function activate(value) {
    active = value;
    if (!active) {
      cancelAnimationFrame(raf);
      raf = last = 0;
    } else if (!raf) {
      dirty = true;
      raf = requestAnimationFrame(tick);
    }
  }
  function setRotation(value) {
    yaw = ((value % 360) + 360) % 360;
    dirty = true;
  }
  function tilt(p, r) {
    [pitch, roll] = clampViewTilt(p, r);
    dirty = true;
  }
  return {
    get ready() {
      return !closed;
    },
    get rotation() {
      return yaw;
    },
    get tilt() {
      return pitch;
    },
    get roll() {
      return roll;
    },
    get action() {
      return cast ? 'teleport' : action;
    },
    get outfit() {
      return outfit.id;
    },
    activate,
    play,
    setRotation,
    setViewTilt: tilt,
    cast: performCast,
    setLighting(value) {
      lighting = value;
      dirty = true;
    },
    setQuality(value) {
      quality = value;
      dirty = true;
    },
    setGaze(x = 0, y = 0) {
      target = [clamp(x, -1, 1), clamp(y, -1, 1)];
      dirty = true;
    },
    setTilt(value) {
      tilt(value, roll);
    },
    setRoll(value) {
      tilt(pitch, value);
    },
    rotateBy(value) {
      setRotation(yaw + value);
    },
    tiltBy(value) {
      tilt(pitch + value, roll);
    },
    tiltViewBy(p, r) {
      tilt(pitch + p, roll + r);
    },
    resized() {
      dirty = true;
    },
    check(item) {
      return session.call('check', item);
    },
    async wear(item) {
      if (swapping || closed || recovering || cast) return false;
      swapping = true;
      try {
        const result = await session.call('wear', { item, params: options() });
        present(result);
        outfit = item;
        dirty = true;
        return true;
      } finally {
        swapping = false;
      }
    },
    dispose() {
      closed = true;
      activate(false);
      document.removeEventListener('visibilitychange', clearTime);
      if (cast) endCast(true);
      session.stop();
    },
  };
}
