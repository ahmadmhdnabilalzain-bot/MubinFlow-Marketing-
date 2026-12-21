// Live proof: a 2 s sequence at 3840x2160 and 120 fps, drawn by the
// real look renderer in headless Chromium (software WebGL2), joined by
// ffmpeg, then probed with ffprobe -count_frames. Prints the render time.
//   pnpm --filter @payroll/marketing-scene-sequence exec tsx \
//     live/run-4k120.ts [outDir]
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { checkSpec, renderSequence } from "../src/index";
import type { SequenceSpec } from "../src/index";
import { probe, sha } from "./probe";
import { hasLook, openSource } from "./source";

const out = path.resolve(process.argv[2] ??
  "../../lab/cap-map/web-a/cap-scene-sequence");
mkdirSync(out, { recursive: true });
const spec: SequenceSpec = { width: 3840, fps: 120, format: "mp4",
  crf: 28, shots: [
    { look: "jade-flute-glass-001", seconds: 1.25,
      tracks: [{ param: "speed", from: 0.2, to: 0.9, ease: "outCubic" }] },
    { look: "ember-rays-011", seconds: 1.25,
      into: { kind: "fade", seconds: 0.5 },
      tracks: [{ param: "speed", from: 0.9, to: 0.3, ease: "inOut" }] }] };

const { source, close } = await openSource();
try {
  const opt = { hasLook };
  const c = checkSpec(spec, opt);
  if (!c.ok) throw new Error(`refused: ${c.reasons.join(" | ")}`);
  const file = path.join(out, "sequence-4k-120fps.mp4");
  const t0 = Date.now();
  const r = await renderSequence(spec, file, source, opt);
  const took = (Date.now() - t0) / 1000;
  const row = { planned: r.plan.totalFrames, plannedSeconds: r.plan.seconds,
    ...probe(file), bytes: statSync(file).size, sha256: sha(file),
    renderSeconds: Math.round(took * 10) / 10 };
  console.log("sequence-4k-120fps.mp4", JSON.stringify(row));
  writeFileSync(path.join(out, "run-4k120.json"),
    JSON.stringify(row, null, 2));
} finally { await close(); }
