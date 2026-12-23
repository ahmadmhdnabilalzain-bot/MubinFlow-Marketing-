// Graphics from the studio with transparency. The studio renders to
// an opaque movie, so each layer is rendered twice, over black and
// over a mid-grey plate, and its alpha is recovered from the pair (a PNG
// sequence with straight alpha). The Blender engine lays these over
// the film.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { marketingStudioRender } from "@payroll/marketing-studio";
import { layerComposition, lay, type Safe } from "./compose";
import { ffmpeg } from "./ff";
import type { LayerFile } from "./blender-job";
import { findBlenderPython } from "./blender";
import type { Timeline } from "./timeline";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const run = promisify(execFile);
const MATTE = path.join(path.dirname(new URL(import.meta.url).pathname),
  "../engines/blender/matte.py");

async function plate(work: string, name: string, colour: string, t:
  Timeline, seconds: number) {
  const f = path.join(work, `plate-${name}.mp4`);
  await ffmpeg(["-f", "lavfi", "-i", `color=c=${colour}:s=${t.canvas.width}`
    + `x${t.canvas.height}:r=${t.canvas.fps}:d=${seconds + 1}`, "-c:v",
  "libx264", "-crf", "0", "-pix_fmt", "yuv444p", f]);
  return f;
}

/** Every layer of the timeline as a PNG sequence with alpha. */
export async function studioLayers(t: Timeline, work: string,
  workers = 2, o: { safe?: Safe; skipMeasure?: boolean } = {}):
  Promise<Record<string, LayerFile>> {
  const py = findBlenderPython();
  if (!py) throw new Error("Blender's Python (numpy) is needed for alpha");
  const out: Record<string, LayerFile> = {};
  for (const l of t.layers) {
    const dir = path.join(work, "layers", l.id);
    fs.mkdirSync(dir, { recursive: true });
    const movies: string[] = [];
    for (const [name, colour] of [["black", "black"], ["white", "0x666666"]]) {
      const pl = await plate(dir, name as string, colour as string, t,
        l.seconds);
      const file = lay(path.join(dir, `c-${name}`));
      fs.writeFileSync(file, JSON.stringify(layerComposition(t, l, pl,
        o.safe)));
      const mp4 = path.join(dir, `${name}.mp4`);
      await marketingStudioRender(file, mp4, { workers,
        ...(o.skipMeasure ? { skipMeasure: true } : {}) });
      movies.push(mp4);
    }
    const png = path.join(dir, "png");
    fs.mkdirSync(png, { recursive: true });
    await run(py, ["-I", MATTE, "--", movies[0] as string, movies[1] as
      string, png, String(t.canvas.width), String(t.canvas.height)],
    ffLimit(py, [], l.seconds));
    const n = Math.round(l.seconds * t.canvas.fps);
    out[l.id] = { kind: "sequence", files: fs.readdirSync(png).sort()
      .slice(0, n).map((f) => path.join(png, f)) };
  }
  return out;
}
