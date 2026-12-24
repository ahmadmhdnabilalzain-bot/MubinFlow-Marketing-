// Proves the E1R3 marketing-analyst fixes landed (F1 to F7), that the
// stale phrases are gone, and that pull-checks.mjs answers correctly.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACK = path.join(ROOT, 'skills/marketing-analyst');
const read = (rel) => fs.readFileSync(path.join(PACK, rel), 'utf8');
const flat = (s) => s.replace(/\s+/g, ' ').toLowerCase();
const has = (rel, phrase) => flat(read(rel)).includes(flat(phrase));

function mdFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'evals' ? [] : mdFiles(p);
    return e.name.endsWith('.md') ? [p] : [];
  });
}

function wants(rel, phrases) {
  for (const p of phrases) {
    assert.ok(has(rel, p), `"${p}" is missing from ${rel}`);
  }
}

function routerLine(word) {
  const text = read('SKILL.md').split('\n## Router')[1].split('\nPlaybooks')[0];
  const entries = text.split(/\n(?=- )/).map((e) => e.replace(/\s+/g, ' '));
  const hit = entries.find((e) => e.toLowerCase().includes(word));
  assert.ok(hit, `Router line for "${word}" is missing in SKILL.md`);
  return hit;
}

function inOrder(line, first, second) {
  const a = line.indexOf(first);
  const b = line.indexOf(second);
  assert.ok(a >= 0, `Router line lacks ${first}: ${line}`);
  assert.ok(b > a, `Router line must name ${second} after ${first}`);
}

function example(rel, phrases) {
  assert.ok(fs.existsSync(path.join(PACK, rel)), `example ${rel} is missing`);
  wants(rel, phrases);
}

test('F1: a wrong sign has three causes, in method, spec, router', () => {
  wants('playbooks/measurement-method.md', [
    'a wrong sign has three causes', '6a', 'collinearity',
    'reverse causation', 'omitted drivers',
  ]);
  wants('frameworks/mix-model-spec.md', ['a wrong sign has three causes']);
  for (const w of ['negative coefficient', 'wrong sign',
    'the model says this channel loses money']) {
    const l = routerLine(w);
    inOrder(l, 'playbooks/measurement-method.md',
      'frameworks/mix-model-spec.md');
    assert.match(l, /step 6a/, `Router line "${w}" must name step 6a`);
  }
  example('examples/wrong-sign-zaytoun.md', ['outdoor', 'three tests']);
});

test('F2: pull the same dates twice, method, anomaly, router', () => {
  wants('playbooks/measurement-method.md', ['pull the same dates twice']);
  wants('playbooks/anomaly-alerts.md', ['pull the same dates twice',
    'compare']);
  for (const w of ['after we changed the window',
    'the number jumped after the setting']) {
    const l = routerLine(w);
    assert.match(l, /playbooks\/measurement-method\.md/,
      `Router line "${w}" must name measurement method first`);
  }
  example('examples/setting-change-bayan.md', ['sharjah', 'late attribution']);
});

test('F3: the quality tile has a reconciliation line with bands', () => {
  wants('playbooks/dashboard-build.md', ['reconciliation line with bands',
    'tolerances', 'revenue basis', 'maturity share', 'freshness']);
  wants('templates/performance-dashboard.md', [
    'reconciliation line with bands', 'tolerances']);
  example('examples/quality-tile-rihla.md', ['abu dhabi',
    'cancellation window', 'restated history', 'vat basis',
    'new users against first bookings', 'gulf day', 'duplicate bookings',
    'maturity flag clears', 'pull-checks.mjs']);
  assert.ok(routerLine('"dashboard", "data health"'), 'router line');
});

test('F4: a bridge from the figure quoted before, owners and dates', () => {
  wants('playbooks/monthly-client-report.md', [
    'bridge from the figure quoted before', 'struck out']);
  wants('templates/client-report.md', [
    'bridge from the figure quoted before']);
  const l = routerLine('the figure quoted');
  assert.match(l, /monthly-client-report\.md/, 'Router F4 names playbook');
  example('examples/report-bridge-dibba.md', ['fujairah', 'bridge']);
});

test('F5: each limit names its direction', () => {
  wants('playbooks/attribution-incrementality.md', [
    'each limit names its direction', 'limits']);
  wants('frameworks/media-mix-incrementality.md', [
    'each limit names its direction']);
  const l = routerLine('geo test');
  assert.match(l, /attribution-incrementality\.md/, 'Router F5 names playbook');
  example('examples/geo-limits-qasr.md', ['ras al khaimah',
    'of unknown direction', 'higher']);
});

test('F6: a daily ratio check follows a duplicate correction', () => {
  wants('frameworks/platform-vs-analytics.md', ['daily ratio check',
    'dup-ratio', 'average', 'no shared id']);
  wants('playbooks/anomaly-alerts.md', ['daily ratio check', 'dup-ratio',
    'stop rule']);
  const l = routerLine('inflation factor');
  assert.match(l, /anomaly-alerts\.md/, 'Router F6 names playbook');
  example('examples/dup-correction-libas.md', ['dubai', 'dup-ratio']);
});

test('F7: draft the caveat for a third party figure', () => {
  wants('frameworks/stakeholder-challenge.md', ['draft the caveat',
    // no calls with clients: a written instruction is what is filed (4qp)
    'unrecorded side agreement', 'note of any written instruction']);
  const l = routerLine('lender');
  assert.match(l, /stakeholder-challenge\.md/, 'Router F7 names framework');
  example('examples/caveat-khazna.md', ['al ain', 'draft the caveat']);
});

