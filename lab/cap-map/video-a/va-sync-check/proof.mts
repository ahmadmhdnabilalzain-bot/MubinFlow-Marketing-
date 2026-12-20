// Live proof for va-sync-check, no fal spend: the real syncCheck on
// both clips of this map, and on two controls made from the lab
// portrait (mouth drawn open on a pattern; sound aligned, then 400 ms
// late). Run from the repo root with VIDEO_TOOLS_PYTHON and
// VIDEO_TOOLS_FACE_MODEL set:
//   node --import tsx lab/cap-map/video-a/va-sync-check/proof.mts
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { syncCheck, pythonPath }
  from "../../../../packages/video-tools/src/index";

const here = "lab/cap-map/video-a";
const out = `${here}/va-sync-check`;
const talking = "packages/video-tools/py/tests/talking.py";
const make = (name: string, shift: number) => {
  const f = `${out}/${name}.mp4`;
  execFileSync(pythonPath(), [talking, f, "--shift-ms", String(shift)],
    { stdio: "ignore" });
  return f;
};
const cases: [string, string][] = [
  ["shot1-speaks", `${here}/shot1-speaks.mp4`],
  ["shot2-same-face", `${here}/shot2-same-face.mp4`],
  ["control-aligned", make("control-aligned", 0)],
  ["control-sound-400ms-late", make("control-late", 400)],
];
for (const [name, file] of cases) {
  const r = await syncCheck(file);
  fs.writeFileSync(`${out}/${name}.json`, JSON.stringify(r, null, 2));
  const { curve, ...row } = r;
  console.log(name, JSON.stringify(row));
}
