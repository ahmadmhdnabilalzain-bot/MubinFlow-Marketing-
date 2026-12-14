// Flash count from a per-frame luminance series (WCAG general flash).
// Usage: node flash-measure.mjs <fps> <file> [--yavg]
// <file>: numbers, one per frame. Relative luminance 0 to 1; with
// --yavg the numbers are 8-bit luma (16 to 235) and are converted
// by an approximate gamma 2.2. Whole-frame mean: a screen-area test
// is not done, so a pass here is not a clearance. [judgment]
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function fromYavg(v) {
  const n = Math.min(1, Math.max(0, (v - 16) / 219));
  return n ** 2.2;
}

export function turningPoints(series) {
  const run = [];
  series.forEach((v, i) => {
    if (!run.length || run[run.length - 1].v !== v) run.push({ i, v });
  });
  const pts = [];
  for (let k = 0; k < run.length; k++) {
    const end = k === 0 || k === run.length - 1;
    const up = k > 0 && run[k].v > run[k - 1].v;
    const nextUp = k < run.length - 1 && run[k + 1].v > run[k].v;
    if (end || up !== nextUp) pts.push(run[k]);
  }
  return pts;
}

export function transitions(series, minChange = 0.1, darkBelow = 0.8) {
  const pts = turningPoints(series);
  const tr = [];
  for (let k = 0; k + 1 < pts.length; k++) {
    const d = pts[k + 1].v - pts[k].v;
    const dark = Math.min(pts[k].v, pts[k + 1].v);
    if (Math.abs(d) >= minChange && dark < darkBelow) {
      tr.push({ at: pts[k + 1].i, sign: Math.sign(d) });
    }
  }
  return tr;
}

// A flash is two opposing transitions: n transitions in one second
// make floor(n / 2) flashes.
export function worstSecond(fps, series) {
  if (!(fps > 0)) throw new Error("fps must be positive");
  const t = transitions(series);
  let max = 0;
  let at = null;
  for (let i = 0; i < t.length; i++) {
    let n = 0;
    while (i + n < t.length && t[i + n].at - t[i].at < fps) n++;
    const f = Math.floor(n / 2);
    if (f > max) { max = f; at = t[i].at; }
  }
  return { max, startFrame: at, verdict: max > 3 ? "fail" : "pass" };
}

if (process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [fps, file, flag] = process.argv.slice(2);
  let s = readFileSync(file, "utf8").split(/[\s,]+/).filter(Boolean)
    .map(Number);
  if (flag === "--yavg") s = s.map(fromYavg);
  const o = worstSecond(Number(fps), s);
  console.log(`max ${o.max} flashes in one second`);
  console.log(`from frame ${o.startFrame}`);
  console.log(o.verdict);
}
