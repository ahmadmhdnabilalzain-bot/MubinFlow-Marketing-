// `arabic-gate run client:<group> --tier tools` and `arabic-gate gated`
// (LEDGER 4vq, 4vr): file the tools-tier record of a client group and write
// org/client-arabic/gated.json from the records that pass.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runTools } from "./arabic-tools-tier.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "../..");
const SRC = (p) => pathToFileURL(path.join(ROOT, p)).href;
const DIR = path.join(ROOT, "org/client-arabic");
export const GATED_FILE = path.join(DIR, "gated.json");
const recordOf = (g) => path.join(DIR, "records", `client_${g}.json`);
const toolsRecordOf = (g) => path.join(DIR, "records",
  `client_${g}.tools.json`);

/** The groups of the store whose records pass for the text now: both
 * tiers (LEDGER 4vr), the tools tier and the seat tier. */
export async function passingGroups() {
  const gate = await import(SRC("packages/arabic-gate/src/index.ts"));
  const st = await import(SRC(
    "packages/contract/src/marketing-client-arabic.ts"));
  const out = [];
  for (const g of st.marketingClientArabicGroups()) {
    const lines = st.marketingClientArabicLines(g);
    const ok = [recordOf(g), toolsRecordOf(g)].every((f) => fs.existsSync(f)
      && gate.marketingArabicRecordProblems(JSON.parse(fs.readFileSync(f,
        "utf8")), lines).length === 0);
    if (ok) out.push(g);
  }
  return out.sort();
}

/** Writes gated.json from the passing records (never by hand). */
export async function writeGated() {
  const gated = await passingGroups();
  fs.writeFileSync(GATED_FILE, `${JSON.stringify({ note: "Groups with a "
    + "passing gate record (4me)", written: "tools/arabic-gate.mjs gated",
  gated }, null, 2)}\n`);
  console.log(`gated.json: ${gated.length} group(s): ${gated.join(", ")}`);
  return 0;
}

/** Runs the tools on one client group and files its record when every
 * finding is gone or cleared. Exit 0 filed, 3 findings open. */
export async function runToolsTier(subject) {
  const g = /^client:([a-z-]+)$/.exec(subject)?.[1];
  if (!g) throw new Error("--tier tools needs client:<group>");
  const gate = await import(SRC("packages/arabic-gate/src/index.ts"));
  const st = await import(SRC(
    "packages/contract/src/marketing-client-arabic.ts"));
  const lines = st.marketingClientArabicLines(g);
  if (lines.length === 0) throw new Error(`no group ${g}`);
  const r = await runTools(lines);
  const record = { version: 1, tier: "tools", subject,
    textHash: gate.marketingArabicTextHash(lines), lines,
    date: new Date().toISOString().slice(0, 10), tools: r.tools,
    findings: r.findings };
  const open = r.findings.filter((f) => f.clearedBecause === undefined);
  const dead = r.tools.filter((t) => !t.ran).map((t) => `${t.tool} (${
    r.why[t.tool] ?? "did not run"})`);
  console.log(`${subject}: ${lines.length} lines; ${r.findings.length} `
    + `finding(s), ${open.length} open`);
  for (const f of open) {
    console.log(`  [${f.tool}] ${f.line}: ${f.excerpt}: ${f.message}`
      + `${f.fix ? ` (try: ${f.fix})` : ""}`);
  }
  if (dead.length > 0 || open.length > 0) {
    if (dead.length > 0) console.log(`  not run: ${dead.join("; ")}`);
    return 3;
  }
  fs.mkdirSync(path.dirname(toolsRecordOf(g)), { recursive: true });
  fs.writeFileSync(toolsRecordOf(g), gate.marketingArabicRecordJson(record));
  console.log(`  record org/client-arabic/records/client_${g}.tools.json`);
  return writeGated();
}
