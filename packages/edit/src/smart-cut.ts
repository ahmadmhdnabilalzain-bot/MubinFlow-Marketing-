// A frame-exact cut of an H.264 file that re-encodes only the frames
// from the cut-in to the next keyframe and from the last keyframe to
// the cut-out, and copies the rest. The ends are encoded to match the
// source. The result is checked against an accurate re-encoded cut;
// anything that cannot be matched is refused, never quietly redone.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ff, ffmpeg, ratio, rgbFrames } from "./ff";

export type SmartCutResult = {
  output: string;
  /** What the sound is: re-encoded over the whole span, or none. */
  sound: { codec: "aac"; rate: number; channels: number;
    startOffsetSeconds: number; endOffsetSeconds: number } | null;
  frames: number; copiedFrames: number;
  reencodedFrames: number; copyFromFrame: number; copyToFrame: number;
  checks: { frameCount: number; firstFrameDiff: number;
    lastFrameDiff: number; joinsDiff: number; tolerance: number };
};

type Video = { profile: string; width: number; height: number;
  pixFmt: string; fps: number };
type Key = { frame: number; pts: number };

const TOLERANCE = 8; // mean 0-255 difference per sample, at 64x36
const PROFILES: Record<string, string> = { "Constrained Baseline":
  "baseline", Baseline: "baseline", Main: "main", High: "high" };
const ADVICE = "use an accurate cut (cut.ts) instead";

const refuse = (why: string): never => {
  throw new Error(`smart cut refused: ${why}; ${ADVICE}`);
};

async function describe(file: string): Promise<Video> {
  const r = await ff("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=codec_name,profile,width,height,pix_fmt,"
    + "avg_frame_rate,r_frame_rate", "-of", "json", path.resolve(file)]);
  const s = (JSON.parse(r.out) as { streams: Record<string, string>[] })
    .streams[0];
  if (!s) return refuse(`${file} has no picture`);
  if (s.codec_name !== "h264") return refuse(`the picture is `
    + `${s.codec_name}, not H.264`);
  const fps = ratio(s.avg_frame_rate);
  if (Math.abs(fps - ratio(s.r_frame_rate)) > 1e-3) {
    return refuse("the frame rate is not constant");
  }
  const profile = PROFILES[s.profile ?? ""];
  if (!profile) return refuse(`the H.264 profile "${s.profile}" cannot be `
    + "matched by the encoder");
  return { profile, width: Number(s.width), height: Number(s.height),
    pixFmt: String(s.pix_fmt), fps };
}

async function keyframes(file: string, fps: number) {
  const r = await ff("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "packet=pts_time,flags", "-of", "csv=p=0",
    path.resolve(file)]);
  const pk = r.out.split("\n").map((l) => l.split(","))
    .filter((p) => Number.isFinite(Number(p[0])) && p[0] !== "")
    .map((p) => ({ pts: Number(p[0]), key: (p[1] ?? "").startsWith("K") }));
  const first = Math.min(...pk.map((p) => p.pts));
  const keys: Key[] = pk.filter((p) => p.key).map((p) => ({
    frame: Math.round((p.pts - first) * fps), pts: p.pts }))
    .sort((a, b) => a.frame - b.frame);
  return { keys, first, total: pk.length };
}

function encodeEnds(src: string, dst: string, v: Video, at: number,
  from: number, n: number, crf: number) {
  const ss = Math.max(0, at + (from - 0.5) / v.fps);
  return ffmpeg(["-ss", String(ss), "-i", src, "-frames:v", String(n),
    "-an", "-c:v", "libx264", "-preset", "medium", "-crf", String(crf),
    "-profile:v", v.profile, "-pix_fmt", v.pixFmt, "-s",
    `${v.width}x${v.height}`, "-r", String(v.fps), ...(dst.endsWith(".ts")
      ? ["-f", "mpegts"] : []), dst]);
}

function copyMiddle(src: string, dst: string, v: Video, k1: Key, n: number) {
  return ffmpeg(["-ss", String(k1.pts + 0.25 / v.fps), "-i", src,
    "-frames:v", String(n), "-an", "-c:v", "copy", "-f", "mpegts", dst]);
}

const meanDiff = (a: Uint8Array, b: Uint8Array) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i]! - b[i]!);
  return s / a.length;
};

async function compare(out: string, ref: string, n: number, joins: number[]) {
  const dims = { w: 64, h: 36 };
  const [a, b] = await Promise.all([rgbFrames(out, dims),
    rgbFrames(ref, dims)]);
  if (a.data.length !== n || b.data.length !== n) {
    return refuse(`the result has ${a.data.length} frames, an accurate cut `
      + `has ${b.data.length}, ${n} were asked for`);
  }
  const at = (i: number) => meanDiff(a.data[i]!, b.data[i]!);
  return { first: at(0), last: at(n - 1),
    joins: Math.max(0, ...joins.filter((i) => i >= 0 && i < n).map(at)) };
}

/** Cuts `from` to `to` (seconds, rounded to frames, `to` not
 * included). */
