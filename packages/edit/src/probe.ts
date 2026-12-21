// What a source is: size, rate, length, sound; and the loudness of
// its sound. Read with ffprobe and the EBU R128 filter.
import { ff, ratio } from "./ff";
import { resolve } from "node:path";

export type SourceInfo = {
  video: { width: number; height: number; fps: number; frames: number;
    codec: string } | null;
  audio: { rate: number; channels: number; codec: string } | null;
  seconds: number;
  loudness: { integrated: number; truePeak: number; range: number } | null;
};

type Stream = Record<string, string | number | undefined>;

/** The measures of a source file. */
export async function probeSource(file: string): Promise<SourceInfo> {
  const r = await ff("ffprobe", ["-v", "error", "-show_format",
    "-show_streams", "-of", "json", resolve(file)]);
  const j = JSON.parse(r.out) as { format?: { duration?: string };
    streams?: Stream[] };
  const v = j.streams?.find((s) => s.codec_type === "video");
  const a = j.streams?.find((s) => s.codec_type === "audio");
  const seconds = Number(j.format?.duration ?? v?.duration ?? 0);
  const fps = ratio(v?.avg_frame_rate) || ratio(v?.r_frame_rate);
  return {
    video: v ? { width: Number(v.width), height: Number(v.height), fps,
      frames: Number(v.nb_frames) || Math.round(seconds * fps),
      codec: String(v.codec_name) } : null,
    audio: a ? { rate: Number(a.sample_rate), channels: Number(a.channels),
      codec: String(a.codec_name) } : null,
    seconds,
    loudness: a ? await loudnessOf(file) : null };
}

const num = (t: string, re: RegExp) => Number(re.exec(t)?.[1]);

/** Integrated loudness (LUFS), true peak and range, or null. */
export async function loudnessOf(file: string) {
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const t = r.err.slice(r.err.lastIndexOf("Summary:"));
  const v = { integrated: num(t, /I:\s+(-?[\d.]+) LUFS/),
    range: num(t, /LRA:\s+(-?[\d.]+) LU/),
    truePeak: num(t, /Peak:\s+(-?[\d.]+) dBFS/) };
  return Object.values(v).every(Number.isFinite) ? v : null;
}
