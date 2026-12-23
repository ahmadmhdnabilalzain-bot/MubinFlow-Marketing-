// Checks a culture map's claims the way a senior would: every claim
// carries a source id or [judgment]; no sweeping group claim; every
// date has a source; generation claims name a base.
import { readFileSync } from "node:fs";
import { pathToFileURL } from 'node:url';

const SWEEP = new RegExp(
  "\\b(all|every|no|most)\\s+" +
  "(emiratis|arabs|youth|gen z|muslims|expats|residents)\\b", "i");
const SOURCE = /\[(S\d{4}|judgment)\]/;
const MONTHS = "January|February|March|April|May|June|July|August" +
  "|September|October|November|December";
const DATE = new RegExp(`\\b(\\d{1,2} (${MONTHS})( \\d{4})?|20\\d\\d)\\b`);
const GEN = /\b(gen z|millennial|gen x|youth)\b/i;
const BASE = /\b(n ?= ?\d+|sample|surveyed|respondents|base)\b/i;

export function checkClaims(claims) {
  const issues = [];
  claims.forEach((c, i) => {
    const text = String(c.text ?? "");
    const at = `claim ${i + 1}`;
    if (!SOURCE.test(text) && !c.source) issues.push(`${at}: no source`);
    if (SWEEP.test(text)) issues.push(`${at}: sweeping group claim`);
    if (DATE.test(text) && !(c.source || /\[S\d{4}\]/.test(text))) {
      issues.push(`${at}: date without source`);
    }
    if (GEN.test(text) && !BASE.test(text) && !c.base) {
      issues.push(`${at}: generation claim without base`);
    }
  });
  return { ok: issues.length === 0, issues };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: check-culture-claims.mjs map.json");
    process.exit(2);
  }
  const r = checkClaims(JSON.parse(readFileSync(file, "utf8")));
  console.log(r.ok ? "culture claims ok" : r.issues.join("\n"));
  process.exit(r.ok ? 0 : 1);
}
