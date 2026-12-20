// Proves the E1R3 film-editor fixes landed and the stale lines are gone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', 'skills', 'film-editor');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const squash = (s) => s.replace(/\s+/g, ' ');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'evals' ? [] : walk(p);
    return p.endsWith('.md') ? [p] : [];
  });
}
const PACK = walk(ROOT).map((p) => [path.relative(ROOT, p),
  squash(fs.readFileSync(p, 'utf8'))]);

function has(rel, phrase, what) {
  assert.ok(squash(read(rel)).includes(phrase),
    `${rel} is missing ${what || 'the phrase'}: "${phrase}"`);
}

function routerLine(playbookOrFramework, words) {
  const router = read('SKILL.md').split('## Router')[1];
  const entry = router.split('\n- ').find((e) => squash(e)
    .includes(playbookOrFramework));
  assert.ok(entry, `SKILL.md Router has no line naming ${playbookOrFramework}`);
  for (const w of words) {
    assert.ok(squash(entry).includes(w),
      `SKILL.md Router line for ${playbookOrFramework} lacks "${w}"`);
  }
}

test('F1 digit pass is in the checklist, the playbook and the router', () => {
  has('checklists/caption-check.md', 'digit pass', 'the F1 step');
  has('checklists/caption-check.md', 'caption-digits.mjs', 'the script');
  has('playbooks/words-and-captions.md', 'digit pass', 'the F1 step');
  has('playbooks/words-and-captions.md', 'caption-digits.mjs', 'the script');
  has('playbooks/words-and-captions.md', 'form only', 'the log wording');
  has('playbooks/words-and-captions.md', 'Worked example: digit pass',
    'the Sharjah cafe example');
  routerLine('playbooks/words-and-captions.md',
    ['digits', 'separators']);
});

test('F2 safe names, frame-rate loop choice, weak shot line', () => {
  const f = 'playbooks/versions-and-cover.md';
  has(f, 'safe name rule', 'the F2 step');
  has(f, 'safe-names.mjs', 'the script');
  has(f, 'frame blending or optical flow', 'loop choice (a)');
  has(f, 'priced regeneration', 'loop choice (c) and weak shot');
  has(f, 'Worked example: safe name rule', 'the juice bar example');
  routerLine('playbooks/versions-and-cover.md',
    ['file names', 'frame rate', 'loop', 'screen']);
});

test('F3 new order is priced call by call', () => {
  const f = 'playbooks/change-after-lock.md';
  has(f, 'call by call', 'the F3 steps');
  has(f, 'new-order-cost.mjs', 'the script');
  has(f, 'singles and as the pack', 'the pack rule');
  has(f, 'managing director', 'where a labour gap goes');
  has(f, 'Worked example: call by call', 'the bakery example');
  routerLine('playbooks/change-after-lock.md',
    ['call by call', 'pack', 'new order']);
});

test('F4 fit a budget', () => {
  const f = 'playbooks/keep-generated-sources.md';
  has(f, '## Fit a budget', 'the section');
  has(f, 'mixed plan', 'the mixed plan');
  has(f, 'archive-fit.mjs', 'the script');
  routerLine('playbooks/keep-generated-sources.md',
    ['storage', 'GiB', 'budget halved']);
});

test('F5 rights row for real lettering', () => {
  has('frameworks/generated-faults.md', 'rights row for real lettering',
    'the F5 method');
  has('playbooks/review-claims-and-samples.md',
    'rights row for real lettering', 'Part A step 4');
  routerLine('playbooks/review-claims-and-samples.md',
    ['lettering', 'logo over a shot']);
});

test('F6 nested, not additive', () => {
  has('frameworks/generated-faults.md', 'nested, not additive',
    'step 3b');
  has('frameworks/generated-faults.md', '3b.', 'step 3b');
  routerLine('frameworks/generated-faults.md', ['nested']);
});

test('F7 repair order and grain', () => {
  has('frameworks/speed-and-time.md', 'interpolate first', 'order');
  has('frameworks/generated-faults.md', 'one grain over the merge',
    'grain rule');
  routerLine('frameworks/speed-and-time.md',
    ['enlarge', 'interpolate', 'grain']);
  routerLine('frameworks/generated-faults.md', ['grain']);
});

const STALE = [
  'expected attempts', 'revision fee', 'escalate to the owner',
  'the operator decides', 'silence is not approval', 'add us as a partner',
  'share your login', 'let the owner decide', 'ask the owner for more',
  'owner decision needed', "which is the owner's decision",
  'no deletion made without the owner', 'the owner decides',
  'compliance` and the owner',
];

for (const phrase of STALE) {
  test(`stale phrase gone: ${phrase}`, () => {
    for (const [rel, text] of PACK) {
      assert.ok(!text.toLowerCase().includes(phrase.toLowerCase()),
        `${rel} still says "${phrase}"`);
    }
  });
}

test('stale pattern gone: invite ... as admin', () => {
  for (const [rel, text] of PACK) {
    assert.ok(!/invite .{0,40} as admin/i.test(text),
      `${rel} still has an invite-as-admin line`);
  }
});

