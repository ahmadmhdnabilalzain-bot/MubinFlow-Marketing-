// LEDGER 4si: "when i do any test, not a single mistake will happen".
// A rule whose map row says `ownerPath` is done only after a run made
// the way the owner tests it, filed in the record as `ownerPath`.
import fs from 'node:fs';
import path from 'node:path';
import { filedDay, loadRecords, realFs } from './done-gate.mjs';

export const MAP_DIR = new URL('../../org/ledger-map/', import.meta.url)
  .pathname;
/** Records from this day on; earlier ones were filed before the rule. */
export const SINCE = '2026-12-23';

export function ownerPathRules(dir = MAP_DIR) {
  const rows = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  return new Set(rows.filter((r) => r.ownerPath).map((r) => r.id));
}

export function ownerPathProblems(rec, rules, files = realFs()) {
  if (rec.status !== 'done' || !(rec.date >= SINCE)) return [];
  const asked = [rec.ledger ?? []].flat().filter((id) => rules.has(id));
  if (!asked.length) return [];
  const what = `owner-path run for ${asked.join(', ')}`;
  if (!rec.ownerPath) return [`no ${what} (field ownerPath)`];
  if (!files.existsSync(rec.ownerPath)) {
    return [`${what}: file missing: ${rec.ownerPath}`];
  }
  return filedDay(files.readFileSync(rec.ownerPath)) === rec.date ? []
    : [`${what} is not filed ${rec.date}: ${rec.ownerPath}`];
}

export function ownerPathGate(dir, rules = ownerPathRules()) {
  return loadRecords(dir).flatMap(({ file, rec }) =>
    ownerPathProblems(rec, rules).map((p) => `${file}: ${p}`));
}
