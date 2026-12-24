// W-CONTRA: seven contradictions between pack texts and the owner's
// rules in force, each with a check that fails if it returns and a
// planted fault that proves the check can see it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, poolFiles, passMarkFaults, secondScorecardFaults, SIX_WEIGHTS,
  oneRoundFaults, silenceFaults, pictureRouteFaults, PIC_KEPT, REF_BANNER,
  vatFaults, oneFreeFaults, codeFiles,
} from './lib/contra-pool.mjs';
import { vatKept, VAT_KEPT } from './lib/contra-vat-kept.mjs';
import { copyAmbitionFaults } from './lib/ambition-gate.mjs';

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const POOL = poolFiles();
const SKILLS = POOL.filter(([f]) => f.startsWith('skills/'));
const found = (fn, files = POOL) => files.flatMap(([f, t]) =>
  fn(t, f).map((l) => `${f}: ${l.trim().slice(0, 90)}`));

test('4uc: one pass mark, 90, in the rubric and the contract', () => {
  assert.equal(JSON.parse(read('org/cd-rubric.json')).pass, 90);
  assert.match(read(
    'packages/contract/src/marketing-art-review-decision-release.ts'),
  /passMark: z\.literal\(90\)/);
});

test('4uc: no pack or standard names a pass mark of 80 or 85', () => {
  assert.deepEqual(found(passMarkFaults), []);
});

test('4uc: the pass-mark check sees planted second marks', () => {
  for (const l of ['Pass mark 80 of 100.', 'Pass mark: 85 (routine piece)',
    'the total is at least 85; no line', 'A page passes only at 80 or more',
    'The pass mark is 90 for the leading piece and 85 for the rest',
    'sign off fits 90 for the leading piece and 85 for the rest']) {
    assert.equal(passMarkFaults(l).length, 1, l);
  }
  for (const l of ['Pass mark 90 for every piece.',
    'at least 80% of AI Max terms relevant', 'passes at 16, 24, 32 and 80']) {
    assert.deepEqual(passMarkFaults(l), [], l);
  }
});

test('4uc: one scorecard: review-bar scores, quality-bar feeds it', () => {
  const qb = read('docs/standards/quality-bar.md');
  assert.deepEqual(secondScorecardFaults(qb), []);
  assert.match(qb, /review-bar\.md/);
  assert.match(qb, /carry no\s+weights and no total of their own/);
  const carriers = POOL.filter(([, t]) => SIX_WEIGHTS.test(t))
    .map(([f]) => f).filter((f) => !/judge-standards/.test(f));
  assert.deepEqual(carriers,
    ['skills/creative-director/checklists/review-bar.md']);
  assert.deepEqual(found(secondScorecardFaults), []);
});

test('4uc: the scorecard check sees a planted second scorecard', () => {
  for (const l of ['One hundred points. Pass mark 90 for every piece.',
    'objective and audience fit 10; concept and originality 10;',
    'Area points = weight x mean of its scored feeders / 10',
    'Pass mark 85 for a routine piece']) {
    assert.equal(secondScorecardFaults(l).length, 1, l);
  }
});

test('4qr: no pack sells one round or one minor revision', () => {
  assert.deepEqual(found(oneRoundFaults, SKILLS), []);
});

test('4qr: the round check sees the old one-round wording', () => {
  for (const l of ['One round is sold; a second is a new order.',
    'the price held one minor revision, and offer it',
    'Used and left, which together make the one round sold',
    'Client review, one round; lock.', 'take one round of notes',
    'locked after one round.']) {
    assert.equal(oneRoundFaults(l).length, 1, l);
  }
  assert.deepEqual(oneRoundFaults('two revision rounds (4qr)'), []);
});

test('4ry: silence approves a content piece, with the carve-outs', () => {
  const t = read('skills/client-onboarding/frameworks/scope-and-rounds.md');
  assert.match(t, /48 hours of silence/);
  assert.match(t, /regulated sector/);
  assert.match(t, /never given by silence/);
  assert.deepEqual(found(silenceFaults, SKILLS), []);
});

test('4ry: the silence check sees the old and the bare rule', () => {
  const old = 'silence beyond the stated window means nothing goes '
    + 'out, never "approved" [judgment].';
  assert.equal(silenceFaults(old).length, 1);
  assert.equal(silenceFaults('The client has 48 hours; silence '
    + 'approves the piece.').length, 1);
  assert.deepEqual(silenceFaults('silence approves the piece, but '
    + 'never for a regulated client.'), []);
});