export async function smartCut(input: string, output: string,
  from: number, to: number): Promise<SmartCutResult> {
  const v = await describe(input);
  const { keys, first, total } = await keyframes(input, v.fps);
  const inF = Math.round(from * v.fps);
  const outF = Math.min(total, Math.round(to * v.fps));
  if (inF < 0 || outF <= inF) return refuse(`${from} to ${to} s is not a `
    + "span inside the file");
  const k1 = keys.find((k) => k.frame >= inF);
  const k2 = [...keys].reverse().find((k) => k.frame <= outF);
  if (!k1 || !k2 || k2.frame <= k1.frame) return refuse("no whole group "
    + "of pictures lies between the cut points, so nothing can be copied");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "smart-cut-"));
  try {
    return await build(input, output, v, { first, inF, outF, k1, k2 }, dir);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

async function build(input: string, output: string, v: Video,
  p: { first: number; inF: number; outF: number; k1: Key; k2: Key },
  dir: string): Promise<SmartCutResult> {
  const { inF, outF, k1, k2 } = p;
  const head = k1.frame - inF, mid = k2.frame - k1.frame;
  const tail = outF - k2.frame;
  const parts: string[] = [];
  const add = async (name: string, run: (f: string) => Promise<unknown>) => {
    const f = path.join(dir, name);
    await run(f);
    parts.push(f);
  };
  if (head) await add("a.ts", (f) =>
    encodeEnds(input, f, v, p.first, inF, head, 14));
  await add("b.ts", (f) => copyMiddle(input, f, v, k1, mid));
  if (tail) await add("c.ts", (f) =>
    encodeEnds(input, f, v, p.first, k2.frame, tail, 14));
  fs.writeFileSync(path.join(dir, "list.txt"),
    parts.map((f) => `file '${f}'`).join("\n"));
  const silent = path.join(dir, "v.mp4");
  await ffmpeg(["-f", "concat", "-safe", "0", "-i", path.join(dir,
    "list.txt"), "-c", "copy", "-movflags", "+faststart", silent]);
  const sound = await addSound(input, silent, output, v,
    { at: p.first + inF / v.fps, frames: outF - inF });
  const ref = path.join(dir, "ref.mp4");
  await encodeEnds(input, ref, v, p.first, inF, outF - inF, 14);
  const n = outF - inF;
  const c = await compare(output, ref, n, [head - 1, head, head + mid - 1,
    head + mid]);
  const bad = Math.max(c.first, c.last, c.joins) > TOLERANCE;
  if (bad) return refuse(`the frames differ from an accurate cut by `
    + `${Math.max(c.first, c.last, c.joins).toFixed(1)} (limit `
    + `${TOLERANCE}); the ends could not be matched to the source`);
  return { output, sound, frames: n, copiedFrames: mid,
    reencodedFrames: head + tail,
    copyFromFrame: k1.frame, copyToFrame: k2.frame,
    checks: { frameCount: n, firstFrameDiff: c.first, lastFrameDiff: c.last,
      joinsDiff: c.joins, tolerance: TOLERANCE } };
}

type Span = { at: number; frames: number };

/** Re-encodes the sound of the whole span, sample-exact, at the
 * source's rate and layout, and joins it to the picture. Without
 * sound in the source the picture is the output. Throws if the sound
 * and picture do not start and end within one frame of each other. */
async function addSound(src: string, picture: string, output: string,
  v: Video, span: Span): Promise<SmartCutResult["sound"]> {
  const a = await audioOf(src);
  if (!a) { fs.copyFileSync(picture, output); return null; }
  const secs = span.frames / v.fps;
  const wav = `${picture}.m4a`;
  await ffmpeg(["-i", src, "-vn", "-af", `atrim=start=${span.at}:`
    + `end=${span.at + secs},asetpts=PTS-STARTPTS`, "-c:a", "aac", "-ar",
  String(a.rate), "-ac", String(a.channels), "-b:a", "192k", wav]);
  await ffmpeg(["-i", picture, "-i", wav, "-map", "0:v", "-map", "1:a",
    "-c", "copy", "-movflags", "+faststart", output]);
  const t = await timing(output);
  const startOff = t.audioStart - t.videoStart;
  const endOff = t.audioEnd - t.videoEnd;
  const limit = 1 / v.fps;
  if (Math.abs(startOff) > limit || Math.abs(endOff) > limit) {
    return refuse(`sound and picture are ${startOff.toFixed(3)} s apart at `
      + `the start and ${endOff.toFixed(3)} s at the end (limit `
      + `${limit.toFixed(3)} s)`);
  }
  return { codec: "aac", rate: a.rate, channels: a.channels,
    startOffsetSeconds: startOff, endOffsetSeconds: endOff };
}

async function audioOf(file: string) {
  const r = await ff("ffprobe", ["-v", "error", "-select_streams", "a:0",
    "-show_entries", "stream=sample_rate,channels", "-of", "json",
    path.resolve(file)]);
  const s = (JSON.parse(r.out) as { streams: Record<string, string>[] })
    .streams[0];
  return s ? { rate: Number(s.sample_rate), channels: Number(s.channels) }
    : null;
}

async function timing(file: string) {
  const r = await ff("ffprobe", ["-v", "error", "-show_entries",
    "stream=codec_type,start_time,duration", "-of", "json",
    path.resolve(file)]);
  const st = (JSON.parse(r.out) as { streams: Record<string, string>[] })
    .streams;
  const pick = (type: string) => {
    const s = st.find((x) => x.codec_type === type);
    const start = Number(s?.start_time ?? 0);
    return { start, end: start + Number(s?.duration ?? 0) };
  };
  const v = pick("video"), a = pick("audio");
  return { videoStart: v.start, videoEnd: v.end, audioStart: a.start,
    audioEnd: a.end };
}
