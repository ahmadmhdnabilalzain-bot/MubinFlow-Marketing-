// Live proof for va-lastframe: grab the last frame of a real clip and
// plan a Happy Wan image-to-video from it. Nothing is sent, no spend.
// Run: node --import tsx lab/cap-map/video-a/va-lastframe/proof.mts
import { readFileSync, writeFileSync } from "node:fs";
import { makeUpload, planFalOp } from "../../../../packages/media-gen/src/index";
import { firstFrame, lastFrame } from "../../../../packages/video-tools/src/frames";

const here = "lab/cap-map/video-a/";
const clip = here + "shot1-speaks.mp4";
const last = await lastFrame(clip, here + "va-lastframe/last.png");
const first = await firstFrame(clip, here + "va-lastframe/first.png");
const bytes = readFileSync(last.path);
const up = makeUpload("start_image_url", "last frame of shot 1", bytes);
if ("ok" in up) throw new Error(up.message);
const plan: any = planFalOp("happy_wan", "image-to-video", {
  prompt: "The woman at the date stall lifts a date and smiles at "
    + "the visitor, the same stall, the same light.",
  duration: 5, start_image_url: "",
}, { check: { notes: [], sections: ["look"] }, uploads: [up] });
const out = {
  clip, first, last, png: bytes.subarray(0, 8).toString("hex"),
  bytes: bytes.length,
  plan: plan.ok === false ? plan : { endpoint: plan.endpoint,
    model: plan.model, fn: plan.fn, cost: plan.cost,
    body: { ...plan.body, start_image_url:
      `${String(plan.body.start_image_url).slice(0, 30)}... (${
        bytes.length} bytes)` }, uploads: plan.uploads },
};
writeFileSync(here + "va-lastframe/plan.out.json",
  JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify(out, null, 1));