test('4zm 4ud 4sg: no picture model off the allow-list is a route', () => {
  assert.deepEqual(found(pictureRouteFaults, SKILLS), []);
  for (const f of Object.keys(PIC_KEPT)) assert.ok(read(f).length > 0);
  assert.equal(fs.existsSync(path.join(ROOT, 'skills/higgsfield')), false);
});

test('4pc: a reference-only banner is read by the picture check', () => {
  const page = '# T\n\n> Reference only. Not a route: x.\n\nSoul 2.0\n';
  assert.match(page, REF_BANNER);
  assert.deepEqual(pictureRouteFaults(page, 'skills/x/y.md'), []);
});

test('4pc: the picture check sees a planted picture route', () => {
  for (const l of ['GPT Image 2.6, the default.', 'Soul 2.0 for a portrait',
    'Seedream 5.5 for a character sheet', 'Recraft V4.1 for a logo',
    'Ideogram 4.0 headline art', 'Nano Banana 2.1 for cartoons',
    'Higgsfield stills x29, 2 credits (GPT Image 2.6)']) {
    assert.equal(pictureRouteFaults(l, 'skills/x/y.md').length, 1, l);
  }
  const banner = `# T\n\n> Reference only. Not a route: x.\n\nSoul 2.0\n`;
  assert.deepEqual(pictureRouteFaults(banner, 'skills/x/y.md'), []);
  assert.deepEqual(pictureRouteFaults('Nano Banana 3 through fal'), []);
});

test('4ru: VAT fact lines are only in files kept with a reason', () => {
  const bad = SKILLS.filter(([f, t]) => /\.md$/.test(f)
    && vatFaults(t).length > 0 && !vatKept(f)).map(([f]) => f);
  assert.deepEqual(bad, []);
});

test('4ru: no kept file is stale, and the named files are clean', () => {
  const have = new Set(SKILLS.filter(([, t]) => vatFaults(t).length > 0)
    .map(([f]) => f));
  const stale = Object.values(VAT_KEPT).flatMap((g) => Object.keys(g))
    .filter((f) => !have.has(f));
  assert.deepEqual(stale, []);
  for (const f of ['business-kit-designer/playbooks/plan-the-book-print',
    'business-kit-designer/playbooks/plan-large-format-and-fleet',
    'business-kit-designer/examples/hadaf-book-plan',
    'business-kit-designer/examples/wahat-fleet-and-facade-sizing',
    'managing-director/playbooks/pricing-and-packaging',
    'film-producer/library/money-development/budget-lines',
    'costing-analyst/examples/package-daily']) {
    assert.deepEqual(vatFaults(read(`skills/${f}.md`)), [], f);
  }
});

test('4ru: the VAT check sees a planted VAT line on our price', () => {
  for (const l of ['Budget AED 58,000 with VAT.', 'Show VAT at 5% on its own'
    + ' line.', 'The top sheet shows the fee, then VAT 5%.',
  'add VAT amount and rate to the quote']) {
    assert.equal(vatFaults(l).length, 1, l);
  }
  assert.deepEqual(vatFaults('No VAT is charged.'), []);
});

test('4rb: the ambition rule is in the pool, and matches the check', () => {
  const doc = read('docs/standards/ambition-copy.md');
  assert.match(doc, /4rb/);
  assert.match(doc, /size changes scope,\s+never quality/i);
  const door = JSON.parse(read('org/model-door.json')).items
    ?? JSON.parse(read('org/model-door.json'));
  assert.match(JSON.stringify(door), /docs\/standards\/ambition-copy\.md/);
});

test('4rb: each refusal the check makes is stated in the rule', () => {
  const doc = read('docs/standards/ambition-copy.md');
  const refused = ['A simple site for a small bakery.',
    'Good enough for now.', 'Just a starter site.',
    'A scaled-down version.', 'موقع بسيط'];
  for (const l of refused) {
    assert.ok(copyAmbitionFaults(l).length > 0, l);
  }
  for (const w of ['small', 'good enough', 'just a', 'scaled-down',
    'starter', 'مجرد', 'موقع بسيط', 'lower the bar']) {
    assert.ok(doc.toLowerCase().includes(w.toLowerCase()), w);
  }
  assert.deepEqual(copyAmbitionFaults(
    'A site that makes the bakery the name a district reaches for.'), []);
});

