// Live proof (LEDGER 4yr): one one-line question per model through the
// app's metered Claude door. Run from the repository root. Not tiny: the
// door adds the seat's knowledge (about 139k tokens, written to the cache
// cold); the two calls were reported at USD 1.67 at list price. The usage
// rows are in spend/2026-12-21.jsonl under job INT-w-models-56.
//   MF_JOBS_ROOT=<empty dir> node lab/w-models-56/proof.mjs
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { jobDir, withUsage, writeCap } from "../../tools/lib/usage.mjs";

const root = process.env.MF_JOBS_ROOT;
const job = "INT-w-models-56";
const dir = jobDir(root, job) ?? path.join(root, "internal", job);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 0.2);
const out = [];
for (const model of ["claude-sonnet-5-6", "claude-opus-5-6"]) {
  const r = await withUsage({ job, step: "proof", role: "copywriter",
    service: "logo-and-identity", root },
    () => claudeAsk({ model, system: "You answer in one line.",
      task: "Name one of the seven emirates of the UAE." }));
  out.push({ asked: model, served: r.model, answer: r.text,
    costUsd: r.costUsd });
}
fs.writeFileSync("lab/w-models-56/answers.json",
  `${JSON.stringify(out, null, 1)}\n`);
console.log(out);
