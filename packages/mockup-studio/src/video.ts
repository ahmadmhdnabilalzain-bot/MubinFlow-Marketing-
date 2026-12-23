// A mockup clip for a client's order: a keyframe path (a preset or a
// timeline) rendered at 1080p, checked against a budget, and written
// only into that order's own folder. Nothing is delivered until the
// probe passes; a clip that fails leaves no file behind.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync,
  statSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { MarketingOrderId } from "@payroll/contract";
import { marketingFrameAspect, marketingNormalise } from "./controls";
import { marketingExportVideo, type Shoot } from "./export";
import { marketingMotion, type MarketingMotion,
  type MarketingTimeline } from "./keyframes";

/** What a clip may be: 1080 on the short edge, 1920 on the long. */
export const MARKETING_CLIP_BUDGET = {
  shortEdge: 1080, longEdge: 1920, minSeconds: 3, maxSeconds: 15,
  fps: [30, 60], maxBytes: 30 * 1024 * 1024,
} as const;

export type MarketingClipSpec = {
  /** A motion preset by name, or a timeline of your own. */
  path: MarketingMotion | MarketingTimeline;
  seconds: number;
  fps: 30 | 60;
  /** File name without the extension: lower-case letters and dashes. */
  name: string;
  /** Smaller than the budget's bytes, never larger. */
  maxBytes?: number;
};

export type MarketingClipOrder = {
  /** The folder all orders live under. */
  root: string;
  /** The order the clip is for (a MarketingOrderId slug). */
  orderId: string;
};

export type MarketingClipProbe = { width: number; height: number;
  fps: number; seconds: number; bytes: number; codec: string;
  audio: boolean };
export type MarketingClip = MarketingClipProbe & { file: string;
  frames: number };

const fail = (m: string): never => {
  throw new Error(`mockup-studio: ${m}`);
};

/** The pixels of a 1080p clip in `frame`, even numbers both. */
export function marketingClipSize(frame: string): { width: number;
  height: number } {
  if (!["9:16", "4:5", "1:1", "16:9"].includes(frame)) {
    fail("a clip needs a fixed frame: 9:16, 4:5, 1:1 or 16:9");
  }
  const a = marketingFrameAspect(frame as never);
  const s = MARKETING_CLIP_BUDGET.shortEdge;
  const long = Math.round(s * Math.max(a, 1 / a) / 2) * 2;
  return a >= 1 ? { width: long, height: s } : { width: s, height: long };
}

/** Where the clip goes: inside the order's folder, nowhere else. */
export function marketingClipPath(order: MarketingClipOrder,
  name: string): string {
  if (!MarketingOrderId.safeParse(order.orderId).success) {
    fail("a clip goes to an order: its id is a lower-case slug");
  }
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(name)) {
    fail("a clip name is lower-case letters, digits and dashes");
  }
  const dir = path.resolve(order.root, order.orderId, "mockups");
  const file = path.resolve(dir, `${name}.mp4`);
  if (path.relative(path.resolve(order.root, order.orderId), file)
    .startsWith("..")) fail("a clip stays inside its order's folder");
  return file;
}

const probeRun = (file: string) => new Promise<string>((ok, bad) => {
  const p = spawn("ffprobe", ["-v", "error", "-print_format", "json",
    "-show_streams", "-show_format", path.resolve(file)]);
  let out = "";
  p.stdout.on("data", (d) => { out += d; });
  p.on("error", bad);
  p.on("close", (c) => c === 0 ? ok(out)
    : bad(new Error(`ffprobe ${c}`)));
});

/** Reads a clip back with ffprobe: size, frame rate, length, bytes. */
export async function marketingClipProbe(file: string):
  Promise<MarketingClipProbe> {
  const j = JSON.parse(await probeRun(file)) as { streams: Record<string,
    string>[]; format: Record<string, string> };
  const v = j.streams.find((s) => s["codec_type"] === "video");
  if (!v) return fail("the clip has no picture");
  const [n, d] = String(v["avg_frame_rate"]).split("/").map(Number);
  return { width: Number(v["width"]), height: Number(v["height"]),
    fps: Math.round((n ?? 0) / (d || 1)), codec: String(v["codec_name"]),
    seconds: Number(j.format["duration"]),
    bytes: Number(j.format["size"]),
    audio: j.streams.some((s) => s["codec_type"] === "audio") };
}

/** Plain-words refusals of a probe that is outside the budget. */
export function marketingClipCheck(p: MarketingClipProbe, want: {
  width: number; height: number; fps: number; seconds: number;
  maxBytes: number }): string[] {
  const out: string[] = [];
  if (p.width !== want.width || p.height !== want.height) {
    out.push(`the clip is ${p.width}x${p.height}, not ${want.width}x${
      want.height}`);
  }
  if (p.fps !== want.fps) out.push(`the clip runs at ${p.fps} fps`);
  if (Math.abs(p.seconds - want.seconds) > 0.2) {
    out.push(`the clip is ${p.seconds.toFixed(1)} s, not ${want.seconds} s`);
  }
  if (p.bytes > want.maxBytes) {
    out.push(`the clip is ${Math.round(p.bytes / 1024)} KB, over the `
      + `${Math.round(want.maxBytes / 1024)} KB budget`);
  }
  if (p.codec !== "h264") out.push("the clip is not H.264");
  if (p.audio) out.push("the clip carries sound it should not");
  return out;
}

function checkSpec(s: MarketingClipSpec): number {
  const b = MARKETING_CLIP_BUDGET;
  if (!(s.seconds >= b.minSeconds && s.seconds <= b.maxSeconds)) {
    fail(`a clip runs ${b.minSeconds} to ${b.maxSeconds} seconds`);
  }
  if (!(b.fps as readonly number[]).includes(s.fps)) fail("30 or 60 fps");
  const cap = s.maxBytes ?? b.maxBytes;
  if (!(cap > 0 && cap <= b.maxBytes)) {
    fail(`the size budget is at most ${b.maxBytes} bytes`);
  }
  return cap;
}

/** Renders the clip for an order. The keyframe path decides the
 * motion; `shoot` paints each frame. The file is written to the
 * order's folder only after the probe agrees with the budget. */
export async function marketingClip(shoot: Shoot, raw: Record<string,
  unknown>, spec: MarketingClipSpec, order: MarketingClipOrder):
  Promise<MarketingClip> {
  const cap = checkSpec(spec);
  const s = marketingNormalise(raw);
  const size = marketingClipSize(String(s["frame"]));
  const file = marketingClipPath(order, spec.name);
  if (existsSync(file)) fail("this order already has a clip of that name");
  const line = typeof spec.path === "string"
    ? marketingMotion(spec.path, s, spec.seconds) : spec.path;
  const stage = mkdtempSync(path.join(tmpdir(), "mockup-clip-"));
  try {
    const staged = path.join(stage, "clip.mp4");
    const frames = await marketingExportVideo(shoot, s, line, { out: staged,
      dir: path.join(stage, "frames"), fps: spec.fps, seconds: spec.seconds,
      longEdge: Math.max(size.width, size.height) });
    const probe = await marketingClipProbe(staged);
    const bad = marketingClipCheck(probe, { ...size, fps: spec.fps,
      seconds: spec.seconds, maxBytes: cap });
    if (bad.length) fail(`clip refused: ${bad.join("; ")}`);
    mkdirSync(path.dirname(file), { recursive: true });
    copyFileSync(staged, file);
    return { ...probe, bytes: statSync(file).size, file, frames };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