const CLIENT_TEXT = ['org/client-arabic/groups/social.json',
  'org/client-arabic/en.json', 'org/workflow-gaps.json',
  'org/rival-gaps/social-content.json', 'apps/web/src/messages/en.json',
  'packages/signup/texts/terms.md'].map((f) => [f, read(f)]);

test('4qr: no pack, text or code line says one free revision', () => {
  const all = [...POOL, ...codeFiles(), ...CLIENT_TEXT];
  assert.deepEqual(found(oneFreeFaults, all), []);
});

test('4qr: the free-revision check sees the old rule, not a quote', () => {
  for (const l of ['The client has one free change per piece (4ry).',
    'Your free revision is used.', 'Send comments (one free revision)',
    'The price includes one minor revision.', 'only one revision is']) {
    assert.equal(oneFreeFaults(l).length, 1, l);
  }
  assert.deepEqual(oneFreeFaults('the owner: "a one free revision" and '
    + 'the rule beside it: two rounds (4qr)'), []);
  assert.deepEqual(oneFreeFaults('two revision rounds (4qr)'), []);
  // 5ba: one free round is the rule for a social piece, and only there
  assert.deepEqual(oneFreeFaults('one free round per social piece (5ba)'),
    []);
  assert.equal(oneFreeFaults('A website has one free round.').length, 1);
});

test('4qr: the code counts two rounds, and a third is refused', () => {
  const eng = read('packages/engine/src/marketing/revisions.ts');
  assert.match(eng, /REVISION_ROUNDS = 2/);
  const bill = read('packages/marketing/src/marketing/services/'
    + 'billing-order.ts');
  assert.match(bill, /MARKETING_REVISION_ROUNDS - o\.roundsUsed/);
  assert.doesNotMatch(bill, /1 - o\.roundsUsed/);
});

test('4uc: the release scorecard in code and shape is the six scores', () => {
  const src = read('packages/contract/src/'
    + 'marketing-art-review-decision-release.ts');
  assert.match(src, /MARKETING_SCORECARD_ASPECTS = MARKETING_CD_WEIGHTS/);
  assert.doesNotMatch(src, /objective-and-audience-fit/);
  const shape = read('skills/document-shapes/review-decision.json');
  assert.doesNotMatch(shape, /objective-and-audience-fit/);
  assert.match(shape, /"restraint"/);
});

test('4ru: the proposal carries no VAT object, in code or shape', () => {
  const src = read('packages/contract/src/marketing-art-proposal.ts');
  assert.doesNotMatch(src, /\bvat:/);
  assert.doesNotMatch(read('skills/document-shapes/proposal.json'),
    /"vat"/);
  assert.doesNotMatch(read(
    'packages/contract/tests/fixtures/marketing/proposal.json'), /"vat"/);
});

test('4qs, 4ru: no contract record or shape has a deposit or vat field', () => {
  const dir = path.join(ROOT, 'packages/contract/src');
  const KEPT = ['marketing-art-budget-allocation.ts',
    'marketing-art-cro-audit.ts']; // a client's own price basis and shop
  const bad = fs.readdirSync(dir).filter((f) => f.endsWith('.ts')
    && !KEPT.includes(f)).flatMap((f) => read(`packages/contract/src/${f}`)
    .split('\n').filter((l) => /^\s*(deposit|vat)\??\s*:/.test(l))
    .map((l) => `${f}: ${l.trim()}`));
  assert.deepEqual(bad, []);
  const shapes = fs.readdirSync(path.join(ROOT, 'skills/document-shapes'))
    .filter((f) => f.endsWith('.json') && f !== 'budget-allocation.json'
      && f !== 'cro-audit.json');
  for (const f of shapes) {
    assert.doesNotMatch(read(`skills/document-shapes/${f}`),
      /"(deposit|vat)":\s*\{/, f);
  }
});

test('4qs, 4ru: the planted field is seen', () => {
  const l = '  deposit: z.strictObject({ amount: Money }),';
  assert.ok(/^\s*(deposit|vat)\??\s*:/.test(l));
  assert.ok(/^\s*(deposit|vat)\??\s*:/.test('  vat: Vat,'));
});

test('4qr: nothing writes "minor-used"; the enum keeps it for old data', () => {
  const writers = codeFiles().filter(([f, t]) => /minor-used/.test(t)
    && !f.includes('marketing-product-request')).map(([f]) => f);
  assert.deepEqual(writers, []);
  assert.match(read('packages/contract/src/marketing-product-request.ts'),
    /"minor-used"/);
});
