// Reading a film's or a picture's size and length with ffprobe.
// Fields read from `ffprobe -show_entries` of the installed ffprobe
// (6.1), 2026-12-10.
import { nodeRun, type Run } from "./run";
import { no, type Result } from "./types";

export type Probed = { width: number; height: number; fps: number;
  durationSec: number };

function rate(text: string): number {
  const [a, b] = text.split("/").map(Number);
  return a && b ? a / b : Number(text) || 0;
}

export async function probe(file: string, run: Run = nodeRun):
  Promise<Result<Probed>> {
  const r = await run("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries",
    "stream=width,height,r_frame_rate,duration:format=duration",
    "-of", "json", file]);
  if (r.code === 127) return no("tool-missing", "ffprobe is not installed");
  if (r.code !== 0) return no("tool-failed", `ffprobe: ${r.err}`);
  try {
    const j = JSON.parse(r.out.toString("utf8"));
    const s = j.streams?.[0];
    const dur = Number(s?.duration ?? j.format?.duration ?? 0);
    const v = { width: Number(s?.width), height: Number(s?.height),
      fps: rate(String(s?.r_frame_rate ?? "0")), durationSec: dur };
    if (!(v.width > 0 && v.height > 0)) throw new Error("no size");
    return { ok: true, value: v };
  } catch {
    return no("bad-input", `${file} has no readable video stream`);
  }
}
