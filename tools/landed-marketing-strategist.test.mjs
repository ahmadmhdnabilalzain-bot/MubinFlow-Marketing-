// Proves the E1R3 marketing-strategist fixes landed and stay landed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { nonEmpty } from './lib/non-empty.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const PACK = path.join(ROOT, 'skills/marketing-strategist');
const flat = (t) => t.replace(/\s+/g, ' ');
const read = (p) => flat(fs.readFileSync(path.join(PACK, p), 'utf8'));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(
  (e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return e.name === 'evals' ? [] : walk(p);
    return e.name.endsWith('.md') ? [p] : [];
  });
const has = (file, phrase, why) => assert.ok(
  read(file).includes(phrase), `${file} lacks "${phrase}": ${why}`);
const exists = (file, why) => assert.ok(
  fs.existsSync(path.join(PACK, file)), `${file} is missing: ${why}`);
const bullet = (name) => {
  const m = read('SKILL.md').match(
    new RegExp(`- \\[${name}\\].*?(?= - \\[|$)`));
  assert.ok(m, `SKILL.md has no Router line for ${name}`);
  return m[0].toLowerCase();
};
const routerHas = (name, words) => {
  const b = bullet(name);
  for (const w of words) {
    assert.ok(b.includes(w.toLowerCase()),
      `SKILL.md line "${name}" lacks "${w}"`);
  }
};
const startHas = (words) => {
  const t = read('SKILL.md');
  const s = t.slice(t.indexOf('## Start here'), t.indexOf('## Scope'))
    .toLowerCase();
  for (const w of words) {
    assert.ok(s.includes(w.toLowerCase()),
      `SKILL.md "Start here" lacks "${w}"`);
  }
};
const scr = (n) => import(path.join(PACK, 'scripts', n));

test('F1 slipping plan: value per remaining day', () => {
  const f = 'playbooks/review-refresh.md';
  has(f, 'Value per remaining day', 'step 4b');
  has(f, 'scripts/replan.mjs', 'run it');
  has(f, 'sunk', 'spent effort is sunk');
  has(f, 'stop rule', 'step 6');
  has('frameworks/decide-under-uncertainty.md', 'Value per remaining day',
    'section after Cost of delay');
  has('frameworks/decide-under-uncertainty.md', 'spent so far is sunk',
    'copied idea');
  has('frameworks/decide-under-uncertainty.md',
    'at risk = spent so far + next stage', 'copied idea');
  exists('examples/replan-lamsa-pilates.md', 'worked example');
  routerHas('Review', ['a plan slips']);
  routerHas('Replan', ['lamsa']);
  startHas(['the plan slipped', 'days left']);
});

test('F2 ceiling from life value', () => {
  const f = 'playbooks/budget-forecast.md';
  has(f, 'Ceiling from life value', 'step 6c');
  has(f, 'lower of the two', 'cap at the lower');
  has(f, 'life-value return', 'cut shown both ways');
  has('frameworks/incrementality-and-budget-cuts.md', '6c',
    'Cut order step 3 points to the playbook');
  routerHas('Forecast', ['ceiling', 'life value']);
  exists('examples/forecast-gates-tamr-meal-box.md', 'worked example');
});

test('F3 low, base, high with a ranked table', () => {
  const f = 'playbooks/budget-forecast.md';
  has(f, 'Three cases and a ranked table', 'step 4b');
  has(f, 'scripts/sensitivity.mjs', 'run it');
  has(f, 'survives', 'which case the budget survives');
  startHas(['low, base, high']);
  routerHas('Forecast', ['low, base, high']);
});

test('F4 gates, bands, effective date, dependent lines', () => {
  const f = 'playbooks/budget-forecast.md';
  has(f, 'Release by gate', 'step 9');
  has(f, 'Effective date against the peak calendar', 'step 10');
  has('frameworks/seasonality-planning.md', 'green, amber, red', 'bands');
  has('frameworks/seasonality-planning.md', 'standard error', 'bands');
  has('frameworks/incrementality-and-budget-cuts.md', 'frequency cap',
    'dependent-line rule');
  has('frameworks/incrementality-and-budget-cuts.md', 'pool',
    'dependent-line rule');
  routerHas('Cuts', ['start date', 'retargeting']);
});

