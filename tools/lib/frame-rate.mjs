// The one home of the frame-rate rule (rule 5ai) and its one measure's
// judging half. Every maker names a class; nothing else states a limit.
//   animation  logo and graphic motion, website clips and loops,
//              real-time scenes, interface motion: 30 to 60 new frames
//   cinematic  filmed or generated scenes told as a film: exactly 24
//   film       any other film (reel, ad, talking piece): 30 by default,
//              inside Instagram's range
// "New" frames are frames that really differ where something moves, so
// a 24 clip padded to 30 by repeats fails; a still shot is no fault.

/** Instagram's limits, as Meta publishes them for the interface we
 * post through (page "IG User Media"). A delivery warns when the date
 * is over `staleDays` old. */
export const INSTAGRAM = Object.freeze({
  readOn: '2026-12-23', staleDays: 30, source: 'ig-api',
  fps: { min: 23, max: 60 }, maxWidth: 1920, mbps: 25, audioKbps: 128,
  reel: { minSeconds: 3, maxSeconds: 900, maxBytes: 300_000_000 },
  story: { minSeconds: 3, maxSeconds: 60, maxBytes: 100_000_000 },
  ad: { width: 1440, height: 2560, maxBytes: 4_000_000_000 },
});

export const CLASSES = Object.freeze({
  animation: { min: 30, max: 60, deliver: 30, interface: 60 },
  cinematic: { min: 24, max: 24, deliver: 24 },
  film: { min: INSTAGRAM.fps.min, max: INSTAGRAM.fps.max, deliver: 30 },
});

/** What a maker may be asked to write, across the three classes. */
export const MAKER_FPS = Object.freeze({ min: CLASSES.cinematic.min,
  max: CLASSES.animation.max, deliver: CLASSES.animation.deliver });

export function classOf(name) {
  const c = CLASSES[name];
  if (!c) throw new Error(`frame-rate class ${name}: name one of `
    + Object.keys(CLASSES).join(', '));
  return c;
}

/** The rate a maker of this class writes when not told otherwise;
 * `interface` is for interface motion and real-time scenes. */
export const defaultFps = (cls, kind) => (kind === 'interface'
  && classOf(cls).interface) || classOf(cls).deliver;

/** Why `fps` cannot be written for this class; '' when it can. */
export function rateFault(cls, fps) {
  const c = classOf(cls);
  if (cls === 'cinematic') {
    return fps === 24 ? '' : `a cinematic film is exactly 24 frames a `
      + `second, not ${fps}`;
  }
  return fps >= c.min && fps <= c.max ? '' : `${cls} runs at ${c.min} to `
    + `${c.max} frames a second, not ${fps}`;
}

export function assertRate(cls, fps) {
  const why = rateFault(cls, fps);
  if (why) throw new Error(why);
  return fps;
}

/** Whether Instagram's figures are too old to rely on; '' if not. */
export function limitsAge(now = new Date().toISOString().slice(0, 10)) {
  const days = Math.floor(
    (Date.parse(now) - Date.parse(INSTAGRAM.readOn)) / 86_400_000);
  return days <= INSTAGRAM.staleDays ? '' : `Instagram's limits were read `
    + `on ${INSTAGRAM.readOn}, ${days} days ago: read Meta's page again`;
}

// A frame is new when at least NEW changed pixels differ from the one
// before; motion is clear (and judged) at CLEAR. Pixels are those of
// the measure's 320-wide picture.
export const PIXELS = Object.freeze({ step: 10, new: 4, clear: 40 });
// A longer pause in clear motion ends a span: 0.22 s still judges
// anything moving 5 or more times a second.
const GAP_S = 0.22;
const SPAN_S = 0.4;   // a shorter span proves nothing
const WINDOW_S = 1;
const SLACK = 0.95;   // 29.97 and one dropped frame pass

/** The spans where something clearly moves: [first, last] frame. */
export function movingSpans(times, changed, gap = GAP_S) {
  const at = [];
  changed.forEach((n, i) => { if (n >= PIXELS.clear) at.push(i); });
  const out = [];
  for (const i of at) {
    const last = out.at(-1);
    if (last && times[i] - times[last[1]] <= gap) last[1] = i;
    else out.push([i, i]);
  }
  return out.filter(([a, b]) => times[b] - times[a] >= SPAN_S);
}

