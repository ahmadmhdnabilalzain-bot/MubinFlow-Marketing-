// The website copy's Arabic through the existing Arabic gate (LEDGER
// 4qg, 4mn): the Arabic editor and a second reviewer, both Claude, with
// the writer seat repairing. Never Gemini. The corrected lines come back.
import fs from 'node:fs';
import { standingOf } from './site-gate-again.mjs';

export const standInPageGate = async (lines) =>
  ({ approved: true, lines, models: ['stand-in'] });

export function livePageGate({ root, jobNumber, jobsRoot, brand }) {
  return async (lines, step, { known = [] } = {}) => {
    if (!jobNumber) return { approved: false,
      heldBecause: 'no job number to meter the Arabic seats under' };
    const g = await import('../../packages/arabic-gate/src/index.ts');
    const rt = g.marketingRuntimeSeats(JSON.parse(fs.readFileSync(
      `${root}/org/runtime.json`, 'utf8')));
    const seat = (name, role, model) => g.marketingClaudeSeat(name,
      { repo: root, role, job: jobNumber, jobsRoot, step }, model);
    const r = await g.marketingArabicApproved({ subject: step, lines,
      known, keptBrand: { name: brand } }, {
      editor: seat('arabic-editor', 'arabic-editor', rt.editor),
      second: seat('arabic-second', 'arabic-editor', rt.second),
      writer: seat('writer', 'copywriter', rt.editor) });
    return { approved: r.approved, lines: r.lines,
      heldBecause: r.record.heldBecause,
      ...(r.approved ? {} : { standing: standingOf(r.record) }) };
  };
}