test('F5 sums before the test', () => {
  has('playbooks/effectiveness-case.md', 'Sums before the test', '4b');
  has('playbooks/effectiveness-case.md', 'scripts/test-math.mjs', 'run');
  has('playbooks/effectiveness-case.md', 'leakage', 'leakage line');
  has('playbooks/gulf-audience-research.md', 'claim test', '6b');
  has('checklists/pre-handoff.md', 'Any test proposed', 'hand-in');
  startHas(['run the test again', 'was that lift real', 'the survey says']);
  exists('examples/test-sums-safar-luggage.md', 'worked example');
});

test('F6 borrowed ratio check', () => {
  has('playbooks/journey-channel-plan.md', 'Borrowed ratio check', 'step');
  has('frameworks/brand-and-activation.md', 'Borrowed ratio check',
    'section');
  has('playbooks/journey-channel-plan.md', 'benchmarked', 'grade');
  routerHas('Channels', ['split']);
  exists('examples/borrowed-ratio-khayal-furniture.md', 'worked example');
});

test('F7 odds from the mix; costed reach test', () => {
  has('playbooks/audience-segmentation.md', 'Odds from the mix', 'step');
  has('playbooks/situation-analysis.md', 'Costed reach test', 'step');
  has('frameworks/market-sizing.md', 'Costed reach test', 'link');
  has('playbooks/audience-segmentation.md', 'scripts/test-math.mjs', 'run');
  has('playbooks/situation-analysis.md', 'scripts/test-math.mjs', 'run');
  exists('examples/odds-and-reach-badiya-tours.md', 'worked example');
});

test('F8 calendar shift check', () => {
  for (const f of ['playbooks/strategy-document.md',
    'playbooks/roadmap-90d.md', 'playbooks/annual-plan-360.md']) {
    has(f, 'Calendar shift check', 'step');
  }
  has('playbooks/roadmap-90d.md', 'scripts/window-overlap.mjs', 'run');
  has('playbooks/strategy-document.md', 'not-doing list', 'gate line');
  has('checklists/pre-handoff.md', 'not-doing list', 'roadmap-90d line');
  has('checklists/pre-handoff.md', 'Calendar shift check', 'roadmap line');
  startHas(['strategy and model', 'roadmap', 'not doing', 'Ramadan moved']);
  exists('examples/calendar-shift-nujum-tutoring.md', 'worked example');
});

test('F9 residual risk line for Arabic checks', () => {
  const f = 'checklists/arabic-automated-checks.md';
  has(f, 'Residual risk line', 'template');
  has(f, 'Account Manager', 'owner of the line');
  has(f, 're-check date', 'date');
  has('playbooks/choose-for-a-non-marketer.md', 'Residual risk line',
    '8b');
  has('playbooks/content-pillars-campaigns.md', 'Residual risk line',
    'line');
  has('checklists/pre-handoff.md', 'arabic-automated-checks.md',
    'Every brief points at it');
  startHas(['voice notes', 'translate', 'dialect', 'Ramadan tone']);
  routerHas('Arabic risk line', ['residual']);
});

test('property is not named as a served sector', () => {
  const t = read('frameworks/offline-and-earned-media.md');
  assert.ok(!/health, finance, property/.test(t), 'offline line 39');
  has('frameworks/offline-and-earned-media.md', 'health, finance, food',
    'sector approval list');
});

test('stale phrases are gone from every pack file', () => {
  const stale = [/escalate to the owner/i, /the operator decides/i,
    /silence is not approval/i, /revision (line|fee)/i,
    /add us as a partner/i, /invite .{0,40} as admin/i,
    /share your login/i, /\bDMs?\b/, /owner approval/i,
    /\((clinic|clinics), (finance|advisory), property\)/i,
    /finance, property/i, /property, food/i, /high-ticket, property/i,
    /replies to people who already write in/i];
  for (const file of nonEmpty(walk(PACK))) {
    const text = flat(fs.readFileSync(file, 'utf8'));
    for (const re of stale) {
      assert.ok(!re.test(text),
        `${path.relative(PACK, file)} still has ${re}`);
    }
  }
});