test('the stale phrases are gone from every pack file', () => {
  const stale = [/escalate to the owner/i, /the operator decides/i,
    /silence is not approval/i, /revision (line|fee)/i,
    /add us as a partner/i, /invite .{0,40} as admin/i,
    /share your login/i];
  assert.ok(mdFiles(PACK).length > 20, 'no pack files were read');
  for (const f of mdFiles(PACK)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const re of stale) {
      const rel = path.relative(ROOT, f);
      assert.ok(!re.test(text), `stale phrase ${re} in ${rel}`);
    }
  }
});

test('the old one-cause lines were corrected', () => {
  wants('frameworks/mix-model-spec.md', ['step 6a of', 'cause 2 of 3']);
  wants('playbooks/dashboard-build.md', [
    'add the data-health page and its tile', 'a reconciliation line with']);
  assert.ok(!/red tile exists for each quality rule/.test(
    read('playbooks/dashboard-build.md')), 'dashboard-build step 7 old test');
});

const lib = await import(
  path.join(PACK, 'scripts/pull-checks.mjs')).catch(() => null);
const need = () => assert.ok(lib, 'scripts/pull-checks.mjs is missing');

const csv = (rows) => `date,value\n${rows.map((r) => r.join(',')).join('\n')}`;
const D = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];

test('compare: older dates restated', () => {
  need();
  const a = csv(D.map((d, i) => [d, [100, 100, 100, 100][i]]));
  const b = csv(D.map((d, i) => [d, [112, 100, 100, 104][i]]));
  const r = lib.compare(a, b, { tolerance: 0.5, recent: 2 });
  assert.equal(r.restated, true);
  assert.equal(r.largest.date, '2026-12-01');
  assert.equal(r.largest.change, 12);
});

test('compare: no restatement, only recent dates rose', () => {
  need();
  const a = csv(D.map((d, i) => [d, [100, 100, 100, 100][i]]));
  const b = csv(D.map((d, i) => [d, [100, 100, 106, 118][i]]));
  const r = lib.compare(a, b, { tolerance: 0.5, recent: 2 });
  assert.equal(r.restated, false);
  assert.equal(r.verdict, 'late attribution');
  assert.equal(r.largest.date, '2026-12-04');
});

test('compare: identical pulls and an exact tolerance edge', () => {
  need();
  const a = csv(D.map((d) => [d, 200]));
  assert.equal(lib.compare(a, a, { tolerance: 0.5, recent: 1 }).verdict,
    'no change');
  const b = csv(D.map((d, i) => [d, i === 0 ? 201 : 200]));
  const r = lib.compare(a, b, { tolerance: 0.5, recent: 1 });
  assert.equal(r.restated, false, 'exactly on tolerance is not beyond it');
});

test('compare: a tolerance must be supplied', () => {
  need();
  assert.throws(() => lib.compare('date,value\n', 'date,value\n', {}),
    /tolerance/);
});

test('band: green, amber, red and exactly on a limit', () => {
  need();
  const lim = { green: 2, amber: 5 };
  assert.equal(lib.band({ gap: 1.2, ...lim }).band, 'green');
  assert.equal(lib.band({ gap: 2, ...lim }).band, 'green');
  assert.equal(lib.band({ gap: 5, ...lim }).band, 'amber');
  assert.equal(lib.band({ gap: 5.01, ...lim }).band, 'red');
});

test('band: gap from two figures, signed', () => {
  need();
  const r = lib.band({ a: 9100, b: 10000, green: 10, amber: 25 });
  assert.equal(r.gap, -9);
  assert.equal(r.band, 'green');
  assert.equal(lib.band({ a: 7000, b: 10000, green: 10, amber: 25 }).band,
    'red');
});

test('dup-ratio: ratio, excess and level', () => {
  need();
  const r = lib.dupRatio({ platform: 330, orders: 214, amber: 1.3, red: 1.5 });
  assert.equal(r.ratio.toFixed(2), '1.54');
  assert.equal(r.excess, 116);
  assert.equal(r.level, 'red');
  const ok = lib.dupRatio({ platform: 120, orders: 100, amber: 1.3, red: 1.5 });
  assert.equal(ok.level, 'green');
  assert.equal(ok.excess, 20);
});

test('dup-ratio: exactly on a limit, zero orders, no data', () => {
  need();
  const on = lib.dupRatio({ platform: 130, orders: 100, amber: 1.3, red: 1.5 });
  assert.equal(on.level, 'green', 'on the amber limit is not above it');
  const amber = lib.dupRatio(
    { platform: 150, orders: 100, amber: 1.3, red: 1.5 });
  assert.equal(amber.level, 'amber');
  const zero = lib.dupRatio({ platform: 9, orders: 0, amber: 1.3, red: 1.5 });
  assert.equal(zero.level, 'red');
  assert.equal(zero.ratio, null);
  assert.equal(zero.excess, 9);
  const none = lib.dupRatio({ platform: 0, orders: 0, amber: 1.3, red: 1.5 });
  assert.equal(none.level, 'no data');
});

test('cli prints inputs and working', () => {
  need();
  const out = lib.run(['dup-ratio', '--platform', '330', '--orders', '214',
    '--amber', '1.3', '--red', '1.5']);
  assert.match(out, /platform purchases: 330/);
  assert.match(out, /330 \/ 214/);
  assert.match(out, /level: red/);
});
