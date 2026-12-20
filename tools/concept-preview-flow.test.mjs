// The concept preview in the coded flow (LEDGER 4qf, 4qg, 4qh): `make
// concept-preview` through the real command, then `show` and `go`. The
// writer, the image call and the judge are fakes; the order, the gates
// of the flow, the sheet and the go are the real ones.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { nextStep } from './lib/brand-source.mjs';
import { goCommand, showCommand } from './lib/concept-show.mjs';
import { needsOf, refusals } from './visual-flow.mjs';
import { inOrder, read, write } from './lib/make-testkit.mjs';
import {
  good, keptOf, make, prepare, run, versioned,
} from './lib/concept-flow-kit.mjs';
import { makerSession, scriptedAsk } from './lib/concept-testkit.mjs';
import { previewed } from './lib/preview-flowkit.mjs';
import { PNG, verdict } from './lib/preview-testkit.mjs';
import {
  jobDir, nowUae, usageContext, writeOrderId,
} from './lib/usage.mjs';
import { assertJudgingOpen } from './lib/judging-hold.mjs';

const deps = { read, write, needsOf, refusals };
const quiet = (fn) => {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try { fn(); } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
};
const said = { by: 'Ahmad', said: 'Go ahead.' };
const RULE = { cap: 'none', until: 'order-finished', by: 'Ahmad',
  said: 'No cap until the order is finished.', date: '2026-12-19' };
const AR_MSG = '\u0643\u0644 \u0635\u0641\u062d\u0629 \u0645\u0628\u0646\u064a'
  + '\u0629 \u0628\u0647\u062f\u0648\u0621';

/** An order with the concepts filed, the screens and the wordmark on
 * disk: { w, ids, shots, wordmark }. */
async function filed(name) {
  const w = await prepare(name);
  const kept = await keptOf();
  const ids = kept.filter((c) => c.status === 'approved').map((c) => c.id);
  const made = await make(w, {}, inOrder(makerSession(versioned(good(w,
    kept)))), scriptedAsk().ask);
  assert.equal(made.code, 0, made.out);
  const shots = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
  for (const n of [1, 2, 3, 4, 5]) {
    fs.writeFileSync(path.join(shots, `screen-${n}.png`), PNG);
  }
  const wordmark = path.join(shots, 'wordmark.png');
  fs.writeFileSync(wordmark, PNG);
  return { w, ids, shots, wordmark, kept };
}

/** Fakes of the three seams: a writer that obeys the gates, an image,
 * and a judge that answers `table[concept id]` ('pass' or 'fail'). */
function fakes(ids, table = {}) {
  const seen = { ask: 0, image: 0, floor: 0, subjects: [] };
  const tag = { current: '' };
  return { seen, ask: async ({ task }) => {
    seen.ask += 1;
    const hex = /Palette hex values to name: (.*)/.exec(task)[1];
    return { text: `A 16:9 desktop shot, header and hero, with `
      + `a language switch EN / AR and a hero in ${hex}.`, costUsd: 0.05 };
  }, image: async () => {
    seen.image += 1;
    return { png: PNG, costUsd: 0.07 };
  }, floor: async (a) => {
    seen.floor += 1;
    seen.subjects.push(a.subject);
    tag.current = a.subject;
    const fail = (table[a.subject] ?? 'pass') === 'fail';
    return { ...(fail ? verdict('back', a.round) : verdict('pass',
      a.round)), round: a.round, outcome: fail ? (a.round < 2 ? 'back'
      : 'held') : 'pass' };
  }, ids };
}

const realMake = (f, k, extra = {}) => run('make', f.w.file,
  'concept-preview', { ...f.w.o, model: 'claude-sonnet-5-5',
    'screens-dir': f.shots }, { ask: k.ask, image: k.image, floor: k.floor,
  wordmark: f.wordmark, ...extra });

test('4qf: five concepts give five PNGs, five prompts and five '
  + 'verdicts through the real make command', async () => {
  const f = await filed('previews-five');
  const k = fakes(f.ids);
  const pv = await realMake(f, k);
  assert.equal(pv.code, 0, pv.out);
  assert.match(pv.out, /ESTIMATE concept-preview .*5 concepts at worst/);
  assert.match(pv.out, /5 of 5 passed/);
  assert.deepEqual([k.seen.ask, k.seen.image, k.seen.floor], [5, 5, 5]);
  const order = read(f.w.file);
  assert.ok(order.signed.includes('concept-preview'));
  const rec = order.records.findLast((r) => r.artifact === 'concept-preview');
  assert.equal(rec.role, 'generation-specialist');
  const doc = read(rec.files[0]);
  const dir = path.dirname(rec.files[0]);
  assert.equal(doc.body.previews.length, 5);
  for (const row of doc.body.previews) {
    const at = path.join(dir, 'concept-preview', row.concept);
    assert.ok(fs.readFileSync(path.join(at, 'preview.png')).equals(PNG));
    assert.match(fs.readFileSync(path.join(at, 'prompt.txt'), 'utf8'),
      /=== round 1, attempt 1 ===\nA 16:9 desktop/);
    assert.equal(read(path.join(at, 'verdict.json')).length, 1);
    assert.equal(row.outcome, 'passed');
    assert.equal(row.image, `docs/concept-preview/${row.concept}/`
      + 'preview.png');
  }
});