test('replan: ranks by value per remaining day, sunk effort out', async () => {
  const { replan } = await scr('replan.mjs');
  const r = replan({
    daysLeft: 10,
    items: [
      { name: 'a', value: 100, banked: 0, effort: 10, spent: 8 },
      { name: 'b', value: 60, banked: 0, effort: 6, spent: 0 },
    ],
  });
  assert.equal(r.rows[0].name, 'a');
  assert.equal(r.rows[0].rate, 50);
  assert.equal(r.rows[0].wrongRate, 10);
  assert.equal(r.rows[1].rate, 10);
  assert.equal(r.rows[1].end, 8);
  assert.equal(r.rows[1].fits, true);
  assert.equal(r.overrun, 0);
});

test('replan: window first, overrun flagged, done item', async () => {
  const { replan } = await scr('replan.mjs');
  const r = replan({
    daysLeft: 5,
    items: [
      { name: 'big', value: 900, effort: 4, weekly: 70 },
      { name: 'dated', value: 100, effort: 4, closes: 4 },
      { name: 'done', value: 50, banked: 50, effort: 3, spent: 3 },
    ],
  });
  assert.equal(r.rows[0].name, 'dated');
  assert.equal(r.rows[1].name, 'big');
  assert.equal(r.rows[1].fits, false);
  assert.equal(r.rows[1].weeklyCost, 70);
  assert.equal(r.overrun, 3);
  assert.equal(r.rows[2].rate, 0);
  assert.equal(r.rows[2].fits, true);
});

test('sensitivity: cases and ranked swings', async () => {
  const { sensitivity } = await scr('sensitivity.mjs');
  const r = sensitivity({
    formula: 'budget / cpa',
    inputs: {
      budget: { base: 100, low: 90, high: 110 },
      cpa: { base: 10, low: 8, high: 14, cost: true },
    },
    threshold: 9,
  });
  assert.equal(r.cases.pessimistic, 90 / 14);
  assert.equal(r.cases.base, 10);
  assert.equal(r.cases.optimistic, 110 / 8);
  assert.equal(r.swings[0].name, 'cpa');
  assert.equal(r.swings[0].flips, true);
  assert.equal(r.swings[1].flips, false);
  assert.deepEqual(r.survives, ['base', 'optimistic']);
  assert.deepEqual(r.top, ['cpa', 'budget']);
});

test('sensitivity: no threshold, flat input', async () => {
  const { sensitivity } = await scr('sensitivity.mjs');
  const r = sensitivity({
    formula: 'a * b',
    inputs: {
      a: { base: 2, low: 2, high: 2 },
      b: { base: 5, low: 4, high: 6 },
    },
  });
  assert.equal(r.swings[0].name, 'b');
  assert.equal(r.swings[1].swing, 0);
  assert.equal(r.survives, null);
  assert.throws(() => sensitivity({ formula: 'x(', inputs: {
    x: { base: 1, low: 1, high: 1 } } }));
});

test('test-math: margin and n', async () => {
  const { margin, sampleFor } = await scr('test-math.mjs');
  assert.equal(Math.round(margin(400) * 1000) / 1000, 0.049);
  assert.equal(sampleFor(0.05), 385);
  assert.equal(sampleFor(0.1), 97);
  assert.equal(sampleFor(0.05, 0.1), 139);
  assert.throws(() => margin(0));
});

test('test-math: geo standard error and area-weeks', async () => {
  const { geo } = await scr('test-math.mjs');
  const g = geo({ sigma: 5, areas: 2, weeks: 6, effect: 5 });
  assert.equal(g.se, 2.04);
  assert.equal(g.minEffect, 5.7);
  assert.equal(g.areaWeeksPerArm, 16);
  assert.equal(g.seen, false);
  const h = geo({ sigma: 2, areas: 4, weeks: 8, effect: 3 });
  assert.equal(h.seen, true);
  assert.equal(h.areaWeeksPerArm, 7);
  assert.throws(() => geo({ sigma: 2, areas: 0, weeks: 8 }));
});

