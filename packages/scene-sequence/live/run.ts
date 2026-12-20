// Live proof: a 3-shot 10 s clip at 1080p, the same clip as WebM, a
// 120 fps clip, and a 3840-wide still, all through the real look
// renderer; each file probed with ffprobe, refusals printed.
//   pnpm --filter @payroll/marketing-scene-sequence live [outDir]
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { checkSpec, renderSequence, renderStill } from "../src/index";
import type { SequenceSpec } from "../src/index";
import { hasLook, openSource } from "./source";

const out = path.resolve(process.argv[2] ??
  "../../lab/cap-map/web-a/cap-scene-sequence");
mkdirSync(out, { recursive: true });

const clip = (width: number, fps: number, format: "mp4" | "webm",
  seconds = 4, join = 1): SequenceSpec => ({ width, fps, format, shots: [
  { look: "jade-flute-glass-001", seconds,
    tracks: [{ param: "speed", from: 0.15, to: 0.9, ease: "outCubic" }] },
  { look: "ember-rays-011", seconds, into: { kind: "fade", seconds: join },
    tracks: [{ param: "speed", from: 0.9, to: 0.3, ease: "inOut" }] },
  { look: "lagoon-iridescent-flow-106", seconds,
    into: { kind: "wipeleft", seconds: join },
    tracks: [{ param: "speed", from: 0.3, to: 1, ease: "outBack" }] }] });

function probe(file: string) {
  const o = JSON.parse(execFileSync("ffprobe", ["-v", "error",
    "-count_frames", "-select_streams", "v:0", "-show_entries",
    "stream=codec_name,width,height,nb_read_frames,r_frame_rate:" +
    "format=duration", "-of", "json", file]).toString());
  const s = o.streams[0];
  return { codec: s.codec_name, size: `${s.width}x${s.height}`,
    fps: s.r_frame_rate, frames: Number(s.nb_read_frames),
    seconds: Number(Number(o.format.duration).toFixed(3)) };
}
const sha = (f: string) =>
  createHash("sha256").update(readFileSync(f)).digest("hex");

const { source, close } = await openSource();
const report: Record<string, unknown> = {};
const opt = { hasLook };
try {
  const jobs: [string, SequenceSpec][] = [
    ["sequence-1080p.mp4", { ...clip(1920, 24, "mp4"), crf: 26 }],
    ["sequence-720p.webm", clip(1280, 24, "webm")],
    ["sequence-120fps.mp4", clip(1280, 120, "mp4", 2, 0.5)]];
  for (const [name, spec] of jobs) {
    const t0 = Date.now(), file = path.join(out, name);
    const r = await renderSequence(spec, file, source, opt);
    report[name] = { planned: r.plan.totalFrames, plannedSeconds:
      r.plan.seconds, ...probe(file), bytes: statSync(file).size,
      sha256: sha(file), took: Math.round((Date.now() - t0) / 1000) };
    console.log(name, JSON.stringify(report[name]));
  }
  const still = path.join(out, "still-3840.jpg");
  const s = await renderStill({ shot: { look: "ember-rays-011",
    seconds: 4 }, at: 1.5, width: 3840, format: "jpeg" }, still, source,
  opt);
  report["still-3840.jpg"] = { ...s, ...probe(still), sha256: sha(still) };
  console.log("still", JSON.stringify(report["still-3840.jpg"]));
  const bad = [clip(4096, 24, "mp4"), clip(3840, 120, "mp4"),
    clip(1920, 90, "mp4")].map((x) => {
    const c = checkSpec(x, opt);
    return c.ok ? "ACCEPTED" : c.reasons;
  });
  report["refusals"] = bad;
  console.log("refusals", JSON.stringify(bad));
} finally { await close(); }
writeFileSync(path.join(out, "run.json"), JSON.stringify(report, null, 2));
