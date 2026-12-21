// Free proof of the order step's two doors (genFilmPorts.sync, .faces,
// .face: the functions the generated film calls after its shots), run
// on the footage already filed in lab/cap-map/video-a. No fal call, no
// spend. Run from the repo root with VIDEO_TOOLS_PYTHON,
// VIDEO_TOOLS_FACE_MODEL and VIDEO_TOOLS_FACE_MODELS set:
//   node --import tsx lab/cap-map/video-a/va-measure-order/proof.mts
import fs from "node:fs";
// @ts-expect-error plain .mjs door
import { genFilmPorts } from "../../../../tools/lib/social-genfilm-ports.mjs";

const here = "lab/cap-map/video-a";
const out = `${here}/va-measure-order`;
const ports = await genFilmPorts({ job: "proof", jobsRoot: out, dir: out,
  python: process.env["VIDEO_TOOLS_PYTHON"],
  faceModel: process.env["VIDEO_TOOLS_FACE_MODEL"] });
const portrait = `${here}/portrait.png`;
const clips = [`${here}/shot1-speaks.mp4`, `${here}/shot2-same-face.mp4`];
const trim = (r: Record<string, unknown>) => {
  const { curve, ...rest } = r as { curve?: unknown };
  void curve;
  return JSON.parse(JSON.stringify(rest).replaceAll(`${here}/`, ""));
};
const result = {
  faces: await ports.faces(portrait),
  sync: await Promise.all(clips.map(async (c: string) =>
    trim(await ports.sync(c)))),
  face: trim(await ports.face(fs.readFileSync(portrait), clips)),
};
fs.writeFileSync(`${out}/result.json`, JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
