// Live proof for va-face-hold: portrait.png against both clips of the
// video-a map, through our real faceHold. No model is called over the
// network except the one-off model download; no spend.
import { writeFileSync } from "node:fs";
import { faceHold, fetchFaceModels }
  from "../../../../packages/video-tools/src";

const dir = new URL("..", import.meta.url).pathname;
const out = new URL(".", import.meta.url).pathname;
await fetchFaceModels();
const clips = ["shot1-speaks.mp4", "shot2-same-face.mp4"]
  .map((c) => dir + c);
const r = await faceHold(dir + "portrait.png", clips,
  { samples: 9 });
const short = JSON.parse(JSON.stringify(r).replaceAll(dir, ""));
writeFileSync(out + "result.json", JSON.stringify(short, null, 2) + "\n");
console.log(JSON.stringify(short, null, 2));

// Control: a different person as the reference must fail on the same
// clips (the astronaut photo is public domain; made by the caller).
const other = process.env["OTHER_FACE"];
if (other) {
  const c = await faceHold(other, clips, { samples: 9 });
  const row = c.shots.map((s) => ({ file: s.file.replace(dir, ""),
    median: s.median, verdict: s.verdict }));
  writeFileSync(out + "control.json", JSON.stringify(
    { verdict: c.verdict, shots: row }, null, 2) + "\n");
  console.log("control", JSON.stringify({ verdict: c.verdict, row }));
}
