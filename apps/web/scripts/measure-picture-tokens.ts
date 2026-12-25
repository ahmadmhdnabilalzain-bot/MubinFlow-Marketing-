// Measures what a picture costs a call, in tokens (LEDGER 4td): the
// same call code the judges use (`claudeAsk`, through the usage
// gateway and the door), with a neutral prompt and no verdict, sent
// 0, 1, 2 and 4 of the app's own screenshots. Prints the gateway's
// tokensIn for each. Output: docs/verification/w-s9-picture-tokens.txt
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { claudeAsk } from "../../../tools/lib/claude-ask.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { SONNET }
  from "../../../tools/lib/claude-pair.mjs";

const root = path.resolve(import.meta.dirname, "../../..");
const jobs = mkdtempSync(path.join(tmpdir(), "measure-"));
process.env["MF_JOBS_ROOT"] = jobs;
const dir = path.join(root, "lab/w-s-support/judge");
const names = ["support-phone-en.png", "support-phone-ar.png",
  "support-desktop-en.png", "support-desktop-ar.png"];
const files = names.map((n) => ({ name: n,
  bytes: readFileSync(path.join(dir, n)) }));
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };
const rows: { n: number; tokens: number; cost: number }[] = [];
for (const n of [0, 1, 2, 4]) {
  const r = await withUsage({ job: "INT-measure", step: `measure-${n}`,
    service: "website", role: "managing-director" },
  () => (claudeAsk as (o: unknown) =>
    Promise<{ costUsd: number; units: { tokensIn: number } }>)({
    model: SONNET, system: "Answer with one word.",
    task: "Reply with the single word OK. Do not describe anything.",
    files: files.slice(0, n) }));
  rows.push({ n, tokens: r.units.tokensIn, cost: r.costUsd });
  say(`${n} pictures: ${r.units.tokensIn} tokens in, USD `
    + r.costUsd.toFixed(4));
}
const base = rows[0]!.tokens;
for (const r of rows.slice(1)) {
  say(`${r.n} pictures: ${Math.round((r.tokens - base) / r.n)} tokens `
    + "for each picture");
}
writeFileSync(path.join(root, "docs/verification/w-s9-picture-tokens.txt"),
  log.join("\n") + "\n");
