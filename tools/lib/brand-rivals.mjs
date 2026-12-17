// The logo and business-kit rivals judgement (LEDGER 4nk, 4nh): the
// nine rivals stay listed, every capability a rival holds has a
// holder of ours or an open gap with a reason and a unit, and the
// measured table is no more than 30 days old.
import fs from 'node:fs';

export const NINE = ['looka.com', 'brandmark.io', 'brandcrowd.com',
  'blinq.me', 'hihello.com', 'skyne.com', 'marrow.red', 'vowels.ae',
  'aimstyle.com'];
export const MEASURED_MAX_DAYS = 30;

export const flat = (v) => (Array.isArray(v) ? v.map(flat).join(' ') : v);
const day = 86400000;

export function checkBrand(m, rivals, measured, now, exists =
  (p) => fs.existsSync(p)) {
  const out = [];
  const ids = new Set(rivals.rivals.map((r) => r.id));
  for (const n of NINE) if (!ids.has(n)) out.push(`rival ${n} dropped`);
  for (const r of rivals.rivals) {
    if (!r.readOn || !r.delivers?.length) {
      out.push(`rival ${r.id} has no pages read or no deliverables`);
    }
  }
  const seen = new Set();
  for (const row of m.rows) {
    if (seen.has(row.id)) out.push(`row ${row.id} twice`);
    seen.add(row.id);
    for (const r of row.rivals) {
      if (!ids.has(r)) out.push(`row ${row.id}: unknown rival ${r}`);
    }
    const ours = [...row.packs, ...row.code];
    for (const p of ours) {
      if (!exists(p)) out.push(`row ${row.id}: holder ${p} is missing`);
    }
    const gap = row.gap;
    if (row.rivals.length && !ours.length && !gap) {
      out.push(`row ${row.id}: held by a rival, no holder of ours ` +
        'and no open gap');
    }
    if (gap && (!flat(gap.reason).trim() || !flat(gap.unit).trim())) {
      out.push(`row ${row.id}: a gap needs a reason and a unit`);
    }
  }
  for (const n of NINE) {
    if (!m.rows.some((r) => r.rivals.includes(n))) {
      out.push(`rival ${n} holds no row in the matrix`);
    }
  }
  const age = (now - Date.parse(measured.measuredOn)) / day;
  if (!(age <= MEASURED_MAX_DAYS)) out.push('measured table is older ' +
    `than ${MEASURED_MAX_DAYS} days or undated`);
  for (const n of NINE) {
    if (!measured.versus?.[n]) out.push(`no measured line for ${n}`);
  }
  return out;
}
