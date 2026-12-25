// The gaps running orders met (LEDGER 4zo):
//   node tools/guide-gaps.mjs list|audit [--ingest] [--dir d]
// `--ingest` (a checkout) also puts accepted guides into the pool.
import 'tsx';
import { gapDir, readGaps } from "./lib/action-gaps.mjs";
import { auditGaps, auditSeat, openGaps } from "./lib/guide-audit.mjs";

const [cmd = "list"] = process.argv.slice(2);
const at = process.argv.indexOf("--dir");
const dir = at > 0 ? process.argv[at + 1] : gapDir();
if (cmd === "audit") {
  console.log(await auditGaps({ dir, ingest: process.argv.includes(
    "--ingest"), ask: await auditSeat(process.env.MF_JOBS_ROOT) }));
} else {
  for (const r of readGaps(dir)) console.log(JSON.stringify(r));
  console.log(`open: ${openGaps(dir).join(" ") || "none"}`);
}
