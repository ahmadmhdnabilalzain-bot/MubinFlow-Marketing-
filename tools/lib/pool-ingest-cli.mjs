// The command line of the ingest (LEDGER 4uv): ingest, baseline,
// ingest-generated and ingest-check, called by tools/pool.mjs.
import { REPO } from "./knowledge-pool.mjs";
import { ingestFaults, writeBaseline, BASELINE } from
  "./pool-ingest-check.mjs";

const USAGE = "usage: pool.mjs ingest <file> --service <id|common> "
  + "--segment <rules|craft|taste|studies|review-bar|order-steps> "
  + "[--dry-run]";

function parse(args) {
  const o = { dry: args.includes("--dry-run") };
  const rest = args.filter((a) => a !== "--dry-run");
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === "--service") o.service = rest[++i];
    else if (rest[i] === "--segment") o.segment = rest[++i];
    else if (!o.file) o.file = rest[i];
  }
  return o;
}

async function runIngest(args) {
  const o = parse(args);
  if (!o.file || !o.service || !o.segment) throw new Error(USAGE);
  const { ingest } = await import("./pool-ingest.mjs");
  const r = await ingest({ ...o, root: REPO });
  const tag = r.dry ? "dry run: " : "";
  for (const l of r.lines) console.log(l);
  const c = r.record;
  console.log(`${tag}${r.ok ? "accepted" : "REFUSED and rolled back"}: `
    + `${c.file} -> ${c.service}/${c.segment}`);
  console.log(`audit before: ${JSON.stringify(c.before)}`);
  console.log(`audit after:  ${JSON.stringify(c.after)}`);
  if (r.ok && !r.dry) console.log("recorded in org/pool-ingests.json");
  process.exitCode = r.ok ? 0 : 1;
}

async function runGenerated(args) {
  const { ingestGenerated } = await import("./pool-ingest-generated.mjs");
  const dry = args.includes("--dry-run");
  const r = await ingestGenerated({ root: REPO, dry });
  for (const l of r.lines) console.log(l);
  for (const c of r.records) console.log(`${dry ? "dry run: " : ""}`
    + `${c.file} -> ${c.services.join(", ")}/${c.segment}`);
  if (!r.ok) console.error("REFUSED and rolled back: fix the generator");
  else if (r.records.length && !dry) console.log(`recorded ${
    r.records.length} generated file(s) in org/pool-ingests.json`);
  process.exitCode = r.ok ? 0 : 1;
}

async function runChanged(args) {
  const { ingestChanged } = await import("./pool-ingest-changed.mjs");
  const { toRecord } = await import("./regen-record.mjs");
  const started = Date.now();
  // files with no seat are named by regen-record, one by one
  const items = toRecord(REPO).filter((r) => r.service !== null
    || r.unserved);
  const r = await ingestChanged({ root: REPO, items,
    dry: args.includes("--dry-run") });
  for (const l of r.lines) console.log(l);
  const secs = Math.round((Date.now() - started) / 1000);
  if (!r.ok) console.error(`REFUSED: nothing is recorded (${secs} s)`);
  else console.log(`${r.dry ? "dry run: " : ""}${r.records.length
  } changed file(s) accepted in ${secs} s`);
  process.exitCode = r.ok ? 0 : 1;
}

async function runRedacted(args) {
  const { ingestRedacted } = await import("./pool-ingest-redacted.mjs");
  const dry = args.includes("--dry-run");
  const since = args.find((a) => a !== "--dry-run");
  const r = await ingestRedacted({ root: REPO, since, dry });
  for (const l of r.lines) console.log(l);
  if (!r.ok) console.error("REFUSED: nothing is recorded");
  else console.log(`${dry ? "dry run: " : ""}${r.records.length
  } redacted file(s) accepted`);
  process.exitCode = r.ok ? 0 : 1;
}

function runCheck() {
  const faults = ingestFaults(REPO);
  if (faults === null) return console.log("no baseline: nothing to check");
  if (faults.length) {
    console.error(faults.slice(0, 20).join("\n"));
    console.error(`${faults.length} pool file(s) changed outside an `
      + "ingest: node tools/pool.mjs ingest <file> --service ... ");
    process.exitCode = 1;
  } else console.log("pool ingests: every source is at the baseline "
    + "or ingested");
}

export async function run(cmd, args) {
  if (cmd === "ingest") return runIngest(args);
  if (cmd === "ingest-check") return runCheck();
  if (cmd === "ingest-generated") return runGenerated(args);
  if (cmd === "ingest-changed") return runChanged(args);
  if (cmd === "ingest-redacted") return runRedacted(args);
  const n = writeBaseline(REPO, { force: args.includes("--force") });
  console.log(`wrote ${BASELINE}: ${n} source files`);
}
