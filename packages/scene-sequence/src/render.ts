// Draw every shot's frames through a frame source, then let ffmpeg
// join them. Stills draw one frame at the asked size.
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync }
  from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { setAt } from "./ease";
import { checkSpec, locate, planSequence } from "./timeline";
import type { Check } from "./timeline";
import { checkAspect, checkShot, checkWidth, STILL_FORMATS, sizeOf }
  from "./limits";
import { buildGraph, encoderArgs } from "./xfade";
import type { FrameSource, Plan, SequenceSpec, StillSpec } from "./types";

const run = promisify(execFile);

export class SequenceRefused extends Error {
  constructor(public reasons: string[]) {
    super(`refused: ${reasons.join("; ")}`);
  }
}

export type RenderOptions = { hasLook?: (id: string) => boolean;
  onFrame?: (done: number, total: number) => void };

const pad = (i: number) => String(i).padStart(5, "0");

export async function renderSequence(spec: SequenceSpec, out: string,
  src: FrameSource, opt: RenderOptions = {}):
  Promise<{ frames: number; bytes: number; plan: Plan }> {
  const check: Check = checkSpec(spec, opt);
  if (!check.ok) throw new SequenceRefused(check.reasons);
  const { plan } = check;
  const dir = mkdtempSync(path.join(os.tmpdir(), "scene-seq-"));
  try {
    let done = 0, drawn = 0;
    for (const ps of plan.shots) {
      const shot = spec.shots[ps.index]!;
      mkdirSync(path.join(dir, String(ps.index)));
      for (let i = 0; i < ps.frames; i++) {
        const local = i / plan.fps;
        const t = (shot.lookStart ?? 0) + local;
        writeFileSync(path.join(dir, String(ps.index), `${pad(i)}.jpg`),
          await src(shot, setAt(shot, local), t, plan.width, plan.height,
            "image/jpeg"));
        drawn++; done++;
        opt.onFrame?.(done, plan.shots.reduce((a, s) => a + s.frames, 0));
      }
    }
    mkdirSync(path.dirname(out), { recursive: true });
    const inputs = plan.shots.flatMap((s) => ["-framerate",
      String(plan.fps), "-i", path.join(dir, String(s.index), "%05d.jpg")]);
    await run("ffmpeg", ["-y", "-loglevel", "error", ...inputs,
      "-filter_complex", buildGraph(plan), "-map", "[v]", "-frames:v",
      String(plan.totalFrames), "-an", ...encoderArgs(plan.format,
        plan.width, spec.crf), out], { maxBuffer: 1 << 26 });
    return { frames: plan.totalFrames, bytes: statSync(out).size, plan };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

export async function renderStill(spec: StillSpec, out: string,
  src: FrameSource, opt: RenderOptions = {}): Promise<{ width: number;
  height: number; look: string; bytes: number }> {
  const bad: string[] = [];
  checkWidth(spec.width, bad);
  checkAspect(spec.aspect, spec.width, bad);
  if (!STILL_FORMATS.includes(spec.format))
    bad.push(`still format "${spec.format}" is not offered; use png or jpeg`);
  if (!(spec.at >= 0 && Number.isFinite(spec.at)))
    bad.push(`time ${spec.at} s is not a moment of the clip`);
  if (!spec.sequence) checkShot(spec.shot, 0, bad, opt.hasLook);
  if (bad.length) throw new SequenceRefused(bad);
  const [width, height] = sizeOf(spec.width, spec.aspect);
  let shot = spec.shot, local = spec.at;
  if (spec.sequence) {
    // Only the timing is read here; a still may be larger than a film.
    const { aspect: _shape, ...timing } = spec.sequence;
    const seq = { ...timing, width: 320 };
    const c = checkSpec(seq, opt);
    if (!c.ok) throw new SequenceRefused(c.reasons);
    const at = locate(c.plan, spec.at);
    shot = seq.shots[at.index]!; local = at.localSeconds;
  }
  const mime = spec.format === "png" ? "image/png" : "image/jpeg";
  const bytes = await src(shot!, setAt(shot!, local),
    (shot!.lookStart ?? 0) + local, width, height, mime);
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, bytes);
  return { width, height, look: shot!.look, bytes: bytes.length };
}

export { planSequence };
