// Proves the E1R3 copywriter fixes landed and the stale lines are gone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { decide } from '../skills/copywriter/scripts/test-decision.mjs';
import { byBasis } from '../skills/copywriter/scripts/typical-figure.mjs';
import { priceBase } from '../skills/copywriter/scripts/price-base.mjs';
import { scanPromises } from '../skills/copywriter/scripts/promise-check.mjs';
import { check } from '../skills/copywriter/scripts/radio-check.mjs';

const ROOT = path.resolve(import.meta.dirname, '../skills/copywriter');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const skill = read('SKILL.md');
const flat = (t) => t.replace(/\s+/g, ' ').toLowerCase();
const startHere = flat(skill.split('## Role in brief')[0]);
const router = flat(skill.split('## Router')[1]);

function has(file, phrase, why) {
  assert.ok(read(file).toLowerCase().includes(phrase.toLowerCase()),
    `${file} is missing "${phrase}" (${why})`);
}
function routerLine(keyword, target) {
  const i = router.indexOf(keyword.toLowerCase());
  assert.ok(i >= 0, `SKILL.md Router has no "${keyword}"`);
  assert.ok(router.includes(target.toLowerCase()),
    `SKILL.md Router does not link ${target}`);
}
function example(file, phrase) {
  assert.ok(fs.existsSync(path.join(ROOT, file)),
    `worked example ${file} does not exist`);
  has(file, phrase, 'worked example');
}

test('F1 the rule for the next read', () => {
  has('frameworks/testing-copy.md', 'The rule for the next read',
    'section after "When the test cannot decide"');
  const t = read('frameworks/testing-copy.md');
  assert.ok(t.indexOf('When the test cannot decide') <
    t.indexOf('The rule for the next read'), 'section is in the wrong place');
  assert.ok(startHere.includes('headline test') &&
    startHere.includes('not enough clicks'), 'Start here lacks F1 phrases');
  assert.ok(startHere.includes('frameworks/testing-copy.md'),
    'Start here must point at frameworks/testing-copy.md');
  assert.ok(router.includes('proposing, reading or deciding'),
    'Router "Testing" line lacks "proposing, reading or deciding"');
  example('examples/fragrance-test-rule.md', 'inside the noise');
});

test('F2 price with a condition', () => {
  has('playbooks/paid-ad-copy.md', '4a.', 'step 4a');
  has('playbooks/paid-ad-copy.md', 'Price with a condition',
    'decision point');
  routerLine('price with a condition', 'playbooks/paid-ad-copy.md');
  example('examples/car-hire-price-condition.md', 'Price with a condition');
});

test('F3 a typical figure: base, period, what is left out', () => {
  has('frameworks/specificity-proof-claims.md',
    'every order placed, not only those delivered', 'base step');
  assert.ok(startHere.includes('delivered only') &&
    startHere.includes('outside the works'), 'Start here lacks F3 phrases');
  example('examples/laundry-typical-figure.md',
    'every order placed, not only those delivered');
});

test('F4 discount base and VAT', () => {
  has('playbooks/paid-ad-copy.md', 'VAT applies to the selling price',
    'Offer ad decision point');
  has('checklists/claims-and-policy.md',
    'every price on the basis the customer pays', 'Prices and offers');
  routerLine('offers and VAT', 'playbooks/paid-ad-copy.md');
  example('examples/furniture-offer-vat.md',
    'VAT applies to the selling price');
});

test('F5 read what the line implies', () => {
  has('checklists/claims-and-policy.md', 'Read what the line implies',
    'new section');
  routerLine('defect hunt, two languages', 'checklists/claims-and-policy.md');
  example('examples/optician-implied-defects.md',
    'Read what the line implies');
});

test('F6 landing page does not repeat a false promise', () => {
  has('playbooks/landing-page-copy.md', '3a.', 'step 3a');
  has('playbooks/landing-page-copy.md',
    'do not repeat a promise the facts do not carry', 'step 3a');
  routerLine('ad promise check', 'playbooks/landing-page-copy.md');
  example('examples/gym-promise-check.md',
    'do not repeat a promise the facts do not carry');
});

test('F7 radio: route said twice, flight read for the period', () => {
  const r = read('playbooks/radio-copy.md');
  assert.ok(r.includes('6a.') && r.includes('11a.'), 'steps 6a, 11a');
  assert.ok(r.includes('said at least twice'), 'radio-copy lacks phrase');
  assert.ok(/radio, spot, :30, :15, flight/.test(startHere),
    'Start here lacks the radio line');
  assert.ok(startHere.indexOf('playbooks/radio-copy.md') <
    startHere.indexOf('playbooks/seasonal-copy.md'),
    'Start here must name radio before seasonal');
  example('examples/car-wash-radio.md', 'said at least twice');
});

test('lines corrected', () => {
  const lp = read('playbooks/landing-page-copy.md');
  assert.ok(lp.includes('unless the facts do not carry it'),
    'landing-page-copy step 3 lacks the exception');
  const sp = read('frameworks/specificity-proof-claims.md');
  assert.ok(!sp.includes('say whether each is in or out'),
    'specificity-proof-claims still says "in or out" with no dates');
  assert.ok(/out only with its dates/.test(sp),
    'specificity-proof-claims must say out only with its dates shown');
});

function allMarkdown(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'evals' ? [] : allMarkdown(p);
    return p.endsWith('.md') ? [p] : [];
  });
}

