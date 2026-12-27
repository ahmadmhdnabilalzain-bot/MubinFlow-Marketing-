// am-17, am-18, am-19: the concept review reaches the maker whole and
// converges; code catches what code can see before the review. Scripted
// sessions through the real tool host; nothing paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { inOrder, read, session } from './lib/make-testkit.mjs';
import { docProblems } from './lib/make-concept.mjs';
import { signedFactsOf, signedProblems } from './lib/concept-signed.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import {
  good, keptOf, make, prepare, versioned,
} from './lib/concept-flow-kit.mjs';

// These tests stand in a maker that submits faults unchecked, to prove the
// host's own gates still judge it (am-40: a real one checks first).
process.env.MAKE_TEST_UNCHECKED = '1';

/** A maker that notes what it was given, then submits. */
const spy = (seen, input) => session(async (r) => {
  seen.push({ system: r.system, first: r.first });
  const out = (await r.dispatch('artifact_submit', input())).text;
  if (!/"ok":\s*true/.test(out)) throw new Error(`refused: ${out}`);
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});

/** The director's model, its reviews long and each its own. */
function longAsk(verdicts) {
  const base = scriptedAsk(verdicts);
  let k = 0;
  const ask = (a) => base.ask(a).then((x) => {
    // reviews are long; a yes or no stays the object it was asked as
    if (/^(Ten|\[DATA|\[THE CLIENT|Apply every|My website|The client|Confirm)/
      .test(a.task)) return x;
    k += 1;
    return { ...x, text: `${x.text}\n${'Point. '.repeat(300)}MARK-${k}` };
  });
  return { ask, seen: base.seen };
}
const reviews = (seen) => seen.filter((t) => !t.startsWith('Ten'));

async function converge(name, verdicts) {
  const w = await prepare(name);
  const seen = [];
  const one = versioned(good(w, await keptOf()));
  const ask = longAsk(verdicts);
  const r = await make(w, {}, inOrder(...verdicts.map(() => spy(seen,
    one))), ask.ask);
  return { w, seen, ask, r };
}

test('am-17: a 2,000-character review reaches the maker whole and each '
  + 'review is filed apart', async () => {
  const v = ['changes-asked', 'changes-asked', 'approved'];
  const { w, seen, r, ask } = await converge('rv-whole', v);
  assert.equal(r.code, 0, r.out);
  const text = /Review 1:\n(VERDICT[\s\S]*?MARK-1)/.exec(seen[1].system);
  assert.ok(text, 'the first review is in the maker\'s shared material');
  assert.ok(text[1].length > 2000, `whole: ${text[1].length}`);
  assert.match(seen[2].system, /MARK-1[\s\S]*Review 2:[\s\S]*MARK-2/);
  assert.match(seen[1].first, /review 1 asks for changes/);
  assert.doesNotMatch(seen[1].first, /MARK-1/, 'no cut copy in the task');
  const dir = path.join(w.dir, 'docs');
  const f = (n) => fs.readFileSync(path.join(dir,
    `website-concept-review-${n}.md`), 'utf8');
  assert.match(f(1), /MARK-1/);
  assert.match(f(2), /MARK-2/);
  assert.doesNotMatch(f(2), /MARK-1/);
  const rec = read(w.file).records.find((x) =>
    x.artifact === 'website-concept');
  assert.match(rec.reviewFile, /website-concept-review-3\.md$/);
  assert.equal(rec.reviewFiles.length, 3);
  assert.equal(reviews(ask.seen).length, 3);
});

test('am-18: the first review is told to list everything; a later one '
  + 'is given the earlier lists and the scoping words', async () => {
  const v = ['changes-asked', 'changes-asked', 'approved'];
  const { ask } = await converge('rv-scope', v);
  const [first, second, third] = reviews(ask.seen);
  assert.match(first, /COMPLETE list in this one pass/);
  assert.match(first, /its concept, its field and the rule/);
  assert.doesNotMatch(first, /Review 1:/);
  assert.match(second, /Review 1:\nVERDICT[\s\S]*MARK-1/);
  assert.match(second, /The maker's corrections: \[\{"id":"council-1"/);
  assert.match(second, /fixed or not fixed/);
  assert.match(second, /ONLY if the maker's revision introduced it/);
  assert.match(second, /signed fact \(the brief, the suite record or the/);
  assert.match(third, /Review 2:[\s\S]*MARK-2/);
});

test('am-18: two review revisions, then a refusal on the third ask',
  async () => {
    const v = ['changes-asked'];
    const w = await prepare('rv-three');
    const seen = [];
    const one = versioned(good(w, await keptOf()));
    const ask = longAsk(v);
    const r = await make(w, {}, inOrder(spy(seen, one), spy(seen, one),
      spy(seen, one)), ask.ask);
    assert.equal(r.code, 1);
    assert.match(r.out, /make-out-of-step: .*review revisions/);
    assert.equal(seen.length, 3, 'start and two revisions');
    assert.equal(reviews(ask.seen).length, 3);
    const file = fs.readFileSync(path.join(w.dir, 'runs',
      'website-concept-refusal.txt'), 'utf8');
    assert.match(file, /MARK-3\n$/);
  });

const FACTS = { actions: [{ product: 'Marketing', verb: 'Start' },
  { product: 'Insurance Brokers', verb: 'Book a demo' }],
languages: ['english', 'arabic'],
pages: ['Home', 'Insurance Brokers', 'About', 'Contact', 'Privacy',
  'Terms'] };
const SUITE = { live: ['MubinFlow for Insurance Brokers'],
  next: ['MubinFlow Marketing'], coming: ['Legal', 'F&B'] };
const concept = (change = {}) => ({ id: 'council-1', status: 'approved',
  layout: ['Header: wordmark, Insurance Brokers, About, Contact, '
    + 'language switch', 'Hero with the action'],
  heroTreatment: 'The hero action "Start" opens Contact with Marketing '
    + 'preselected. "Book a demo" sits beside Insurance Brokers.',
  pagePicture: { prompt: 'Marketing with "Start", Insurance Brokers with '
    + '"Book a demo".' }, suite: { how: 'Insurance Brokers shows a Live '
    + 'mark.' }, ...change });
const faults = (c, facts = FACTS) => signedProblems({ landingConcepts:
  [c] }, {}, SUITE, facts);

test('am-19: a good concept passes every signed gate', () => {
  assert.deepEqual(faults(concept()), []);
  const anchor = concept({ layout: ['Header: wordmark, Products anchor, '
    + 'language switch'] });
  assert.deepEqual(faults(anchor), [], 'an anchor on the page is fine');
  assert.deepEqual(faults(concept({ status: 'rejected', layout: [] })), []);
});

test('am-19: a bare action label naming no product is a fault', () => {
  const got = faults(concept({ heroTreatment: 'One action: "Start" in the '
    + 'hero.' }));
  assert.equal(got.length, 1);
  assert.match(got[0], /council-1: heroTreatment .*"Start".*no product/);
  const fix = faults(concept({ heroTreatment: 'One action: "Start" for '
    + 'Marketing in the hero.' }));
  assert.deepEqual(fix, []);
  assert.match(faults(concept({ layout: ['Header: language switch',
    'Hero with "Book a demo".'] }))[0], /layout .*"Book a demo"/);
  assert.match(faults(concept({ suite: { how: 'Press "Start".' } }))[0],
    /suite\.how/);
});

test('am-19: a product shown with another\'s action is a fault', () => {
  const got = faults(concept({ pagePicture: { prompt: 'The dock shows '
    + 'Insurance Brokers with "Start".' } }));
  assert.equal(got.length, 1);
  assert.match(got[0], /pagePicture\.prompt .*signed action is "Book a demo"/);
});

test('am-19: two languages need a language switch in the layout', () => {
  const none = concept({ layout: ['Header: wordmark, About, Contact'] });
  assert.match(faults(none).join(), /layout names no language switch/);
  assert.deepEqual(faults(none, { ...FACTS, languages: ['english'] }), []);
  assert.deepEqual(faults(none, { ...FACTS, languages: undefined }), []);
});

test('am-19: a header link outside the signed pages is a fault', () => {
  const got = faults(concept({ layout: ['Header: wordmark, Products, '
    + 'About, language switch'] }));
  assert.equal(got.length, 1);
  assert.match(got[0], /header links to "Products"/);
  assert.deepEqual(faults(concept(), { ...FACTS, pages: undefined }), []);
});

test('am-19: the facts are read from the order, never a constant', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'signed-'));
  const table = path.join(dir, 'brief.md');
  fs.writeFileSync(table, '| Product | Shown as | Card |\n| --- | --- | --- |'
    + '\n| Bakery | live | "Order now" |\n| Florist | live | "Visit" |\n');
  const sheet = path.join(dir, 'site.json');
  fs.writeFileSync(sheet, JSON.stringify({ body: { pages: [{ name: 'Home' },
    { name: 'Menu' }], languages: { languages: ['English',
      'Modern Standard Arabic'] } } }));
  const order = { intake: { kind: 'stand-in', file: table },
    records: [{ artifact: 'website-brief', files: [sheet] }] };
  const f = signedFactsOf(order);
  assert.deepEqual(f.actions, [{ product: 'Bakery', verb: 'Order now' },
    { product: 'Florist', verb: 'Visit' }]);
  assert.deepEqual(f.pages, ['Home', 'Menu']);
  assert.equal(f.languages.length, 2);
  assert.deepEqual(signedFactsOf({}), {});
  const body = { landingConcepts: [concept({ layout: ['Header: Home'],
    heroTreatment: 'Shows "Order now" with Florist.' })] };
  const bad = docProblems(body, order, { live: ['Bakery', 'Florist'] })
    .filter((p) => /council-1: (heroTreatment|layout)/.test(p));
  assert.equal(bad.length, 2, bad.join(' | '));
});
