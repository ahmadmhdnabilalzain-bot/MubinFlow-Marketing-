// The crop path of a reframe (pure; no film is read here). From the
// subject's box on every frame it plans a crop of each ratio that
// keeps the whole subject inside a safe margin, follows it smoothly
// and refuses, in words, a ratio the subject cannot stay inside.

/** The ratios an order may ask for (width, height). */
export const RATIOS = { '9:16': [9, 16], '4:5': [4, 5], '1:1': [1, 1] };
/** Share of the crop kept clear around the subject on every side. */
export const MARGIN = 0.06;
/** Longest gap, in seconds, of lost frames that is filled in. */
export const MAX_GAP = 0.4;
/** Largest share of lost frames before the subject counts as lost. */
export const MAX_LOST = 0.15;
const even = (n) => Math.floor(n / 2) * 2;

/** The biggest crop of a ratio inside the frame (even sides). */
export function cropSize(W, H, ratio) {
  const [a, b] = RATIOS[ratio];
  const w = Math.min(W, (H * a) / b);
  const h = Math.min(H, (W * b) / a);
  return { w: even(Math.min(w, (h * a) / b)), h: even(h) };
}

/** Fills short gaps of lost boxes by a straight line between the
 * boxes either side; returns the filled list and the reasons it
 * cannot be (a long gap, too many lost, a box off the frame). */
export function fillGaps(boxes, fps, W, H) {
  const why = [];
  const out = boxes.map((b) => (b ? [...b] : null));
  const lost = out.filter((b) => !b).length;
  if (!out.length || out.every((b) => !b)) {
    return { boxes: out, why: ['the subject was never found'] };
  }
  if (lost / out.length > MAX_LOST) {
    why.push(`the subject was lost on ${lost} of ${out.length} frames `
      + `(more than ${Math.round(MAX_LOST * 100)}%)`);
  }
  let i = 0;
  while (i < out.length) {
    if (out[i]) { i += 1; continue; }
    let j = i;
    while (j < out.length && !out[j]) j += 1;
    const a = out[i - 1], b = out[j];
    if ((j - i) / fps > MAX_GAP) {
      why.push(`the subject was lost for ${((j - i) / fps).toFixed(1)} `
        + `seconds from ${(i / fps).toFixed(1)}s (the most that can be `
        + `bridged is ${MAX_GAP}s)`);
    }
    for (let k = i; k < j; k += 1) {
      const p = (k - i + 1) / (j - i + 1);
      const from = a ?? b, to = b ?? a;
      out[k] = from.map((v, n) => v + (to[n] - v) * p);
    }
    i = j;
  }
  const off = out.findIndex(([x, y, w, h]) => x + w < 0 || y + h < 0
    || x > W || y > H);
  if (off >= 0) {
    why.push(`the subject leaves the frame at ${(off / fps).toFixed(1)}s`);
  }
  return { boxes: out, why };
}

/** Moving average of `v` over `win` frames (edges held). */
export function smooth(v, win) {
  const r = Math.max(0, Math.floor(win / 2));
  return v.map((_, i) => {
    let s = 0, n = 0;
    for (let k = i - r; k <= i + r; k += 1) {
      s += v[Math.min(v.length - 1, Math.max(0, k))]; n += 1;
    }
    return s / n;
  });
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** One axis: the smoothed follow path, pushed back inside the span
 * that keeps the box (with margin) in the crop, smoothed once more
 * and pushed back again, so the last word is containment. */
function axis(starts, lo, hi, win, size) {
  const place = (v) => v.map((x, i) => clamp(x, lo[i], hi[i]));
  const first = place(smooth(starts, win));
  const second = place(smooth(first, Math.max(3, Math.floor(win / 2))));
  return second.map((x) => clamp(Math.round(x), 0, size));
}

/** The plan for one ratio, or the reasons it cannot be made:
 * { ok, crop: { w, h }, path: [{ x, y }], reasons, measures }. */
export function planRatio({ boxes, fps, W, H, ratio, window = 0.8 }) {
  const crop = cropSize(W, H, ratio);
  const mx = crop.w * MARGIN, my = crop.h * MARGIN;
  const tooWide = boxes.filter((b) => b[2] + 2 * mx > crop.w).length;
  const tooHigh = boxes.filter((b) => b[3] + 2 * my > crop.h).length;
  if (tooWide || tooHigh) {
    const wide = Math.max(...boxes.map((b) => b[2]));
    const high = Math.max(...boxes.map((b) => b[3]));
    return { ok: false, ratio, crop, reasons: [`the subject (up to `
      + `${Math.round(wide)} by ${Math.round(high)} pixels) does not stay `
      + `inside a ${ratio} crop of ${crop.w} by ${crop.h} pixels with a `
      + `${Math.round(MARGIN * 100)}% margin; leave ${ratio} out or `
      + 'shoot the subject smaller in the frame'] };
  }
  const span = (lo, size, crop_) => boxes.map((b) => [
    clamp(b[lo] + b[lo + 2] + (lo === 0 ? mx : my) - crop_, 0, size - crop_),
    clamp(b[lo] - (lo === 0 ? mx : my), 0, size - crop_)]);
  const sx = span(0, W, crop.w), sy = span(1, H, crop.h);
  const cx = boxes.map((b) => b[0] + b[2] / 2 - crop.w / 2);
  const cy = boxes.map((b) => b[1] + b[3] / 2 - crop.h / 2);
  const win = Math.max(3, Math.round(window * fps));
  const xs = axis(cx, sx.map((s) => s[0]), sx.map((s) => s[1]), win,
    W - crop.w);
  const ys = axis(cy, sy.map((s) => s[0]), sy.map((s) => s[1]), win,
    H - crop.h);
  const path = xs.map((x, i) => ({ x, y: ys[i] }));
  return { ok: true, ratio, crop, path, reasons: [],
    measures: measures(path, boxes, crop, fps) };
}

/** What the path does: the biggest step between frames, and the
 * least room left round the subject (pixels), over the whole film. */
export function measures(path, boxes, crop, fps) {
  let step = 0, room = Infinity;
  path.forEach((p, i) => {
    if (i) step = Math.max(step, Math.hypot(p.x - path[i - 1].x,
      p.y - path[i - 1].y));
    const b = boxes[i];
    room = Math.min(room, b[0] - p.x, b[1] - p.y, p.x + crop.w - b[0]
      - b[2], p.y + crop.h - b[1] - b[3]);
  });
  return { maxStepPx: Number(step.toFixed(1)), minRoomPx:
    Number(room.toFixed(1)), seconds: Number((path.length / fps)
      .toFixed(2)) };
}

/** All the ratios asked for: { ok, plans, refused, reasons }. It is
 * refused as a whole only when no ratio can hold the subject. */
export function planAll({ boxes, fps, W, H, ratios }) {
  const f = fillGaps(boxes, fps, W, H);
  if (f.why.length) return { ok: false, plans: [], refused: [],
    reasons: f.why };
  const all = ratios.map((ratio) => planRatio({ boxes: f.boxes, fps,
    W, H, ratio }));
  const plans = all.filter((p) => p.ok);
  const refused = all.filter((p) => !p.ok).map((p) => ({ ratio: p.ratio,
    reasons: p.reasons }));
  return plans.length ? { ok: true, plans, refused, reasons: [] }
    : { ok: false, plans: [], refused, reasons: [`the subject leaves every `
      + `safe crop (${ratios.join(', ')}): ${refused.map((r) =>
        r.reasons[0]).join(' / ')}`] };
}
