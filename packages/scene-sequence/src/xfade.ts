// The ffmpeg side: one filter graph that joins the shots, and the
// encoder arguments for each file type.
import { END_709 } from "../../../tools/lib/rec709.mjs";
import type { Format, Plan } from "./types";

const seconds = (frames: number, fps: number) => (frames / fps).toFixed(6);

// A cut is joined by concat, whose output carries a microsecond
// timebase; the fps filter after it puts the timebase back to 1/fps so
// that a later xfade (which needs matching timebases) accepts it.
export function buildGraph(plan: Plan): string {
  const { shots, fps } = plan;
  const parts = shots.map((_, i) =>
    `[${i}:v]format=yuv420p,setsar=1[s${i}]`);
  let acc = "s0";
  for (const s of shots.slice(1)) {
    const next = `j${s.index}`;
    parts.push(s.kind === "cut" ?
      `[${acc}][s${s.index}]concat=n=2:v=1:a=0,fps=${fps}[${next}]` :
      `[${acc}][s${s.index}]xfade=transition=${s.kind}:duration=` +
      `${seconds(s.joinFrames, fps)}:offset=${seconds(s.startFrame, fps)}` +
      `[${next}]`);
    acc = next;
  }
  parts.push(`[${acc}]fps=${fps},${END_709}[v]`);
  return parts.join(";");
}

export function encoderArgs(f: Format, width: number, crf?: number):
  string[] {
  if (f === "webm")
    return ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", String(crf ?? 30),
      "-row-mt", "1",
      "-deadline", "good", "-cpu-used", width > 1920 ? "5" : "4",
      "-pix_fmt", "yuv420p"];
  return ["-c:v", "libx264", "-crf", String(crf ?? 18), "-preset", "medium",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
}