const nap = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fakes whose every seam takes `ms`; the image seam answers the later
 * concepts sooner, so the concepts finish in reverse order. */
function slow(ids, ms) {
  const k = fakes(ids);
  const { ask, floor } = k;
  let n = 0;
  k.ask = async (a) => { await nap(ms); return ask(a); };
  k.image = async () => {
    const at = n++;
    await nap(ms + (ids.length - at) * 20);
    return { png: PNG, costUsd: 0.07 };
  };
  k.floor = async (a) => { await nap(ms); return floor(a); };
  return k;
}

test('speed: concepts run concurrently, finish in about one '
  + 'concept\'s time, keep their rows in order and print progress',
async () => {
  const f = await filed('previews-speed');
  const k = slow(f.ids, 300);
  const t0 = Date.now();
  const pv = await realMake(f, k);
  const took = Date.now() - t0;
  assert.equal(pv.code, 0, pv.out);
  // One concept alone takes about 0.9 s here; five in turn took 4.5 s.
  assert.ok(took < 2500, `took ${took} ms`);
  assert.equal(pv.out.match(/\[\d\/5\] council-\d/g).length, 5);
  assert.match(pv.out, /\[5\/5\]/);
  const order = read(f.w.file);
  const rec = order.records.findLast((r) => r.artifact === 'concept-preview');
  assert.deepEqual(read(rec.files[0]).body.previews.map((r) => r.concept),
    f.ids);
  const done = [...pv.out.matchAll(/\[\d\/5\] (\S+):/g)].map((m) => m[1]);
  assert.notDeepEqual(done, f.ids, 'they finished in another order');
});

test('speed: concurrency 1 runs the concepts one after another',
async () => {
  const f = await filed('previews-serial');
  const k = slow(f.ids, 40);
  const t0 = Date.now();
  const pv = await realMake(f, k, { concurrency: 1 });
  assert.equal(pv.code, 0, pv.out);
  assert.ok(Date.now() - t0 >= 5 * 3 * 40, 'one at a time');
});

test('speed: the spend rule counts every concept together and stops '
  + 'the run', async () => {
  const f = await filed('previews-spend');
  const k = slow(f.ids, 30);
  const pv = await realMake(f, k, { limits: { maxCostMicros: 500_000 } });
  assert.equal(pv.code, 0, pv.out);
  // No concept alone costs 0.5; the five together do.
  assert.ok(k.seen.floor < 5, `${k.seen.floor} judged`);
  const order = read(f.w.file);
  const rec = order.records.findLast((r) => r.artifact === 'concept-preview');
  const rows = read(rec.files[0]).body.previews;
  assert.equal(rows.length, 5);
  assert.ok(rows.some((r) => r.outcome === 'held' && r.reasons.some((x) =>
    /spend rule/.test(x))));
});

test('4qf: one concept the judge fails twice is held and the other '
  + 'four pass; show lists the PNGs, the English headlines and the '
  + 'Arabic as text; go refuses the held one', async () => {
  const f = await filed('previews-held');
  const doc0 = read(read(f.w.file).records.findLast((r) => r.artifact
    === 'website-concept').files[0]);
  const rec0 = read(f.w.file).records.findLast((r) => r.artifact
    === 'website-concept').files[0];
  doc0.body.landingConcepts.find((c) => c.id === f.ids[1]).message = AR_MSG;
  write(rec0, doc0);
  const held = f.ids[0];
  const k = fakes(f.ids, { [held]: 'fail' });
  const pv = await realMake(f, k);
  assert.equal(pv.code, 0, pv.out);
  assert.match(pv.out, /4 of 5 passed/);
  assert.equal(k.seen.image, 7, 'two remakes of the held concept');
  const order = read(f.w.file);
  assert.equal(nextStep(order, true, (x) => read(x)).step, 'owner-go');
  const sheet = quiet(() => showCommand(f.w.file, deps));
  assert.equal(sheet.code, 0, sheet.out);
  assert.match(sheet.out, /Previews that passed the floor gate/);
  assert.match(sheet.out, new RegExp(`${f.ids[1]}: .*\\n {4}image: docs/`
    + `concept-preview/${f.ids[1]}/preview\\.png\\n {4}Arabic headlines: `
    + AR_MSG));
  assert.match(sheet.out, /Held, not shown:/);
  assert.doesNotMatch(sheet.out, new RegExp(`${held}/preview`));
  assert.match(quiet(() => goCommand(f.w.file, said, deps)).out,
    /not every preview passed/);
  assert.match(quiet(() => goCommand(f.w.file, { ...said, concept: held },
    deps)).out, new RegExp(`preview of ${held} did not pass`));
});