test('test-math: odds and cells', async () => {
  const { odds, cells } = await scr('test-math.mjs');
  const o = odds({ lapsed: 0.4, active: 0.2, nLapsed: 120, nActive: 300 });
  assert.equal(o.oddsLapsed, 0.667);
  assert.equal(o.oddsActive, 0.25);
  assert.equal(o.ratio, 2.67);
  assert.equal(o.thin, false);
  assert.equal(odds({ lapsed: 0.5, active: 0.1, nLapsed: 8,
    nActive: 200 }).thin, true);
  assert.equal(odds({ lapsed: 1, active: 0.2, nLapsed: 90,
    nActive: 90 }).ratio, null);
  const c = cells({ budget: 9000, minConversions: 10,
    costPerConversion: 100,
    causes: [{ name: 'price', weight: 5 }, { name: 'speed', weight: 3 },
      { name: 'range', weight: 2 }] });
  assert.equal(c.floor, 1000);
  assert.deepEqual(c.cells.map((x) => x.aed), [4500, 2700, 1800]);
  const d = cells({ budget: 2500, minConversions: 10,
    costPerConversion: 100,
    causes: [{ name: 'price', weight: 5 }, { name: 'speed', weight: 3 },
      { name: 'range', weight: 2 }] });
  assert.deepEqual(d.cells.map((x) => x.name), ['price', 'speed']);
  assert.deepEqual(d.dropped, ['range']);
});

test('test-math: costed reach test', async () => {
  const { reach } = await scr('test-math.mjs');
  const r = reach({ spend: 3000, people: 12000, avgFrequency: 2,
    audience: 40000, share: 0.5, frequency: 4, budget: 30000 });
  assert.equal(r.costPerPerson, 0.25);
  assert.equal(r.cost, 10000);
  assert.equal(r.fits, true);
  const s = reach({ spend: 1000, people: 500, avgFrequency: 1,
    audience: 60000, share: 0.5, frequency: 3, budget: 20000 });
  assert.equal(s.cost, 180000);
  assert.equal(s.fits, false);
  assert.equal(s.shareBudgetReaches, 0.06);
  assert.throws(() => reach({ spend: 1, people: 0, audience: 1,
    share: 1, frequency: 1, budget: 1 }));
});

test('window-overlap: Ramadan 2026 against 2027', async () => {
  const { overlap } = await scr('window-overlap.mjs');
  const r = overlap({ start: '2027-02-08', end: '2027-03-09' },
    { start: '2026-02-18', end: '2026-03-19' });
  assert.deepEqual(r.rows, [
    { month: 'Feb', thisYear: 21, lastYear: 11, change: 10 },
    { month: 'Mar', thisYear: 9, lastYear: 19, change: -10 },
  ]);
  assert.equal(r.totalThis, 30);
  assert.equal(r.totalLast, 30);
});

test('window-overlap: year end, and a month with no days last year',
  async () => {
    const { overlap, reweight } = await scr('window-overlap.mjs');
    const r = overlap({ start: '2027-12-20', end: '2028-01-10' },
      { start: '2026-12-31', end: '2027-01-02' });
    assert.deepEqual(r.rows.map((x) => x.month), ['Dec', 'Jan']);
    assert.equal(r.rows[0].thisYear, 12);
    assert.equal(r.rows[0].lastYear, 1);
    assert.equal(r.rows[1].lastYear, 2);
    const m = overlap({ start: '2027-02-08', end: '2027-03-09' },
      { start: '2025-03-01', end: '2025-03-30' });
    const w = reweight({ Feb: 0.2, Mar: 0.3 }, m.rows);
    assert.equal(w.Feb.factor, null);
    assert.equal(w.Feb.note, 'no days last year: set by hand');
    assert.equal(w.Mar.factor, 0.3);
    assert.equal(w.Mar.share, 0.09);
  });
