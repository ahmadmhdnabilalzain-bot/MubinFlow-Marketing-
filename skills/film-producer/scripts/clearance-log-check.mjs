// Checks a clearance log (JSON list of rows) against a campaign end.
// Usage: node clearance-log-check.mjs <log.json> <campaign-end YYYY-MM-DD>
// A pass means the log is complete, not that the clearances are good.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function checkLog(rows, campaignEnd) {
  const end = new Date(campaignEnd);
  if (Number.isNaN(end.getTime())) throw new Error("bad campaign end");
  const issues = [];
  for (const r of rows) {
    const id = r.id ?? "(no id)";
    const bad = (m) => issues.push(`${id}: ${m}`);
    if (!r.timecode) bad("no timecode");
    if (r.status === "open") bad("still open");
    if (r.status === "dropped" || r.status === "replaced") continue;
    if (!r.document) bad("no document");
    if (!/uae|united arab emirates/i.test(r.territory ?? "")) {
      bad("scope does not name the UAE");
    }
    if (r.expiry) {
      const exp = new Date(r.expiry);
      if (Number.isNaN(exp.getTime())) bad("bad expiry date");
      else if (exp < end) bad(`term ends ${r.expiry}, before campaign`);
    } else bad("no expiry or term");
  }
  return { ok: issues.length === 0, issues };
}

if (process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, end] = process.argv.slice(2);
  const o = checkLog(JSON.parse(readFileSync(file, "utf8")), end);
  for (const i of o.issues) console.log(i);
  console.log(o.ok ? "pass" : "fail");
  process.exit(o.ok ? 0 : 1);
}
