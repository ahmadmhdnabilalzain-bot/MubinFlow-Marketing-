import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cropCheck } from '../skills/creative-director/scripts/crop-check.mjs';
import { gap } from '../skills/creative-director/scripts/budget-gap.mjs';
import { plan } from '../skills/creative-director/scripts/rework-plan.mjs';
import { hoursFit } from '../skills/creative-director/scripts/hours-fit.mjs';
import { ratio, matrix }
  from '../skills/creative-director/scripts/contrast.mjs';

const ROOT = 'skills/creative-director';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const flat = (s) => s.replace(/\s+/g, ' ');
const has = (p, phrase, why) =>
  assert.ok(flat(read(p)).includes(phrase), `${p} lacks "${phrase}": ${why}`);
const router = (words, file, why) => {
  const text = flat(read('SKILL.md')).toLowerCase();
  for (const w of words) {
    assert.ok(text.includes(w.toLowerCase()), `SKILL.md: ${why}: "${w}"`);
  }
  assert.ok(text.includes(file), `SKILL.md does not name ${file}: ${why}`);
};
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (e.name === 'evals' ? [] : walk(path.join(d, e.name)))
    : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);

test('F1 brief: Latin run, budget, question order, route reasons', () => {
  const p = 'playbooks/creative-brief.md';
  has(p, 'Latin run', 'isolate step for Latin in Arabic');
  has(p, 'left-to-right isolate', 'isolate wording');
  has(p, "the owner's price", 'budget read as media plus agency price');
  has(p, 'share is left for media', 'media share stated');
  has(p, 'scope and what is being made come first', 'question order');
  has(p, 'with its reason', 'format recommended with reason');
  router(['the client gives a budget', 'questions for the client',
    'Latin code in an Arabic line'], 'playbooks/creative-brief.md',
  'Start here line for the brief');
  assert.ok(fs.existsSync(path.join(ROOT, 'examples/jazeera-tiles-brief.md')),
    'examples/jazeera-tiles-brief.md is missing');
  has('examples/jazeera-tiles-brief.md', 'Latin run', 'worked example');
});

test('F2 crop width section, platform step 5, router, example', () => {
  has('frameworks/production-quotes.md', 'crop width', 'crop method');
  has('frameworks/production-quotes.md', 'scripts/crop-check.mjs', 'script');
  has('frameworks/production-quotes.md', 'share of the cost-sheet total',
    'reserve share');
  has('frameworks/production-quotes.md', 'VAT basis', 'VAT as a question');
  has('frameworks/platform-native-creative.md', 'production-quotes.md',
    'step 5 must point to the crop check');
  assert.ok(!flat(read('frameworks/platform-native-creative.md'))
    .includes('extend or crop to the other ratios from that master, and'),
  'platform-native-creative.md still treats a crop as free');
  router(['a cut-down from a wide master'],
    'frameworks/production-quotes.md', 'Start here line for crops');
  has('playbooks/production-direction.md', 'crop-check',
    'production playbook step');
});

test('F3 refused cut stays in the totals', () => {
  const p = 'frameworks/production-budgets.md';
  has(p, 'refused cut', 'section');
  has(p, 'scripts/budget-gap.mjs', 'script');
  has(p, 'a sunk cost cannot be cut', 'sunk rule');
  router(['drop a testing line'], 'frameworks/production-budgets.md',
    'Start here line for a refused cut');
});

test('F4 default hard class', () => {
  const p = 'frameworks/ai-asset-direction.md';
  has(p, 'default hard class', 'no-log default');
  has(p, 'scripts/rework-plan.mjs', 'script');
  has(p, 'a real plate', 'exact pack');
  has(p, 'two attempts per component', 'cap');
  router(['rework'], 'frameworks/ai-asset-direction.md', 'rework line');
});

test('F5 hours open', () => {
  const p = 'frameworks/signoff-dates-and-fixed-slots.md';
  has(p, 'hours open', 'section');
  has(p, 'scripts/hours-fit.mjs', 'script');
  has(p, 'line for line', 'message matches table');
  router(['stated hours'], p.replace('frameworks/', 'frameworks/'),
    'Start here line for hours');
});

test('F6 inside the palette', () => {
  const p = 'frameworks/colour-accessibility.md';
  has(p, 'Fix inside the palette first', 'section');
  has(p, 'inside the palette', 'phrase');
  has(p, 'scripts/contrast.mjs', 'script');
  has(p, 'fringing', 'printer question');
  router(['reversed text', 'small type on a dark block'], p, 'Router');
});

