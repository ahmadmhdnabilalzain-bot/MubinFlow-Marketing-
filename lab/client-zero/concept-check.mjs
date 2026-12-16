// The coded gates of the website-concept step (tools/lib/step-loop.mjs)
// run on one document. The only refusal allowed while the owner has
// not yet given his go is "no owner go on the five concepts".
// Usage: node lab/client-zero/concept-check.mjs <doc.json>
import fs from 'node:fs';
import { conceptLoopProblems, citeProblems, conceptReviewProblems }
  from '../../tools/lib/step-loop.mjs';
const doc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = [...conceptLoopProblems(doc.body), ...citeProblems(doc.body),
  ...conceptReviewProblems(doc.body, 'agency-only')];
for (const p of out) console.log('REFUSED', p);
const only = out.length === 1 && out[0].includes('no owner go');
console.log(out.length === 0 ? 'ALL GATES PASS'
  : only ? 'ONLY THE OWNER GO IS MISSING (awaiting owner go)'
    : 'GATES FAIL');
process.exitCode = out.length === 0 || only ? 0 : 1;