test('stale phrases are gone from the whole pack', () => {
  const stale = [/escalate to the owner/i, /the operator decides/i,
    /silence is not approval/i, /revision (line|fee)/i,
    /add us as a partner/i, /share your login/i, /invite .{0,40} as admin/i,
    /trade licence .{0,30}(decline|turn .{0,10} away)/i];
  for (const f of allMarkdown(ROOT)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const re of stale) {
      assert.ok(!re.test(text), `${path.relative(ROOT, f)} matches ${re}`);
    }
  }
});

test('script test-decision: two fresh cases', () => {
  assert.equal(decide({ control: [40, 2000], variant: [90, 2000],
    minLift: 1 }).verdict, 'ship');
  assert.equal(decide({ control: [30, 3000], variant: [31, 3000],
    minLift: 0.8 }).verdict, 'keep-control');
});

test('script typical-figure: two fresh cases', () => {
  const r = (hours, delivered, disrupted) => ({ hours, delivered, disrupted });
  const b = byBasis([r(20, true, false), r(22, true, false),
    r(48, false, false), r(60, true, true)]);
  assert.equal(b.placed.n, 4);
  assert.equal(b.delivered.n, 3);
  assert.equal(b.placedOutsideDisruption.n, 3);
  assert.equal(byBasis([]).placed.n, 0);
});

test('script price-base: two fresh cases', () => {
  assert.equal(priceBase({ list: 2000, percentOff: 25, shelf: 1700 })
    .restate, true);
  assert.equal(priceBase({ list: 2000, listBasis: 'incVat',
    percentOff: 25 }).sale, 1500);
});

test('script promise-check: two fresh cases', () => {
  assert.equal(scanPromises('Never a fee').length, 1);
  assert.equal(scanPromises('دائماً معك').length, 1);
});

test('script radio-check: two fresh cases', () => {
  const ok = check({ script: 'A: Spin Wash. Search Spin Wash.',
    route: 'Spin Wash', length: 15 });
  assert.equal(ok.saidTwice, true);
  const arabic = check({ script: Array(60).fill('كلمة').join(' '),
    route: 'x', length: 30, lang: 'ar' });
  assert.equal(arabic.overMax, true);
});

// ---- LEDGER 4dq: the words are scored strictly, on blind answers ----
// Copywriter, creative director and social media manager each have score
// files: strict method, marks only from what the answers say, a mark out
// of 10, and every answer, rubric and pack file they name exists.
const WORDS = 'docs/assessment/words/';
const SCORED = ['scores-copywriter.md', 'scores-iq-hooks.md',
  'scores-creative-director.md', 'scores-creative-director-b.md',
  'scores-iq-story.md', 'scores-social.md'];
const BLIND = new RegExp('only what the answers? say|filled no gap|'
  + 'did not (read the pack|fill)|from the answers? alone', 'i');
const STRICT = /\b(strict|senior tells?|each rubric line|scored 0 to 3)/i;
const MARKED = new RegExp('\\*\\*(Mark: )?\\d+(\\.\\d+)?( out of 10\\.)?\\*\\*'
  + '|Mastery areas \\(out of 10\\)|Bar set mean: \\d', 'i');
const NAMED = /`((?:answers-|evals\/|skills\/)[^`\s]+\.md)`/g;
export function scoreProblems(files, exists) {
  const e = [];
  for (const name of SCORED) {
    const t = files[name];
    if (t === undefined) { e.push(`${name}: missing`); continue; }
    const part = /Method and tables are in part one/.test(t);
    if (!part && !STRICT.test(t)) e.push(`${name}: no strict method`);
    if (!part && !BLIND.test(t)) {
      e.push(`${name}: not marked on the answers alone`);
    }
    if (!MARKED.test(t)) e.push(`${name}: no mark of 10`);
    for (const [, p] of t.matchAll(NAMED)) {
      const at = p.startsWith('answers-') ? `${WORDS}${p}` : p;
      if (!exists(at)) e.push(`${name}: names ${p}, which is missing`);
    }
  }
  return e;
}
const wordFiles = () => Object.fromEntries(SCORED.map((n) => [n,
  fs.readFileSync(path.join(ROOT, '../..', WORDS, n), 'utf8')]));
const there = (p) => fs.existsSync(path.join(ROOT, '../..', p));
test('4dq: the three word agents have strict, blind, marked scores', () => {
  assert.deepEqual(scoreProblems(wordFiles(), there), []);
});
test('4dq: a lost score file, method and answers file are named', () => {
  const f = wordFiles();
  delete f['scores-social.md'];
  f['scores-copywriter.md'] = f['scores-copywriter.md']
    .replace(/I marked only what the answers say and did not fill/,
      'I filled')
    .replace('**8.2**', '8.2')
    .replace('`answers-copywriter.md`', '`answers-gone.md`');
  f['scores-iq-hooks.md'] = f['scores-iq-hooks.md']
    .replace(/strict|senior tells?|each rubric line/gi, 'x');
  const out = scoreProblems(f, there);
  assert.ok(out.includes('scores-social.md: missing'));
  assert.ok(out.some((p) => p.includes('scores-copywriter.md: not marked')));
  assert.ok(out.some((p) => p.includes('names answers-gone.md')));
  assert.ok(out.includes('scores-copywriter.md: no mark of 10'));
  assert.ok(out.includes('scores-iq-hooks.md: no strict method'));
});
