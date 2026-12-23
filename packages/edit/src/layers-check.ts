// The words of a timeline, held against the frames they sit on. Each
// layer is laid out in the studio over the film as it is without
// graphics (cut from a draft of the timeline at the layer's time), and
// the studio's own measuring pass refuses what it refuses anywhere:
// words cut by the frame, outside the safe area, too small, on a
// ground that is too weak, or colliding. A refusal names the layer.
import { END_709 } from "../../../tools/lib/rec709.mjs";
import fs from "node:fs";
import path from "node:path";
import { marketingStudioMeasure } from "@payroll/marketing-studio";
import { lay, layerComposition, type Safe } from "./compose";
import { draftEngine } from "./finishing";
import { ffmpeg } from "./ff";
import type { Refusal, Timeline } from "./timeline";


/** The refusals of the layers' words, or none. `base` is where the
 * timeline's sources are read from, `work` a folder of ours. */
export async function checkLayers(t: Timeline, base: string, work: string,
  safe?: Safe): Promise<Refusal[]> {
  if (t.layers.length === 0) return [];
  const dir = path.join(work, "words");
  fs.mkdirSync(dir, { recursive: true });
  const plain = { ...t, layers: [] };
  const r = await draftEngine.render(plain, { base, work:
    path.join(dir, "behind"), mode: "draft" });
  if (!r.ok || !r.file) return [{ where: "words", message: "the film "
    + "behind the words could not be made to check them against" }];
  const out: Refusal[] = [];
  for (const l of t.layers) {
    const ground = path.join(dir, `${l.id}-behind.mp4`);
    await ffmpeg(["-ss", String(l.at), "-t", String(l.seconds), "-i",
      r.file, "-vf", `scale=${t.canvas.width}:${t.canvas.height},fps=`
      + `${t.canvas.fps},${END_709}`, "-an", "-c:v", "libx264", "-crf", "12",
    "-pix_fmt", "yuv420p", ground]);
    const file = lay(path.join(dir, l.id));
    fs.writeFileSync(file, JSON.stringify(layerComposition(t, l, ground,
      safe)));
    for (const m of await marketingStudioMeasure(file)) {
      out.push({ where: l.id, message: m });
    }
  }
  return out;
}
