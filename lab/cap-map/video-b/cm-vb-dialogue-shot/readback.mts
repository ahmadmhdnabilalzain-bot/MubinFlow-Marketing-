// Reads the made clip back against its script: no fal call, no spend.
// Run: NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt \
//   node --import tsx lab/cap-map/video-b/cm-vb-dialogue-shot/readback.mts
import fs from "node:fs";
import {
  checkDialogue,
} from "../../../../packages/media-gen/src/index";
import { whisper } from "../../../../packages/audio-check/src/index";

const dir = "lab/cap-map/video-b/cm-vb-dialogue-shot";
const LINE = "These dates have been in my family for generations.";
const log = JSON.parse(fs.readFileSync(`${dir}/live-proof.log.json`,
  "utf8"));
const seconds = log.spend[1].fit.seconds;
let rep: any;
for (const model of ["Xenova/whisper-small", "Xenova/whisper-tiny"]) {
  for (let n = 0; n < 4; n++) {
    const t = whisper({ model, cache: "/tmp/whisper-cache",
      allowDownload: true });
    rep = await checkDialogue({ file: `${dir}/dialogue.mp4`, script: LINE,
      lang: "en", seconds }, t);
    rep.model = model;
    if (!rep.reason.startsWith("no transcript")) break;
    await new Promise((r) => setTimeout(r, 20000 * (n + 1)));
  }
  if (!rep.reason.startsWith("no transcript")) break;
}
log.readBack = rep;
fs.writeFileSync(`${dir}/live-proof.log.json`, JSON.stringify(log, null, 1));
console.log(JSON.stringify(rep, null, 1));