test('F7 change order priced', () => {
  const p = 'frameworks/handling-client-notes.md';
  has(p, 'change order priced', 'phrase');
  has(p, 'revision log', 'log first');
  has(p, 'never test a founder', 'translation rule');
  has(p, 'silence is approval', '48 hours');
});

test('F8 cap of two rewrites', () => {
  const p = 'frameworks/scope-and-automated-review.md';
  has(p, 'cap of two rewrites', 'phrase');
  assert.ok(!flat(read(p)).includes('Rewrite until all pass'),
    `${p} still says rewrite until all pass`);
  has(p, 'settles the stuck matter that day', 'managing director');
});

test('stale phrases are gone pack-wide', () => {
  const stale = [/escalate to the owner/i, /the operator decides/i,
    /silence is not approval/i, /revision (line|fee)/i,
    /add us as a partner/i, /share your login/i,
    /the managing director and the owner/i, /grants in writing/i,
    /goes to the owner in writing/i, /treats? a crop as free/i];
  for (const f of walk(ROOT)) {
    const t = fs.readFileSync(f, 'utf8');
    for (const re of stale) assert.ok(!re.test(t), `${f} has ${re}`);
  }
});

test('crop-check: 16:9 to 9:16, and crop equal to delivery', () => {
  const a = cropCheck(3840, 2160, 9, 16, 1080);
  assert.equal(a.cropW, 1215);
  assert.equal(a.soft, false);
  const b = cropCheck(1920, 1080, 9, 16, 1080);
  assert.equal(b.cropW, 607.5);
  assert.equal(b.soft, true);
  const c = cropCheck(1920, 1080, 9, 16, 607.5);
  assert.equal(c.upscale, 1);
  assert.equal(c.soft, false);
});

test('budget-gap: refused line stays; refused only; sunk', () => {
  const lines = [{ cost: 40000, status: 'kept' },
    { cost: 12000, status: 'cut' }, { cost: 8000, status: 'refused' },
    { cost: 5000, status: 'sunk' }];
  const g = gap(lines, 50000, 'ex');
  assert.equal(g.gap, 3000);
  assert.equal(g.inc.gap, 3150);
  const only = gap([{ cost: 6000, status: 'refused' }], 5000, 'ex');
  assert.equal(only.gap, 1000);
  const inc = gap([{ cost: 10500, status: 'kept' }], 10500, 'inc');
  assert.equal(inc.ex.total, 10000);
  assert.equal(inc.gap, 0);
  assert.throws(() => gap([{ cost: 1, status: 'maybe' }], 1));
});

test('rework-plan: defaults, cap, fit', () => {
  const shots = [{ shot: 'a', class: 'easy' },
    { shot: 'b', tags: ['hands'] }, { shot: 'c', attempts: 4,
      class: 'hard' }, { shot: 'd', tags: ['pack'] }];
  const p = plan(shots, 1000, 6000);
  assert.equal(p.rows[1].class, 'hard');
  assert.equal(p.rows[2].attempts, 2);
  assert.equal(p.rows[2].capped, true);
  assert.equal(p.rows[3].class, 'composite');
  assert.equal(p.attempts, 7.2);
  assert.equal(p.fit, false);
  assert.equal(plan([{ shot: 'x', class: 'easy' }], 1000, 1200).fit, true);
});

test('hours-fit: fits, spans days, window too short', () => {
  const w = [{ date: '2027-03-01', open: '10:00', close: '12:00' },
    { date: '2027-03-02', open: '10:00', close: '14:00' }];
  const t = [{ name: 'edit', hours: 3 }, { name: 'QC', hours: 1 }];
  const ok = hoursFit({ start: '2027-03-01T09:00', tasks: t, windows: w });
  assert.equal(ok.ok, true);
  assert.equal(ok.finish, '2027-03-02 12:00');
  const late = hoursFit({ start: '2027-03-01T11:00', tasks: t, windows: w });
  assert.equal(late.finish, '2027-03-02 13:00');
  const no = hoursFit({ start: '2027-03-01T09:00',
    tasks: [{ name: 'x', hours: 7 }], windows: w });
  assert.equal(no.ok, false);
  assert.equal(no.short, 1);
});

test('contrast: known pair, equal colours, matrix size', () => {
  assert.equal(ratio('000000', 'FFFFFF').toFixed(1), '21.0');
  assert.equal(ratio('1F5C5B', '1F5C5B'), 1);
  const m = matrix(['000000', 'FFFFFF', '777777']);
  assert.equal(m.length, 3);
  const g = m.find((x) => x.a === 'FFFFFF' && x.b === '777777');
  assert.equal(g.grade, 'large text only');
  assert.equal(matrix(['112233', '112233'])[0].grade, 'fail');
});
