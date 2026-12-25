#!/usr/bin/env node
// The knowledge pool for any seat (LEDGER 4tt-4tz). A map, not a pile:
//   node tools/pool.mjs map                 the services
//   node tools/pool.mjs map <service>       its six segments
//   node tools/pool.mjs open <service>/<segment>   files, summaries
//   node tools/pool.mjs read <file>         one file, whole
//   node tools/pool.mjs search <words> [--service s] [--limit n]
//   node tools/pool.mjs audit [--limit n]   candidates for the lead
//   node tools/pool.mjs audit --full        the 12 checks (8 door size in
//     real tokens, 11 card fidelity, 12 superseded rules)
//   node tools/pool.mjs ingest <file> --service <id|common> --segment <s>
//     [--dry-run]                           new knowledge, cleanly (4uv)
//   node tools/pool.mjs ingest-changed [--dry-run]  all changed files
//   node tools/pool.mjs ingest-generated    record what the generators
//     [--dry-run]                           wrote (npm run gen calls it)
//   node tools/pool.mjs ingest-redacted <commit> [--dry-run]
//                                       redacted files, one batch; names
//                                       in lab/private/redacted-names.txt
//   node tools/pool.mjs report [--out file]  every service, one page
//   node tools/pool.mjs report <service>|--all   docs/pool-report/ (4vo)
//   node tools/pool.mjs fidelity [--write-known]  clauses a card drops
//   node tools/pool.mjs baseline            write the baseline once
//   node tools/pool.mjs ingest-check        files changed outside ingest
import 'tsx';
import { search, read, open, mapAt } from "./lib/knowledge-pool.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const flag = (n) => {
  const i = rest.indexOf(`--${n}`);
  return i < 0 ? undefined : rest.splice(i, 2)[1];
};
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

function show(rows) {
  for (const r of rows) {
    if (r.segments !== undefined) {
      console.log(`${r.id}${r.held ? " (held)" : ""}: ${r.holds}`);
    } else if (r.holds) {
      console.log(`${r.id} - ${r.files} files, ${kb(r.bytes)}`);
      console.log(`  holds: ${r.holds}\n  open: ${r.when}`);
    } else {
      console.log(`${r.path} (${kb(r.size)})`);
      console.log(`  ${r.title} - ${r.summary}`);
    }
  }
}

async function run() {
  if (cmd === "map") show(mapAt(rest[0] ?? ""));
  else if (cmd === "open" && rest[0]) {
    const [s, g] = rest[0].includes("/") ? rest[0].split("/") : rest;
    show(open(s, g).files);
  } else if (cmd === "read" && rest[0]) {
    process.stdout.write(read(rest[0]));
  } else if (cmd === "search") {
    const service = flag("service"), limit = Number(flag("limit") ?? 20);
    for (const h of search(rest, { service, limit })) {
      console.log(`${h.path}  [${h.services.join(",")}] ${h.segment}`);
      console.log(`  ${h.title} - ${h.summary}`);
    }
  } else if (["ingest", "baseline", "ingest-check",
    "ingest-generated", "ingest-changed", "ingest-redacted"].includes(cmd)) {
    await (await import("./lib/pool-ingest-cli.mjs")).run(cmd, rest);
  } else if (cmd === "fidelity") {
    (await import("./lib/card-fidelity-cli.mjs")).run(rest);
  } else if (cmd === "audit" && rest.includes("--full")) {
    const m = await import("./lib/pool-audit-full.mjs");
    const results = m.runFull();
    m.writeItems(process.cwd(), results);
    for (const l of m.linesOf(results)) console.log(l);
    console.log(`items: ${m.OUT_DIR}/check-N.txt`);
    process.exitCode = results.some((r) => r.count && !r.info) ? 1 : 0;
  } else if (cmd === "report" && rest[0] && rest[0] !== "--out") {
    const m = await import("./lib/pool-page.mjs");
    for (const f of m.writePages(rest[0] === "--all" ? undefined
      : [rest[0]])) console.log(`wrote ${f}`);
  } else if (cmd === "report") {
    const m = await import("./lib/pool-report.mjs");
    const page = m.renderReport(m.allReports());
    const out = flag("out");
    if (out) (await import("node:fs")).writeFileSync(out, page);
    else process.stdout.write(page);
  } else if (cmd === "audit") {
    const { audit, format } = await import("./lib/pool-audit.mjs");
    console.log(format(audit({ limit: Number(flag("limit") ?? 40) })));
  } else {
    console.error("usage: pool.mjs map [path] | open <service>/<segment>"
      + " | read <file> | search <words> | audit | report");
    process.exit(2);
  }
}
run().catch((e) => { console.error(e.message); process.exit(1); });
