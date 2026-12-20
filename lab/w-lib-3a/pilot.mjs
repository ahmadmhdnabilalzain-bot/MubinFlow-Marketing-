// LIB-3a pilot (LEDGER 4tl): three models made from a Nano Banana 3
// picture and an image-to-3D model on fal, through the usage gateway,
// then cleaned in Blender. Cap USD 2.
//   NODE_USE_ENV_PROXY=1 MF_JOBS_ROOT=<dir> OUT=<dir> \
//   node lab/w-lib-3a/pilot.mjs pictures|meshes
import fs from "node:fs";
import path from "node:path";
import { makeMesh, makePicture, download } from
  "../../tools/lib/asset-3d/photo-model.mjs";
import { withUsage, writeCap } from "../../tools/lib/usage.mjs";

const root = process.env.MF_JOBS_ROOT;
const out = process.env.OUT;
const dir = path.join(root, "internal", "INT-lib-3a");
fs.mkdirSync(dir, { recursive: true });
fs.mkdirSync(out, { recursive: true });
writeCap(dir, 2);

export const PILOT = [
  ["perfume-bottle-gold", "a rectangular frosted-glass perfume bottle "
    + "with a polished gold cap"],
  ["headphones-over-ear", "a pair of over-ear wireless headphones in "
    + "matte black with brushed gold hinges, standing upright"],
  ["mirrorless-camera", "a compact mirrorless camera in black with a "
    + "short lens, upright on its base"]];

const ctx = (step) => ({ job: "INT-lib-3a", step, root,
  role: "generation-specialist" });
const stage = process.argv[2];
for (const [id, what] of PILOT) {
  const f = (n) => path.join(out, `${id}.${n}`);
  if (stage === "pictures") {
    const url = await withUsage(ctx(`picture-${id}`), () =>
      makePicture(what));
    fs.writeFileSync(f("png"), await download(url));
    fs.writeFileSync(f("url"), url);
    console.log("picture", id, url);
  } else {
    const url = await withUsage(ctx(`mesh-${id}`), () =>
      makeMesh(fs.readFileSync(f("url"), "utf8")));
    fs.writeFileSync(f("raw.glb"), await download(url));
    console.log("mesh", id, fs.statSync(f("raw.glb")).size);
  }
}
