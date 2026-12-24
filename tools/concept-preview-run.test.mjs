// The run of a concept preview, held to the audit's five points: length
// is cut by code and never costs a round; a fail gets three rounds with
// two plain reasons; a team notice at three times the estimate and the
// real cost of a crashed concept; the address, status words and menu
// come from the order, and no ledger id reaches a model; and a run with
// no pass says so and signs nothing. Every seam is a fake.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import {
  promptFaults, targetOf, writerTask,
} from './lib/preview-prompt.mjs';
import { trimPrompt } from './lib/preview-trim.mjs';
import { fixOf, previewOne, REVISIONS } from './lib/preview-run.mjs';
import { leftOut } from './lib/preview-trim.mjs';
import { previewFactsOf } from './lib/preview-facts.mjs';
import { summaryLines, summaryOf, writeSummary } from
  './lib/preview-summary.mjs';
import { estimate, readPrices } from './lib/preview-cost.mjs';
import { inOrder, read } from './lib/make-testkit.mjs';
import {
  good, keptOf, make, prepare, versioned,
} from './lib/concept-flow-kit.mjs';
import { makerSession, scriptedAsk } from './lib/concept-testkit.mjs';
import { previewed } from './lib/preview-flowkit.mjs';
import {
  concept, facts, prompt, ROOT, seams, verdict,
} from './lib/preview-testkit.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const LEDGER_ID = /\b4[a-z]{1,2}\b/;
const filler = (n) => Array.from({ length: n }, (_, k) => `Soft light `
  + `falls on desk ${k} beside the monitor.`).join(' ');
const run = (s, over = {}, c = concept()) => previewOne(c,
  facts({}, { m, ...over }), s.d);