/** New frames a second in the slowest window of one span. */
export function slowest(times, changed, [a, b]) {
  let worst = { fps: Infinity, from: times[a], to: times[b] };
  for (let i = a; i < b; i++) {
    let j = i, news = 0;
    while (j < b && times[j] - times[i] < WINDOW_S - 1e-6) {
      j++;
      if (changed[j] >= PIXELS.new) news++;
    }
    const secs = times[j] - times[i];
    if (secs < Math.min(WINDOW_S, times[b] - times[a]) - 0.05) break;
    if (news / secs < worst.fps) {
      worst = { fps: news / secs, from: times[i], to: times[j] };
    }
  }
  return worst;
}

const floorFor = (cls, declared) => (cls === 'animation'
  ? CLASSES.animation.min
  : Math.min(declared, CLASSES[cls].deliver)) * SLACK;

/** Frames written a second: the average, the most in any second. */
export function written(times) {
  const n = times.length;
  if (n < 2) return { fps: 0, peak: 0, constant: true };
  const fps = (n - 1) / (times[n - 1] - times[0]);
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  const short = Math.min(...gaps);
  const constant = gaps.every((g) => Math.abs(g - 1 / fps) < 0.0015);
  let peak = 0;
  for (let i = 0, j = 0; i < n; i++) {
    while (j < n && times[j] - times[i] < 1 - 1e-4) j++;
    peak = Math.max(peak, j - i);
  }
  if (times[n - 1] - times[0] < 1) peak = Math.round(1 / short);
  return { fps, peak, constant };
}

const r2 = (x) => Math.round(x * 100) / 100;

function containerFaults(cls, w) {
  const out = [];
  if (cls === 'cinematic') {
    if (!w.constant || Math.abs(w.fps - 24) > 0.005) {
      out.push(`a cinematic film is exactly and constantly 24 frames a `
        + `second; this writes ${r2(w.fps)}`
        + (w.constant ? '' : ', at a varying rate'));
    }
    return out;
  }
  const c = classOf(cls);
  if (w.peak > c.max + 1) out.push(`${w.peak} frames in one second; `
    + `${cls} takes at most ${c.max}`);
  if (w.fps < c.min * 0.999 - 0.03) out.push(`${r2(w.fps)} frames a `
    + `second written; ${cls} takes at least ${c.min}`);
  return out;
}

/** The measure's verdict. `times` are the frames' show times in
 * seconds, `changed[i]` the pixels of frame i that differ from i-1. */
export function judge(cls, times, changed) {
  classOf(cls);
  const w = written(times);
  const faults = containerFaults(cls, w);
  const floor = floorFor(cls, w.fps);
  let newFps = null;
  const spans = movingSpans(times, changed);
  for (const span of spans) {
    const s = slowest(times, changed, span);
    newFps = newFps === null ? s.fps : Math.min(newFps, s.fps);
    if (s.fps < floor - 1e-9) faults.push(`${r2(s.fps)} new frames a `
      + `second from ${r2(s.from)} s to ${r2(s.to)} s (${cls} needs `
      + `${r2(floor / SLACK)}; repeated or dropped frames)`);
  }
  return { ok: faults.length === 0, cls, faults, frames: times.length,
    writtenFps: r2(w.fps), peakFps: w.peak, constant: w.constant,
    movingSpans: spans.length, slowestNewFps: newFps === null ? null
      : r2(newFps) };
}

// A live page sends a frame only when something changes, so its still
// moments are not judged, and a slower pause (3 a second) still counts.
const PAGE_GAP_S = 0.34;

/** The verdict on one capture of a running page: every moving span at
 * 30 or more new frames a second, and no second holding over 60. */
export function judgePage(times, changed) {
  const { min, max } = CLASSES.animation;
  const faults = [];
  const peak = times.length > 1 ? written(times).peak : 0;
  if (peak > max + 1) faults.push(`${peak} frames drawn in one second; `
    + `a page draws at most ${max}`);
  let slowestNewFps = null;
  for (const span of movingSpans(times, changed, PAGE_GAP_S)) {
    const s = slowest(times, changed, span);
    slowestNewFps = slowestNewFps === null ? r2(s.fps)
      : Math.min(slowestNewFps, r2(s.fps));
    if (s.fps < min * SLACK) faults.push(`${r2(s.fps)} new frames a `
      + `second from ${r2(s.from - times[0])} s to ${
        r2(s.to - times[0])} s; a page needs ${min}`);
  }
  return { ok: faults.length === 0, faults, slowestNewFps, peakFps: peak };
}

/** The publish context whose file check carries the post's class; a
 * film posted without one is refused by the checker. */
export function classed(ctx, rateClass) {
  const check = ctx.o.check;
  if (!check) return ctx;
  return { ...ctx, o: { ...ctx.o,
    check: (i) => check({ ...i, rateClass }) } };
}
