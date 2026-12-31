// The website copy's Arabic through the existing Arabic gate (LEDGER
// 4qg, 4mn): the Arabic editor and a second reviewer, both Claude, with
// the writer seat repairing. Never Gemini. The corrected lines come back.
import { casedSeat } from './ruling-case.mjs';
import { jobHome } from './job-home.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { standingOf } from './site-gate-again.mjs';
import { onGateShelf } from './talk-shelf.mjs';

/** A held gate is kept whole, so the reason is read and not guessed. */
function keepHeld({ jobsRoot, jobNumber }, step, record) {
  const dir = path.join(jobHome(jobsRoot, jobNumber), 'arabic-held');
  fs.mkdirSync(dir, { recursive: true });
  const at = String(record.date).replace(/[^0-9T]/g, '');
  writeAtomic(path.join(dir, `${step}-${at}.json`),
    `${JSON.stringify(record, null, 2)}\n`);
}

export const standInPageGate = async (lines) =>
  ({ approved: true, lines, models: ['stand-in'] });

export function livePageGate({ root, jobNumber, jobsRoot, brand }) {
  return async (lines, step, { known = [] } = {}) => {
    if (!jobNumber) return { approved: false,
      heldBecause: 'no job number to meter the Arabic seats under' };
    const g = await import('../../packages/arabic-gate/src/index.ts');
    const runtime = JSON.parse(fs.readFileSync(
      `${root}/org/runtime.json`, 'utf8'));
    const rt = g.marketingRuntimeSeats(runtime);
    const seat = (name, role, model) => g.marketingClaudeSeat(name,
      { repo: root, role, job: jobNumber, jobsRoot, step }, model);
    const r = await onGateShelf(jobsRoot, jobNumber, (talks) =>
      g.marketingArabicApproved({ subject: step, lines,
      known, keptBrand: { name: brand } }, {
      editor: seat('arabic-editor', 'arabic-editor', rt.editor),
      second: seat('arabic-second', 'arabic-editor', rt.second),
      writer: seat('writer', 'copywriter', rt.editor),
      ruler: casedSeat(seat('ruler', 'creative-director',
        g.marketingRulerModel(runtime)), { job: jobNumber,
        root: jobsRoot ?? process.env.MF_JOBS_ROOT }),
      talks }));
    const kept = jobsRoot ?? process.env.MF_JOBS_ROOT;
    if (!r.approved && kept) keepHeld({ jobsRoot: kept, jobNumber }, step,
      r.record);
    return { approved: r.approved, lines: r.lines,
      heldBecause: r.record.heldBecause,
      ...(r.approved ? {} : { standing: standingOf(r.record) }) };
  };
}
