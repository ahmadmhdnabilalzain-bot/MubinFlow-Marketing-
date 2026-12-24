// Finished overlays with transparency (the studio's title files) laid
// over a film at their own times. The film keeps its own frame rate: order
// the titles at that rate (24 cinematic, 30 to 60 otherwise).
import { END_709 } from "../../../tools/lib/rec709.mjs";
import { ff, ffmpeg } from "./ff";

export interface Overlay { file: string; at: number }

async function sizeOf(file: string): Promise<string> {
  const r = await ff("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height", "-of", "csv=p=0", file]);
  return r.out.trim();
}

/** Lays each overlay over the film from its second `at`. An overlay of
 * another size is refused: it was ordered for another shape. */
export async function layOverlays(
  film: string, overlays: readonly Overlay[], out: string,
): Promise<void> {
  if (!overlays.length) throw new Error("no overlay to lay over the film");
  const size = await sizeOf(film);
  for (const o of overlays) {
    const s = await sizeOf(o.file);
    if (s !== size) {
      throw new Error(`${o.file} is ${s} and the film is ${size}: order `
        + "the titles in the film's shape");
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
