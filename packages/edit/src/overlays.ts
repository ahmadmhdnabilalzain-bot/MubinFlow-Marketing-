// Finished overlays with transparency (the studio's title files) laid
// over a film at their own times. The film keeps its own frame rate: order
// the titles at that rate (24 cinematic, 30 to 60 otherwise).
import { END_709 } from "../../../tools/lib/rec709.mjs";
import { ff, ffmpeg } from "./ff";

export interface Overlay { file: string; at: number }

async function shapeOf(file: string) {
  const r = await ff("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height,r_frame_rate", "-of", "csv=p=0",
    file]);
  const [w, h, rate] = r.out.trim().split(",");
  return { size: `${w},${h}`, rate: rate ?? "" };
}

/** Lays each overlay over the film from its second `at`. An overlay of
 * another size or rate is refused: no frame is repeated to fit. */
export async function layOverlays(
  film: string, overlays: readonly Overlay[], out: string,
): Promise<void> {
  if (!overlays.length) throw new Error("no overlay to lay over the film");
  const base = await shapeOf(film);
  for (const o of overlays) {
    const over = await shapeOf(o.file);
    if (over.size !== base.size) {
      throw new Error(`${o.file} is ${over.size} and the film is `
        + `${base.size}: order the titles in the film's shape`);
    }
    if (over.rate !== base.rate) {
      throw new Error(`${o.file} has a frame rate of ${over.rate} and the `
        + `film ${base.rate}: order the titles at the film's rate`);
    }
  }
  let graph = "[0:v]null[v0]";
  overlays.forEach((o, i) => {
    graph += `;[${i + 1}:v]setpts=PTS-STARTPTS+${o.at}/TB[o${i}]`
      + `;[v${i}][o${i}]overlay=eof_action=pass:`
      + `enable='gte(t,${o.at})'[v${i + 1}]`;
  });
  graph += `;[v${overlays.length}]${END_709}[v]`;
  await ffmpeg(["-i", film, ...overlays.flatMap((o) => ["-i", o.file]),
    "-filter_complex", graph, "-map", "[v]",
    "-map", "0:a?", "-c:a", "copy", "-c:v", "libx264", "-crf", "17",
    "-pix_fmt", "yuv420p", out]);
}