test('4qh: go records the chosen concept, its preview image, its '
  + 'fingerprint and its last prompt in the order', async () => {
  const f = await filed('previews-go');
  const k = fakes(f.ids);
  assert.equal((await realMake(f, k)).code, 0);
  assert.equal(quiet(() => showCommand(f.w.file, deps)).code, 0);
  const lost = read(f.w.file).records.findLast((r) => r.artifact
    === 'concept-preview').files[0];
  const gone = path.join(path.dirname(lost), 'concept-preview', f.ids[3],
    'prompt.txt');
  const kept = fs.readFileSync(gone);
  fs.rmSync(gone);
  assert.match(quiet(() => goCommand(f.w.file, { ...said, concept:
    f.ids[3] }, deps)).out, /prompt file of .* is not on disk/);
  fs.writeFileSync(gone, kept);
  const pick = quiet(() => goCommand(f.w.file, { ...said, concept: f.ids[2] },
    deps));
  assert.equal(pick.code, 0, pick.out);
  const order = read(f.w.file);
  assert.equal(order.ownerGo.chosen.length, 1);
  const [one] = order.ownerGo.chosen;
  assert.equal(one.concept, f.ids[2]);
  assert.equal(one.image, `docs/concept-preview/${f.ids[2]}/preview.png`);
  assert.match(one.fingerprint, /^[0-9a-f]{10,16}$/);
  assert.match(one.prompt, /^A 16:9 desktop shot/);
  assert.doesNotMatch(one.prompt, /===/);
  const go = read(order.records.at(-1).files[0]).body.conceptReview.ownerGo;
  assert.deepEqual(go.chosen, [f.ids[2]]);
  assert.deepEqual(go.previews, order.ownerGo.chosen);
});

test('4qf: no preview, no owner-go; every concept held still files '
  + 'the record but nothing is signed or chosen', async () => {
  const w = await prepare('previews-none');
  const kept = await keptOf();
  const ids = kept.filter((c) => c.status === 'approved').map((c) => c.id);
  const made = await make(w, {}, inOrder(makerSession(versioned(good(w,
    kept)))), scriptedAsk().ask);
  assert.equal(made.code, 0, made.out);
  assert.equal(nextStep(read(w.file), true, (x) => read(x)).step,
    'concept-preview');
  assert.match(quiet(() => showCommand(w.file, deps)).out,
    /no concept preview stands/);
  assert.match(quiet(() => goCommand(w.file, said, deps)).out,
    /no concept preview stands/);
  const pv = await previewed(w, Object.fromEntries(ids.map((i) => [i,
    'held'])));
  assert.equal(pv.code, 0, pv.out);
  assert.match(pv.out, /0 of 5 passed/);
  assert.ok(!read(w.file).signed.includes('concept-preview'));
  assert.match(quiet(() => goCommand(w.file, { ...said, concept: ids[0] },
    deps)).out, /did not pass/);
});

test('4qf: make concept-preview refuses before the concept is filed',
async () => {
  const w = await prepare('previews-early');
  const r = await run('make', w.file, 'concept-preview', { ...w.o,
    model: 'claude-sonnet-5-5' }, {});
  assert.notEqual(r.code, 0);
  assert.match(r.out, /REFUSED/);
  assert.ok(fs.existsSync(w.file));
});

test('4qf: --preflight checks the screens, the wordmark and the seats, '
  + 'and makes no writer, image or judge call', async () => {
  const f = await filed('previews-pre');
  const k = fakes(f.ids);
  const never = (name) => async () => { k.seen[name] += 1; };
  fs.rmSync(path.join(f.shots, 'screen-3.png'));
  const owned = read(f.w.file);
  owned.spend = RULE;
  write(f.w.file, owned);
  const r = await run('make', f.w.file, 'concept-preview', { ...f.w.o,
    model: 'claude-sonnet-5-5', preflight: true, 'screens-dir': f.shots },
  { ask: never('ask'), image: never('image'), floor: never('floor'),
    previewOne: never('floor'), wordmark: f.wordmark });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual([k.seen.ask, k.seen.image, k.seen.floor], [0, 0, 0]);
  assert.match(r.out, new RegExp(`${f.ids[0]}: ready \\(screens: 1, logo: `
    + 'wordmark\\.png\\)'));
  assert.match(r.out, /no file for the screen screen-3/);
  assert.match(r.out, /PREFLIGHT concept-preview: 4 of 5 ready; no model/);
  assert.match(r.out, /no image call, no judge call/);
  assert.doesNotMatch(r.out, /ESTIMATE/);
  assert.ok(!read(f.w.file).records.some((x) => x.artifact
    === 'concept-preview'));
  const bare = await run('make', f.w.file, 'concept-preview', { ...f.w.o,
    model: 'claude-sonnet-5-5', preflight: true, 'screens-dir': f.shots },
  { wordmark: null });
  assert.match(bare.out, /the logo file logo\.svg the concept names/);
});