test('4qf: a prompt over the length is cut by code, keeps its palette '
  + 'and headline, and costs no round', async () => {
  const long = `${prompt()} ${filler(40)}`;
  assert.ok(long.length > 1000);
  const s = seams({ prompts: [long] });
  const f = facts({}, { m, limit: 1000 });
  const row = await previewOne(concept(), f, s.d);
  assert.equal(row.outcome, 'passed');
  assert.equal(s.calls.ask, 1, 'no rewrite for a length fault');
  assert.equal(row.rounds, 1);
  const log = fs.readFileSync(path.join(f.docs, 'concept-preview',
    'council-1', 'prompt.txt'), 'utf8');
  assert.match(log, /cut by code from \d+ to \d+ characters/);
  const cut = trimPrompt(long, concept(), targetOf(1000));
  assert.ok(cut.length <= targetOf(1000));
  assert.match(cut, /#C9A227/);
  assert.match(cut, /#10151C/);
  assert.match(cut, /The velvet harbour way/);
});

test('4qf: a prompt that cannot be cut to the target by loose '
  + 'sentences alone is still refused, never sent', async () => {
  const rules = `${prompt()} ${prompt()}`;
  const s = seams({ prompts: [rules] });
  const row = await run(s, { limit: 60 });
  assert.equal(row.outcome, 'held');
  assert.equal(s.calls.image, 0);
  assert.match(row.reasons.join(' '), /limit is 60/);
});

test('4qh: a fail has three rounds, and the writer is told the two '
  + 'worst falls in plain words, not the verdict\'s JSON', async () => {
  assert.equal(1 + REVISIONS.floor, 3);
  const bad = (round) => ({ ...verdict('back', round), falls: [
    { criterion: 'type', ours: 3, floor: 5 },
    { criterion: 'depth', ours: 1, floor: 6 },
    { criterion: 'space', ours: 4, floor: 5 }] });
  const s = seams({ verdicts: [bad(1), bad(2), verdict('pass', 3)] });
  const row = await run(s);
  assert.equal(row.outcome, 'passed');
  assert.equal(row.rounds, 3);
  assert.equal(s.calls.image, 3);
  const back = s.calls.tasks[1].split('went back. Fix every')[1];
  const items = back.split('\n').filter((l) => /^\d+\. /.test(l));
  assert.equal(items.length, 3, 'every fall is told (4za)');
  assert.match(items[0], /on depth/, 'the biggest fall first');
  assert.match(items[1], /on type/);
  assert.doesNotMatch(back, /[{}]|"criterion"/);
  assert.equal(fixOf(bad(1)).length, 3);
});

test('4qh: no money figure stops the run; at three times the estimate '
  + 'the team is told once', async () => {
  const s = seams({ verdicts: [verdict('back')] });
  const f = facts({}, { m, limits: { maxCostMicros: 1 },
    noticeMicros: 300_000, ledger: { cost: 0 } });
  const row = await previewOne(concept(), f, s.d);
  assert.equal(row.rounds, 3, 'the bounded remakes end it');
  assert.doesNotMatch(row.reasons.join(' '), /stop|spend/);
  const b = seams({ verdicts: [verdict('pass')] });
  const next = await previewOne(concept({ id: 'council-2' }), f, b.d);
  assert.equal(next.outcome, 'passed', 'the next concept goes on');
  const said = fs.readFileSync(path.join(f.docs, 'team-notice.txt'),
    'utf8').trim().split('\n');
  assert.equal(said.length, 1, 'one notice');
  assert.match(said[0], /has cost USD \d+\.\d\d so far/);
  assert.match(said[0], /estimate of USD 0\.10/);
  assert.match(said[0], /Running: concept council-1, round \d/);
});

test('4qh: a concept that crashes keeps the cost its paid calls '
  + 'made', async () => {
  const s = seams();
  s.d.floor = async () => { throw new Error('judge socket hang up'); };
  const f = facts({}, { m, ledger: { cost: 0 } });
  const row = await previewOne(concept(), f, s.d);
  assert.equal(row.outcome, 'held');
  assert.match(row.reasons.join(' '), /the call failed: judge socket/);
  assert.equal(row.costUsd, 0.12, 'the writer and the image were paid');
  assert.equal(f.ledger.cost.toFixed(2), '0.12');
});

test('4qh: the estimate gives the one-pass base the team notice '
  + 'multiplies by three', () => {
  const t = readPrices(path.join(ROOT, 'tools', 'lib', 'usage-prices.json'));
  const e = estimate(t, { writer: 'claude-sonnet-5-5', judge:
    'claude-sonnet-5-5', n: 5 });
  assert.equal(e.base, 5 * (e.writer + e.reading + e.image
    + e.judge));
});

test('4qf: the summary counts calls and cost, names every held '
  + 'concept with why, and is written beside the record', async () => {
  const s = seams({ verdicts: [verdict('back')] });
  const f = facts({}, { m, ledger: { cost: 0 } });
  const row = await previewOne(concept(), f, s.d);
  const sum = summaryOf([row], 1.5, { estimateUsd: 1, noticeAtUsd: 3 });
  assert.deepEqual(sum.calls, { writer: 3, image: 3, judge: 3 });
  assert.equal(sum.held[0].concept, 'council-1');
  assert.match(sum.held[0].reasons.join(), /fell short/);
  const file = writeSummary(f.docs, sum);
  assert.equal(path.basename(file), 'concept-preview-summary.json');
  assert.equal(read(file).costUsd, 1.5);
  assert.match(summaryLines(sum).join('\n'), /HELD council-1 after 3/);
});

test('4qf: no concept passed gives a "none passed" outcome with the '
  + 'best image and its reasons, and the step is not signed', async () => {
  const mk = (round, ours) => ({ ...verdict('back', round), falls: [
    { criterion: 'type', ours, floor: 5 }] });
  const s = seams({ verdicts: [mk(1, 1), mk(2, 4), mk(3, 2)] });
  const f = facts({}, { m });
  const row = await previewOne(concept(), f, s.d);
  const sum = summaryOf([row], 1, { estimateUsd: 1, noticeAtUsd: 3 });
  assert.equal(sum.outcome, 'none passed');
  assert.equal(sum.best.round, 2, 'the nearest to a pass, not the last');
  assert.ok(fs.existsSync(path.join(f.docs, '..', path.basename(f.docs),
    sum.best.image.replace(/^docs\//, ''))));
  assert.match(sum.best.reasons.join(), /fell short/);
  assert.match(summaryLines(sum).join('\n'), /NONE PASSED: the step is not/);
  assert.equal(sum.noticeAtUsd, 3);
});

test('4qf: through make, an all-held run writes the summary beside the '
  + 'record, says NONE PASSED and signs nothing', async () => {
  const w = await prepare('previews-summary');
  const kept = await keptOf();
  const ids = kept.filter((c) => c.status === 'approved').map((c) => c.id);
  const made = await make(w, {}, inOrder(makerSession(versioned(good(w,
    kept)))), scriptedAsk().ask);
  assert.equal(made.code, 0, made.out);
  const pv = await previewed(w, Object.fromEntries(ids.map((i) => [i,
    'held'])));
  assert.equal(pv.code, 0, pv.out);
  assert.match(pv.out, /NONE PASSED/);
  assert.ok(!read(w.file).signed.includes('concept-preview'));
  const o = read(w.file);
  const rec = o.records.findLast((r) => r.artifact === 'concept-preview');
  assert.ok(rec, pv.out);
  assert.match(pv.out, /SUMMARY concept-preview: 0 of 5 passed/);
  assert.ok(fs.existsSync(path.join(path.dirname(rec.files[0]),
    'concept-preview-summary.json')));
});

const other = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'acme-'));
  const file = path.join(dir, 'client-brief.json');
  fs.writeFileSync(file, JSON.stringify({ body: { snapshot: { website:
    'https://www.acme-bakery.ae/menu' } } }));
  return { orderId: 'acme', records: [{ artifact: 'client-brief',
    files: [file] }] };
};

test('4qf: the address bar, status words and menu come from the '
  + 'order, never from one client', () => {
  const order = other();
  const suite = { live: ['Bread'], next: [], coming: ['Cakes'] };
  const pf = previewFactsOf(order, suite);
  assert.equal(pf.domain, 'acme-bakery.ae');
  assert.deepEqual(pf.statuses, ['Live', 'Coming soon']);
  const task = writerTask({ concept: concept(), shared: 's', context: 'c',
    refs: [], limit: 4000, fix: [], pf });
  assert.match(task, /address bar reading acme-bakery\.ae/);
  assert.doesNotMatch(task, /mubinflow\.ae/i);
  const none = writerTask({ concept: concept(), shared: 's', context: 'c',
    refs: [], limit: 4000, fix: [], pf: previewFactsOf({}, undefined) });
  assert.match(none, /address bar with no address text/);
  assert.match(none, /show no status badge the facts do not give/);
  assert.doesNotMatch(none, /mubinflow\.ae|Coming soon/i);
});

test('4qf: the order\'s own facts and a menu of pages beat the brief',
() => {
  const order = { ...other(), facts: { website: 'https://shop.example.ae',
    nav: ['Shop', 'Visit'], statuses: ['Open'] } };
  const pf = previewFactsOf(order, undefined);
  assert.deepEqual([pf.domain, pf.nav, pf.statuses], ['shop.example.ae',
    ['Shop', 'Visit'], ['Open']]);
  const task = writerTask({ concept: concept(), shared: 's', context: 'c',
    refs: [], limit: 4000, fix: [], pf });
  assert.match(task, /Shop, Visit/);
  assert.match(task, /status badges use only these words: Open/);
});

test('4qj: no ledger id, and no other client\'s address, reaches a '
  + 'model in any built task or fault text', async () => {
  const order = other();
  const pf = previewFactsOf(order, undefined);
  const tasks = [writerTask({ concept: concept(), shared: 'shared',
    context: 'context', refs: ['w'], limit: 4000, fix: [], pf }),
  writerTask({ concept: concept(), shared: 'shared', context: 'context',
    refs: ['w'], limit: 4000, pf, fix: fixOf({ ...verdict('back'),
      reskin: [{ url: 'https://x.ae', reason: 'same layout' }],
      matches: [{ point: 'hero', met: false, note: 'a photo' }] }) })];
  const bad = ['', 'x \u0645 AI #C9A227 #10151C ISO 27001 certified',
    prompt('A badge: compliant.'), prompt('Smart AI.'), 'only #10151C',
    prompt('Start now.')];
  const texts = [...tasks, ...bad.flatMap((p) => promptFaults({ prompt: p,
    concept: concept(), order, suite: undefined, m, limit: 40 }))];
  assert.ok(texts.length > 8);
  for (const t of texts) {
    assert.doesNotMatch(t, LEDGER_ID, t.slice(0, 120));
    assert.doesNotMatch(t, /LEDGER/);
    assert.doesNotMatch(t, /mubinflow\.ae/i);
  }
});

test('4ty: a passed preview files a loop record: pool, steps, final hash',
  async () => {
    const s = seams({ prompts: [prompt()] });
    const f = facts({}, { m, pool: [{ id: 'website/bar', sha: 'ab' }] });
    const row = await previewOne(concept(), f, s.d);
    const rec = JSON.parse(fs.readFileSync(path.join(f.docs,
      'concept-preview', 'council-1', 'loop.json'), 'utf8'));
    assert.equal(row.outcome, 'passed');
    assert.equal(rec.status, 'final');
    assert.deepEqual(rec.pool.segments, [{ id: 'website/bar', sha: 'ab' }]);
    assert.deepEqual(rec.steps.map((x) => x.name), ['pool', 'draft',
      'review', 'adjust', 'final']);
    assert.match(rec.finalHash, /^[0-9a-f]{64}$/);
  });

test('4ty: a held preview files its record as held, nothing final',
  async () => {
    const s = seams({ prompts: [`${prompt()} ${prompt()}`] });
    const f = facts({}, { m, limit: 60 });
    await previewOne(concept(), f, s.d);
    const rec = JSON.parse(fs.readFileSync(path.join(f.docs,
      'concept-preview', 'council-1', 'loop.json'), 'utf8'));
    assert.equal(rec.status, 'held');
    assert.equal(rec.finalHash, undefined);
  });

test('4za: a prompt cut for the provider says what was left out', () => {
  const long = `Palette #112233 ink. ${filler(30)}`;
  const cut = trimPrompt(long, concept(), 200);
  const out = leftOut(long, cut);
  assert.ok(out.length > 0 && out.every((s) => !cut.includes(s)));
  assert.ok(cut.length <= 200);
});
