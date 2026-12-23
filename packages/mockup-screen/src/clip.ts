// A screen recording played on a posed, lit device and written as an
// MP4 into one order's own folder. The device, light, pose and camera
// move are mockup-studio's; this adds the playing screen. Nothing is
// delivered until the probe agrees with what was asked: a clip that
// fails leaves no file behind.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync,
  rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { marketingClipCheck, marketingClipPath, marketingClipProbe,
  marketingExportSize, marketingExportVideo, marketingMotion,
  marketingNormalise, marketingTimeline, type MarketingClip,
  type MarketingClipOrder, type MarketingFrame, type MarketingSettings,
  type MarketingTimeline } from "@payroll/marketing-mockup-studio";
import { screenDecode } from "./decode";
import { screenPlan, type ScreenClipSpec } from "./spec";
import { screenFrameIndex, type ScreenTiming } from "./timing";

/** Paints one picture of the device with `frame` (a JPEG of one
 * recording frame) on its screen. */
export type ScreenShoot = (settings: MarketingSettings, width: number,
  height: number, type: string, frame: Buffer) => Promise<Buffer>;

export type ScreenClip = MarketingClip & {
  /** Frames decoded from the recording. */
  sourceFrames: number;
  sourceWidth: number; sourceHeight: number;
};

/** The pixels the clip is made at: mockup-studio's own sum. */
export function screenClipSize(frame: MarketingFrame, longEdge: number):
  { width: number; height: number } {
  const sz = marketingExportSize(frame, 1);
  const k = longEdge / Math.max(sz.width, sz.height);
  return { width: Math.round(sz.width * k / 2) * 2,
    height: Math.round(sz.height * k / 2) * 2 };
}

function pathFor(spec: ScreenClipSpec,
  s: MarketingSettings): MarketingTimeline {
  const m = spec.motion;
  if (m === undefined) {
    return marketingTimeline({ seconds: spec.seconds, loop: false,
      keys: [{ t: 0, values: {} }, { t: spec.seconds, values: {} }] });
  }
  return typeof m === "string" ? marketingMotion(m, s, spec.seconds) : m;
}

/** Plays `recording` on the device and writes the clip for an order. */
export async function screenClip(shoot: ScreenShoot, recording: string,
  spec: ScreenClipSpec, order: MarketingClipOrder): Promise<ScreenClip> {
  const plan = screenPlan(spec);
  const file = marketingClipPath(order, spec.name);
  if (existsSync(file)) {
    throw new Error("mockup-screen: this order already has that clip");
  }
  const s = marketingNormalise(plan.settings);
  const line = pathFor(spec, s);
  const stage = mkdtempSync(path.join(tmpdir(), "mockup-screen-"));
  try {
    const src = await screenDecode(recording, path.join(stage, "src"),
      { fps: spec.fps, start: plan.trim.start,
        ...(plan.trim.seconds ? { seconds: plan.trim.seconds } : {}) });
    const timing: ScreenTiming = { frames: src.files.length, fps: spec.fps,
      speed: plan.speed, end: plan.end };
    let i = 0;
    const turn = async (settings: MarketingSettings, w: number, h: number,
      type: string) => {
      const at = screenFrameIndex(timing, i++ / spec.fps);
      return shoot(settings, w, h, type, readFileSync(src.files[at]!));
    };
    const staged = path.join(stage, "clip.mp4");
    const frames = await marketingExportVideo(turn, plan.settings, line, {
      out: staged, dir: path.join(stage, "frames"), fps: spec.fps,
      seconds: spec.seconds, longEdge: plan.longEdge });
    const probe = await marketingClipProbe(staged);
    const bad = marketingClipCheck(probe, { ...screenClipSize(
      s["frame"] as MarketingFrame, plan.longEdge), fps: spec.fps,
      seconds: spec.seconds, maxBytes: plan.maxBytes });
    if (bad.length) {
      throw new Error(`mockup-screen: clip refused: ${bad.join("; ")}`);
    }
    mkdirSync(path.dirname(file), { recursive: true });
    copyFileSync(staged, file);
    return { ...probe, bytes: statSync(file).size, file, frames,
      sourceFrames: src.files.length, sourceWidth: src.width,
      sourceHeight: src.height };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
