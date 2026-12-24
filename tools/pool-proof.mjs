// Do the agents get the pool and use it? Read from the real records in
// jobs/, never from tests. No model and no paid call.
//   node --import tsx tools/pool-proof.mjs [--write] [--agent <id>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { measure } from "./lib/pool-proof.mjs";
import { jobCover, routeAgents } from "./lib/pool-proof-jobs.mjs";
import { page, fileList } from "./lib/pool-proof-page.mjs";
import { costOnRecord } from "./lib/pool-proof-cost.mjs";
import { notes } from "./lib/pool-proof-notes.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const m = measure(root);
const one = args.indexOf("--agent");
if (one >= 0) {
  const a = m.agents.find((x) => x.id === args[one + 1]);
  if (!a) throw new Error(`no agent "${args[one + 1]}"`);
  console.log(JSON.stringify({ ...a,
    services: [...a.services.keys()] }, null, 1));
} else {
  const cover = jobCover(routeAgents(root), m.agents.map((a) => a.id));
  const out = page(m, cover, costOnRecord(root), notes);
  if (args.includes("--write")) {
    const dir = path.join(root, "docs", "verification");
    fs.writeFileSync(path.join(dir, "w-pool-proof.md"), out);
    fs.writeFileSync(path.join(dir, "w-pool-proof-files.tsv"),
      fileList(m));
  } else console.log(out);
}
