// The paid run of the blind pairwise judge (LEDGER 4rf): ten metered
// Sonnet calls through the usage gateway, filed with the fingerprint of
// the five. Used by `tools/concept-distinct.mjs --judge --paid`.
import fs from 'node:fs';
import { claudeAsk } from './claude-ask.mjs';
import { judgeSet } from './concept-distinct-judge.mjs';
import { conceptFingerprint } from './step-loop.mjs';
import { withUsage } from './usage.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:strategy'];

/** Rates every pair of `five`, writes the record to `out`; the record. */
export async function paidJudge(five, job, out) {
  const rec = await judgeSet(five, (q) => withUsage({ actions: ACTIONS,
    job,
    step: 'concept-distinct', role: 'marketing-strategist',
    service: 'website' },
  () => claudeAsk(q)));
  const filed = { ...rec, fingerprint: conceptFingerprint(five) };
  fs.writeFileSync(out, `${JSON.stringify(filed, null, 2)}\n`);
  return filed;
}