test('corrected lines say the new rule', () => {
  has('playbooks/close-out-and-archive.md', 'managing director',
    'deletion settled by the managing director');
  has('playbooks/keep-generated-sources.md', 'managing director',
    'deletion proposed to the managing director');
  has('playbooks/take-in-from-generation.md', 'managing director',
    'money settled by the managing director');
  has('playbooks/split-a-two-language-brief.md',
    '`compliance` and the Creative Director', 'the two-language ask');
  has('playbooks/review-and-brief-another-editor.md',
    'two revision rounds are included', 'the revision rule');
  has('playbooks/change-after-lock.md', 'Two rounds are included',
    'the revision rule');
  has('playbooks/versions-and-cover.md', 'safe form', 'the naming line');
});

const S = '../skills/film-editor/scripts/';
const caption = await import(`${S}caption-digits.mjs`);
const names = await import(`${S}safe-names.mjs`);
const order = await import(`${S}new-order-cost.mjs`);
const fitter = await import(`${S}archive-fit.mjs`);

test('caption-digits: mixed file fails, clean file passes', () => {
  const bad = '1\n00:00:01,000 --> 00:00:03,000\nبسعر ١٢٫٥ درهم، خصم 20٪\n';
  const r = caption.analyse(bad);
  assert.equal(r.cues.length, 1);
  assert.ok(r.problems.some((p) => /digits/.test(p)), 'mixed digits missed');
  const good = '1\n00:00:01,000 --> 00:00:03,000\nبسعر ١٢٫٥ درهم، خصم ٢٠٪\n';
  assert.deepEqual(caption.analyse(good).problems, []);
});

test('caption-digits: Latin comma in an Arabic file is an edge fail', () => {
  const raw = '1\n00:00:01,000 --> 00:00:03,000\nقهوة، شاي, حلويات\n';
  assert.ok(caption.analyse(raw).problems.some((p) => /comma/.test(p)));
  const timing = '1\n00:00:01,000 --> 00:00:03,000\nقهوة\n';
  assert.deepEqual(caption.analyse(timing).problems, [],
    'timing commas must not count as signs');
});

test('safe-names: bad names are repaired, good names pass', () => {
  const rows = names.check(['Fresh Juice: Loop V2.MP4',
    'asir_c01_9x16_en_v1.mp4']);
  assert.equal(rows[0].delivered, 'fresh_juice_loop_v2.mp4');
  assert.ok(rows[0].why.includes('space'));
  assert.deepEqual(rows[1].why, []);
});

test('safe-names: Arabic letters, long names and clashes', () => {
  const rows = names.check(['عصير_a.mp4', 'a.mp4', `${'x'.repeat(120)}.mov`]);
  assert.equal(rows[0].delivered, 'a.mp4');
  assert.ok(rows[0].why.some((w) => /same name/.test(w)));
  assert.equal(rows[2].delivered.length, 100);
  assert.ok(rows[2].delivered.endsWith('.mov'));
});

test('request-routing: the owner\'s price, 1/0.9 on generation cost, '
  + 'pass-through at cost', () => {
  const r = order.order({ due: '2026-12-24', today: '2026-12-14',
    prepDays: 3, price: 120, lines: [
      { name: 'gen', kind: 'generation', unit: 0.9, qty: 4 },
      { name: 'edit', kind: 'cost', unit: 10, qty: 2 },
      { name: 'licence', kind: 'passthrough', unit: 50, qty: 1 }] });
  assert.equal(r.lines[0].cost, 4);
  assert.equal(r.lines[0].price, 0);
  assert.equal(r.lines[1].price, 0);
  assert.equal(r.lines[2].price, 50);
  assert.equal(r.price, 120);
  assert.equal(r.total, 170);
  assert.throws(() => order.order({ due: '2026-12-24', today: '2026-12-14',
    lines: [] }), /no price: the owner sets it/);
  assert.equal(r.date.latest, '2026-12-19');
  assert.equal(r.date.met, true);
});

test('request-routing: pack beats singles only when cheaper; late date', () => {
  const l = (qty) => order.priceLine({ name: 's', unit: 2, qty,
    packs: [{ size: 10, price: 17 }] });
  assert.equal(l(8).how, '8 singles', 'a bigger pack is no saving');
  assert.equal(l(9).how, '1 x pack of 10');
  const d = order.previewDate('2026-12-20', '2026-12-18', 2);
  assert.equal(d.met, false);
  assert.equal(d.latest, '2026-12-15');
  assert.equal(d.earliest, '2026-12-20');
});

test('archive-fit: unit conversion and the safest plan that fits', () => {
  assert.equal(Math.round(fitter.toUnit(100, 'GB', 'GiB') * 100) / 100, 93.13);
  const base = { budget: { value: 60, unit: 'GB' }, unit: 'GiB',
    accepted: { whole: 20, trimmed: 8 }, rest: { whole: 40, trimmed: 12 },
    records: 0.5 };
  const r = fitter.fit(base);
  assert.equal(r.budget, 55.88);
  assert.equal(r.pick.plan, 'mixed');
});

test('archive-fit: nothing fits is reported, not hidden', () => {
  const r = fitter.fit({ budget: { value: 5, unit: 'GiB' }, unit: 'GiB',
    accepted: { whole: 20, trimmed: 8 }, rest: { whole: 40, trimmed: 12 } });
  assert.equal(r.pick, null);
});
