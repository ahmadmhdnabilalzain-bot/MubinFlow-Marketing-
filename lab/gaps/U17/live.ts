// Live scenario, U17: the blind reader looks at two real pictures
// already in the repo (no media is made, nothing paid for media) and
// files a dated record per kind. Run from packages/reader-panel:
//   node --import tsx ../../lab/gaps/U17/live.ts
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { sdkSession } from "../../../packages/runner/src";
import { blindCheck } from "../../../packages/reader-panel/src/blind";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../../..");
const pics = ["owner-1.jpg", "owner-2.jpg"].map(
  (f) => resolve(ROOT, "docs/references/owner-heroes", f));
const model = process.env["U17_MODEL"] ?? "claude-sonnet-5-5";
const limits = { maxTurns: 6, maxSeconds: 120, maxCostMicros: 200_000 };
const r = await blindCheck({ session: sdkSession(), model, limits,
  pictures: pics }, {
  role: "Reader of pictures for a UAE marketing agency",
  question: "Open each picture with view_picture (1 and 2). Is each "
    + "free of visible faults: warped lettering, extra or fused "
    + "limbs, broken edges, a wrong shadow? Say `clear` only when "
    + "both are free of faults; name the picture in `why`.",
  material: "Two reference pictures, numbered 1 and 2." });
console.log(JSON.stringify(r, null, 1));
const date = r.at.slice(0, 10);
writeFileSync(resolve(ROOT, `lab/gaps/U17/blind/image-${date}.md`),
  [`kind: image`, `date: ${date}`, `result: ${r.verdict}`,
    `reader: blind (packages/reader-panel), model ${r.model}`,
    `material: ${pics.map((p) => p.slice(ROOT.length + 1)).join(", ")}`,
    `cost micros: ${r.costMicros}`, `why: ${r.why.replace(/\n/g, " ")}`,
    ``, `Kind of test: the blind reader (a model), not a panel of`,
    `native Gulf readers. It does not meet the 4ar bake-off.`, ``]
    .join("\n"));