test('am-32: preflight holds every concept when the gateway would '
  + 'refuse, and passes with the no-cap rule', async () => {
  const f = await filed('previews-gateway');
  const pre = () => run('make', f.w.file, 'concept-preview', { ...f.w.o,
    model: 'claude-sonnet-5-5', preflight: true, 'screens-dir': f.shots },
  { wordmark: f.wordmark });
  const held = await pre();
  assert.match(held.out, /the gateway would refuse the image call: .*no cap/);
  assert.match(held.out, /PREFLIGHT concept-preview: 0 of 5 ready/);
  const order = read(f.w.file);
  order.spend = RULE;
  write(f.w.file, order);
  const ok = await pre();
  assert.match(ok.out, /PREFLIGHT concept-preview: 5 of 5 ready/);
});

test('am-34: RECORDED and the record count every usage line of the '
  + 'run, the prompt calls included', async () => {
  const f = await filed('previews-money');
  const order = read(f.w.file);
  order.spend = RULE;
  write(f.w.file, order);
  const k = fakes(f.ids);
  const dir = jobDir(f.w.jobs, f.w.o['job-number']);
  const ask = async (a) => {
    fs.appendFileSync(path.join(dir, 'usage.jsonl'), `${JSON.stringify({
      at: nowUae(), job: f.w.o['job-number'], step: 'concept-preview',
      provider: 'anthropic', outcome: 'ok', costUsd: 0.44 })}\n`);
    return k.ask(a);
  };
  const pv = await realMake(f, { ...k, ask });
  assert.equal(pv.code, 0, pv.out);
  assert.match(pv.out, /RECORDED concept-preview .*\(USD 2\.2000\)/);
  const rec = read(f.w.file).records.findLast((r) => r.artifact
    === 'concept-preview');
  assert.equal(rec.costUsd, 2.2);
  assert.equal(read(rec.files[0]).body.costUsd, 2.2);
});

/** Runs `fn` with MF_JUDGING_HOLD_FILE a held file; `allow` the order. */
async function withHold(order, allow, fn) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hold-')),
    'hold.json');
  const entry = { order, lifted_by: 'owner', date: '2026-12-18',
    ledger: '4pq' };
  fs.writeFileSync(file, JSON.stringify({ held: true, needs: [],
    allow: allow ? [entry] : [] }));
  const was = process.env.MF_JUDGING_HOLD_FILE;
  process.env.MF_JUDGING_HOLD_FILE = file;
  try { return await fn(); } finally {
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
  }
}

test('am-35: the judge seat runs inside the run\'s usage context, so '
  + 'the judging hold finds the order', async () => {
  const f = await filed('previews-judge-order');
  const order = read(f.w.file);
  order.spend = RULE;
  write(f.w.file, order);
  writeOrderId(jobDir(f.w.jobs, f.w.o['job-number']), order.orderId);
  const k = fakes(f.ids);
  const seen = [];
  const floorGate = async () => {
    seen.push(usageContext().step);
    assertJudgingOpen('the picture judge');
    return verdict('pass', 1);
  };
  const pv = await withHold(order.orderId, true, () => realMake(f, k,
    { floor: undefined, floorGate }));
  assert.equal(seen.length, 5, pv.out);
  assert.deepEqual([...new Set(seen)], ['concept-preview']);
  assert.doesNotMatch(pv.out, /judging is held/);
});

test('am-36: preflight holds every concept while judging is held for '
  + 'the order, and passes once the owner lifted it', async () => {
  const f = await filed('previews-hold');
  const order = read(f.w.file);
  order.spend = RULE;
  write(f.w.file, order);
  writeOrderId(jobDir(f.w.jobs, f.w.o['job-number']), order.orderId);
  const pre = () => run('make', f.w.file, 'concept-preview', { ...f.w.o,
    model: 'claude-sonnet-5-5', preflight: true, 'screens-dir': f.shots },
  { wordmark: f.wordmark });
  const held = await withHold(order.orderId, false, pre);
  assert.match(held.out, /judging is held for this order \(4oj, 4ok\)/);
  assert.match(held.out, /PREFLIGHT concept-preview: 0 of 5 ready/);
  const ok = await withHold(order.orderId, true, pre);
  assert.match(ok.out, /PREFLIGHT concept-preview: 5 of 5 ready/);
});
