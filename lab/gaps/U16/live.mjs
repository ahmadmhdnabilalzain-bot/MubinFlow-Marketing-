// Live scenario U16: file the scored review decision through the
// contract with four references, then five. Run:
// node --import tsx lab/gaps/U16/live.mjs
import { readFileSync } from 'node:fs';
import { joinParts } from
  '../../../packages/contract/tests/marketing-fixture.ts';
import { MarketingReviewDecision } from
  '../../../packages/contract/src/marketing-art-review-decision.ts';
import { practicalTestProblems } from
  '../../../tools/lib/practical-tests.mjs';

const f = 'packages/contract/tests/fixtures/marketing/' +
  'review-decision-scored.json';
const doc = joinParts(JSON.parse(readFileSync(f, 'utf8')));
delete doc._from;
const refs = doc.body.releaseScorecard.references;
for (const n of [4, 5]) {
  const d = structuredClone(doc);
  d.body.releaseScorecard.references = refs.slice(0, n);
  const r = MarketingReviewDecision.safeParse(d);
  console.log(`${n} references:`, r.success ? 'ACCEPTED'
    : `REFUSED at ${r.error.issues[0].path.join('.')}: ` +
      r.error.issues[0].message);
}
console.log('practical tests gate on the real repo today:');
console.log(practicalTestProblems().join('\n'));
