// Flicker index for a generated clip, from the per-frame mean luma that
// ffmpeg signalstats prints (YAVG). Reads the second difference of the
// series, which removes a slow, deliberate fade and keeps frame-to-frame
// jumps. Result is in per cent of mean luma. Limits are [judgment]; run
// the same measure on a clip you trust and compare before you fail a shot.
import fs from "node:fs";

export function parseYavg(text) {
  return [...text.matchAll(/lavfi\.signalstats\.YAVG=([\d.]+)/g)]
    .map((m) => Number(m[1]));
}

export function flickerIndex(series, limits = { warn: 1.5, fail: 4.0 }) {
  if (series.length < 8) throw new Error("need at least 8 frames");
  const mean = series.reduce((a, b) => a + b, 0) / series.length;
  if (mean < 1) return { mean, index: 0, verdict: "n/a: near black" };
  let sum = 0;
  for (let i = 2; i < series.length; i++) {
    const d2 = series[i] - 2 * series[i - 1] + series[i - 2];
    sum += d2 * d2;
  }
  const rms = Math.sqrt(sum / (series.length - 2));
  const index = (rms / mean) * 100;
  const verdict = index >= limits.fail ? "fail"
    : index >= limits.warn ? "warn" : "pass";
  return { mean: +mean.toFixed(2), index: +index.toFixed(3), verdict };
}

if (process.argv[1] && process.argv[1].endsWith("flicker-index.mjs")
  && process.argv[2]) {
  const r = flickerIndex(parseYavg(fs.readFileSync(process.argv[2], "utf8")));
  console.log(JSON.stringify(r));
  process.exitCode = r.verdict === "fail" ? 1 : 0;
}
