// Runs the recorded live exchanges through the done check (LEDGER 4kg).
import fs from 'node:fs';
import { doneProblems, decider } from '../../tools/lib/step-loop.mjs';

const r = JSON.parse(fs.readFileSync(new URL('./records.json',
  import.meta.url), 'utf8'));
for (const k of ['caseA', 'caseB']) {
  const rec = r[k];
  const p = doneProblems(rec);
  console.log(k, 'done:', p.length === 0, p, 'decider:',
    decider(rec.returns));
}
