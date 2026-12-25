// Numbers a senior composite pass checks before a match is called done.
// The formulas are in library/h5/camera-match.md and camera-solve-and-
// screens.md. Pure functions; no files are read.

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Seconds of exposure for a shutter angle at a frame rate.
export function exposureSeconds(angle, fps) {
  if (!(angle > 0 && angle <= 360) || !(fps > 0)) {
    throw new RangeError('angle must be in (0, 360] and fps above 0');
  }
  return angle / 360 / fps;
}

// Blur length in pixels for a move of speedPx per frame.
export function blurPx(speedPx, angle) {
  if (!(angle > 0 && angle <= 360)) throw new RangeError('bad angle');
  return Math.abs(speedPx) * angle / 360;
}

// Thin-lens blur disc in mm on the sensor; all lengths in mm.
export function cocMm(f, n, focus, subject) {
  if (!(focus > f)) throw new RangeError('focus must pass the lens length');
  return (f * f * Math.abs(subject - focus)) / (n * subject * (focus - f));
}

export function cocPx(f, n, focus, subject, sensorMm, widthPx) {
  return (cocMm(f, n, focus, subject) / sensorMm) * widthPx;
}

// Share of scene contrast kept at a distance, from visibility (same unit).
export function transmission(visibility, distance) {
  if (!(visibility > 0)) throw new RangeError('visibility above 0');
  return Math.exp((-3.912 / visibility) * Math.max(distance, 0));
}

// Excess screen colour left in a pixel: g - max(r, b) for green.
export function spill([r, g, b], screen = 'green') {
  const other = screen === 'green' ? Math.max(r, b) : Math.max(r, g);
  const own = screen === 'green' ? g : b;
  return Math.max(own - other, 0);
}

// Per-row shift that undoes rolling shutter: speed in px per frame,
// readout as a share of the frame time (0 to 1).
export function rowShift(speedPx, readoutShare, row, height) {
  return speedPx * readoutShare * (row / height);
}

// Verdict on a solve from its RMS reprojection error and frame width.
export function solveVerdict(rmsPx, widthPx) {
  const limit = widthPx >= 3840 ? 1.0 : 0.5;
  if (rmsPx < 0) throw new RangeError('rms is not negative');
  if (rmsPx <= limit) return { ok: true, limit };
  return { ok: false, limit, why: `rms ${rmsPx} px is over ${limit} px` };
}

// Pass or fail for a matte-and-match record.
export function check(kind, v) {
  switch (kind) {
    case 'solve': return solveVerdict(v.rms, v.width);
    case 'spill': {
      const s = spill(v.rgb, v.screen);
      return { ok: s <= 0.02, spill: s };
    }
    case 'shutter': {
      const ok = v.angle >= 90 && v.angle <= 270;
      return { ok, seconds: exposureSeconds(v.angle, v.fps) };
    }
    default: throw new Error(`unknown kind ${kind}`);
  }
}

if (process.argv[1] && process.argv[1].endsWith('comp-check.mjs')) {
  const [kind, ...a] = process.argv.slice(2);
  const n = a.map(Number);
  const map = {
    solve: () => check('solve', { rms: n[0], width: n[1] }),
    spill: () => check('spill', { rgb: n.slice(0, 3), screen: a[3] }),
    shutter: () => check('shutter', { angle: n[0], fps: n[1] }),
    blur: () => ({ px: blurPx(n[0], n[1]) }),
  };
  if (!map[kind]) {
    console.error('usage: comp-check.mjs solve|spill|shutter|blur ...');
    process.exit(2);
  }
  const r = map[kind]();
  console.log(JSON.stringify(r));
  process.exit(r.ok === false ? 1 : 0);
}
