// Check 7 of the full pool audit: every owner rule of class rule that
// governs agent work reaches the text a seat receives, that is: its
// line carries the rule (not the title alone) in a file the door sends
// whole to some service, or a file that its ledger record names as
// evidence is sent whole, or is one of the door's fixed rule files.
import fs from "node:fs";
import path from "node:path";
import { ledgerList, ruleRecords, isLeadRule } from "./pool-audit-ledger.mjs";
import { expectedCuts, mappedCuts } from "./pool-ledger-cuts.mjs";

const DIGEST = "docs/ledger/rules-in-force.md";

/** Source paths sent whole to some service, and the door's own. */
function sentWhole(ctx) {
  const sent = new Set(ctx.entries.filter((e) => e.inline).map((e) =>
    e.source));
  const f = path.join(ctx.root, "org/model-door.json");
  if (fs.existsSync(f)) {
    const mine = new Set(ctx.map.services[ctx.services[0]]?.rules ?? []);
    for (const m of JSON.parse(fs.readFileSync(f, "utf8")).modules ?? []) {
      if (!mine.has(m.id)) continue;
      for (const x of m.files ?? []) sent.add(x);
    }
  }
  return sent;
}

const evidenceFiles = (rec) => (rec.evidence ?? []).map((e) =>
  String(e).split(":")[0]).filter((p) => !/\.test\.|\/tests\/|^lab\//
  .test(p));

/** The rules that reach no seat, as "id title: why". */
export function ruleItems(ctx) {
  const sent = sentWhole(ctx), recs = ruleRecords(ctx.root);
  const rows = new Map(ledgerList(ctx.root).map((r) => [r.id, r]));
  const wholeLedger = sent.has("LEDGER.md");
  const digest = sent.has(DIGEST);
  const out = [], notes = [];
  for (const [id, rec] of recs) {
    const row = rows.get(id.replace(/-c$/, ""));
    const text = `${row?.title ?? rec.title ?? ""} ${row?.rule ?? ""}`;
    if (isLeadRule(text)) {
      notes.push(`EXCLUDED ${id} ${text.trim().slice(0, 70)}: names the `
        + "lead, a worker, a branch, a merge, the ledger or the repository");
      continue;
    }
    notes.push(`COUNTED ${id}`);
    const viaLine = wholeLedger || (digest && row?.rule);
    const viaFile = evidenceFiles(rec).some((p) => sent.has(p));
    if (!viaLine && !viaFile) out.push(`${id} ${rec.title ?? row?.title ?? ""}`
      .trim() + ": " + (row ? "the digest line has no rule text and no "
      + "file it names is sent whole" : "no ledger line and no file it "
      + "names is sent whole"));
  }
  const ok = expectedCuts(ctx.root, ctx.services[0]);
  for (const id of mappedCuts(ctx.map, ctx.services[0])) {
    if (!ok.has(id)) out.push(`${id}: missing from the ${ctx.services[0]}`
      + " digest copy with no row in org/pool-rule-scope.json");
  }
  return Object.assign(out, { notes });
}
