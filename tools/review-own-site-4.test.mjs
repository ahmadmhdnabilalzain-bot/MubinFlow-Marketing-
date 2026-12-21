// Review of own-site-4 (LEDGER 4ya, 4yb, 4xr, 4xs, am-39): each test
// shows a bug found cold, and fails without its fix.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { aiOffences } from './lib/ai-word.mjs';
import { coverageFaults } from './lib/brief-coverage.mjs';
import { liveOnlyFaults } from './lib/live-only.mjs';
import { wholeOfferFaults } from './lib/concept-whole-offer.mjs';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { councilRunProblems } from './lib/make-concept.mjs';
import {
  renderConceptsWritten, writtenProblems,
} from './lib/concepts-written.mjs';

const ar = (s) => s.normalize('NFC');

test('4yb: the Arabic AI word in its other forms is refused', () => {
  const forms = ['\u0627\u0644\u0630\u0643\u0627\u0621 '
    + '\u0627\u0644\u0635\u0646\u0627\u0639\u064a',
  '\u0627\u0644\u0630\u0643\u0627\u0621\u064b\u00a0'
    + '\u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a',
  '\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0625'
    + '\u0635\u0637\u0646\u0627\u0639\u064a'];
  for (const f of forms) {
    assert.equal(aiOffences({ headline: `${f} \u0644\u0643` }).length, 1,
      f);
  }
});

test('4yb: A.I. and Artificial Intelligence are refused in a headline',
() => {
  assert.equal(aiOffences({ headline: 'A.I. for you' }).length, 1);
  assert.equal(aiOffences({ headline: 'Artificial Intelligence for '
    + 'you' }).length, 1);
});

test('4yb: an Arabic question mark ends a sentence, so the context of '
  + 'the next one cannot excuse the AI sentence', () => {
  const ai = '\u0627\u0644\u0630\u0643\u0627\u0621 '
    + '\u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a';
  const o = aiOffences({ shows: `${ai} \u0644\u0643\u061f `
    + 'It integrates with your tools.' });
  assert.equal(o.length, 1);
});

test('4yb: the written concepts refuse AI in the record\'s theIdea',
() => {
  const c = { id: 'c1', status: 'approved', sectorPattern: 'x',
    suite: {}, layout: ['a'] };
  assert.match(writtenProblems({ theIdea: 'AI runs your business',
    landingConcepts: [c] }).join(' '), /theIdea/);
  assert.throws(() => renderConceptsWritten({ body: { theIdea: 'AI is the '
    + 'point', landingConcepts: [c] } }), /theIdea/);
});

test('4ya: an Arabic coming-soon or roadmap line is refused', () => {
  const suite = { live: ['A', 'B'], next: [], coming: [] };
  const c = { id: 'c1', shows: '\u0645\u0646\u062a\u062c '
    + '\u062c\u062f\u064a\u062f \u0642\u0631\u064a\u0628\u0627\u064b' };
  assert.equal(liveOnlyFaults(c, suite).length, 1);
  assert.equal(liveOnlyFaults({ id: 'c2', shows: '\u062e\u0627\u0631'
    + '\u0637\u0629 \u0627\u0644\u0637\u0631\u064a\u0642 \u0644\u0644'
    + '\u0645\u0646\u062a\u062c\u0627\u062a' }, suite).length, 1);
});

test('4ya: on a live-only record "+N more" does not satisfy the first '
  + 'screen and the fault never suggests it', () => {
  const items = ['P - One', 'P - Two', 'P - Three'];
  const c = { id: 'c1', headline: 'One Two Three', heroTreatment: 'One '
    + '+2 more', shows: '', layout: ['hero'] };
  assert.deepEqual(coverageFaults(c, items), []);
  const f = coverageFaults(c, items, { liveOnly: true }).join(' ');
  assert.match(f, /first screen/);
  assert.doesNotMatch(f, /\+\d+ more/);
});

test('4xr: no fixed product count is a family claim; the live count '
  + 'is', () => {
  const two = { live: ['P - One', 'P - Two'], next: [], coming: [] };
  const c = { id: 'c1', headline: 'One for all', centralIdea: 'Eight '
    + 'sectors, one home', message: 'One' };
  const eight = { live: Array.from({ length: 8 }, (_, i) => `P - N${i}`),
    next: [], coming: [] };
  const faults = (s, n) => wholeOfferFaults({ ...c, headline: `${n} in `
    + 'eight sectors', centralIdea: '' }, s)
    .filter((f) => /name only one/.test(f));
  assert.equal(faults(eight, 'N0').length, 0);
  assert.equal(faults(two, 'One').length, 1, 'eight is not two');
});

test('4ya: a live hero-stock row that lists products is split like a '
  + 'next row', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-'));
  const f = path.join(dir, 'b.json');
  fs.writeFileSync(f, JSON.stringify({ body: { snapshot: {
    serviceLines: [] }, offerAndSalesProcess: { heroStock: [
    { product: 'P - Marketing, Legal', inStock: true }] } } }));
  const r = suiteRecordOf({ records: [{ artifact: 'client-brief',
    files: [f] }] });
  assert.deepEqual(r.live, ['P - Marketing', 'P - Legal']);
});

test('4xe: a run that says the owner judged it is refused on an order '
  + 'the owner does not judge', () => {
  const order = { records: [{ artifact: 'council-record' }] };
  const run = { status: 'accepted', picks: [1, 2, 3, 4, 5],
    ownerJudged: true };
  assert.match(councilRunProblems(order, run, 'f.json').join(' '),
    /ownerJudged|owner/);
  assert.deepEqual(councilRunProblems({ ...order, judgeBy: 'owner' }, run,
    'f.json'), []);
});
void ar;
