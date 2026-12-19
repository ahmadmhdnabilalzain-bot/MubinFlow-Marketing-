// The concept preview in the coded flow (LEDGER 4qe): `make
// concept-preview` through the real command, then `show` and `go`.
// The maker and judge of each concept are a fake; the order, the gates
// of the flow, the sheet and the go are the real ones.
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

test('4qe: no preview, no owner-go: show and go refuse until `make '
  + 'concept-preview`; then only a passed concept can be chosen',
async () => {
  const w = await prepare('previews');
  const kept = await keptOf();
  const ids = kept.filter((c) => c.status === 'approved').map((c) => c.id);
  const one = versioned(good(w, kept));
  const made = await make(w, {}, inOrder(makerSession(one)),
    scriptedAsk().ask);
  assert.equal(made.code, 0, made.out);
  assert.equal(nextStep(read(w.file), true, (f) => read(f)).step,
    'concept-preview');
  const said = { by: 'Ahmad', said: 'Go ahead.' };
  assert.match(quiet(() => showCommand(w.file, deps)).out,
    /no concept preview stands/);
  assert.match(quiet(() => goCommand(w.file, said, deps)).out,
    /no concept preview stands/);

  const held = ids[0];
  const pv = await previewed(w, { [held]: 'held' });
  assert.equal(pv.code, 0, pv.out);
  assert.match(pv.out, /4 of 5 passed/);
  const order = read(w.file);
  assert.ok(order.signed.includes('concept-preview'));
  const rec = order.records.findLast((r) => r.artifact === 'concept-preview');
  const doc = read(rec.files[0]);
  assert.equal(doc.body.previews.length, 5);
  assert.equal(doc.body.previews.find((p) => p.concept === held).outcome,
    'held');
  assert.equal(nextStep(order, true, (f) => read(f)).step, 'owner-go');

  const sheet = quiet(() => showCommand(w.file, deps));
  assert.equal(sheet.code, 0, sheet.out);
  assert.match(sheet.out, /Previews that passed the floor gate/);
  assert.match(sheet.out, /Held, not shown:/);
  assert.doesNotMatch(sheet.out, new RegExp(`${held}/capture`));
  const all = quiet(() => goCommand(w.file, said, deps));
  assert.match(all.out, /not every preview passed/);
  const bad = quiet(() => goCommand(w.file, { ...said, concept: held },
    deps));
  assert.match(bad.out, new RegExp(`preview of ${held} did not pass`));
  const pick = quiet(() => goCommand(w.file, { ...said,
    concept: ids[1] }, deps));
  assert.equal(pick.code, 0, pick.out);
  const done = read(w.file);
  assert.equal(done.ownerGo, true);
  const go = read(done.records.at(-1).files[0]).body.conceptReview.ownerGo;
  assert.deepEqual(go.chosen, [ids[1]]);
});

test('4qe: every concept held still files the record, so the run '
  + 'does not stop (4mq), but nothing is signed or chosen', async () => {
  const w = await prepare('previews-held');
  const kept = await keptOf();
  const ids = kept.filter((c) => c.status === 'approved').map((c) => c.id);
  const one = versioned(good(w, kept));
  const made = await make(w, {}, inOrder(makerSession(one)),
    scriptedAsk().ask);
  assert.equal(made.code, 0, made.out);
  const pv = await previewed(w, Object.fromEntries(ids.map((i) => [i,
    'held'])));
  assert.equal(pv.code, 0, pv.out);
  assert.match(pv.out, /0 of 5 passed/);
  assert.ok(!read(w.file).signed.includes('concept-preview'));
  const g = quiet(() => goCommand(w.file, { by: 'Ahmad', said: 'Go.',
    concept: ids[0] }, deps));
  assert.match(g.out, /did not pass/);
});

test('4qe: make concept-preview refuses before the concept is filed '
  + 'and is the same command for a remake', async () => {
  const w = await prepare('previews-early');
  const r = await run('make', w.file, 'concept-preview', { ...w.o,
    model: 'claude-sonnet-5-5' }, {});
  assert.notEqual(r.code, 0);
  assert.match(r.out, /REFUSED/);
  assert.ok(fs.existsSync(w.file));
});

test('4qe: --preflight reads every concept, fetches its faces and '
  + 'prints ready or each reason, with no maker, judge or capture call',
async () => {
  const w = await prepare('previews-pre');
  const kept = await keptOf();
  const one = versioned(good(w, kept));
  const made = await make(w, {}, inOrder(makerSession(one)),
    scriptedAsk().ask);
  assert.equal(made.code, 0, made.out);
  const five = kept.filter((c) => c.status === 'approved');
  five[1].type.families = 'Manrope for text, Papyrus for headlines';
  const doc = read(read(w.file).records.findLast((r) =>
    r.artifact === 'website-concept').files[0]);
  const fam = (c) => doc.body.landingConcepts.find((x) => x.id === c.id);
  fam(five[0]).type.families = 'Newsreader and Manrope';
  fam(five[1]).type.families = five[1].type.families;
  write(read(w.file).records.findLast((r) => r.artifact
    === 'website-concept').files[0], doc);
  const shots = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
  for (const n of [1, 2, 3, 4, 5]) {
    fs.writeFileSync(path.join(shots, `screen-${n}.png`), `bytes ${n}`);
  }
  five[2].screenIds = [];
  const calls = [];
  const never = (name) => async () => { calls.push(name); };
  const fetched = [];
  const r = await run('make', w.file, 'concept-preview', { ...w.o,
    model: 'claude-sonnet-5-5', preflight: true,
    'screens-dir': shots }, {
    ask: never('ask'), floor: never('floor'), capture: never('capture'),
    serve: never('serve'), probe: never('probe'),
    fetchFont: async (url) => {
      fetched.push(url);
      if (/metadata\/fonts/.test(url)) return { status: 200, body:
        Buffer.from(JSON.stringify({ familyMetadataList: [
          'Newsreader', 'Manrope', 'Papyrus'].map((family) => ({
          family })) })) };
      if (/Papyrus/.test(url)) return { status: 404, body: Buffer.from('') };
      return /googleapis/.test(url) ? { status: 200, body: Buffer.from(
        '/* latin */\n@font-face{font-family:x;font-weight:400;src:'
        + 'url(https://fonts.gstatic.com/a.woff2) format(\'woff2\');}')
      } : { status: 200, body: Buffer.from('bytes') };
    } });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(calls, []);
  assert.ok(fetched.length > 0);
  assert.match(r.out, new RegExp(
    `${five[0].id}: ready \\(fonts: Newsreader, Manrope\\)`));
  assert.match(r.out, /Papyrus" \(answer 404\)/);
  assert.match(r.out, /PREFLIGHT concept-preview: \d of 5 ready; no model/);
  const order = read(w.file);
  assert.ok(!order.records.some((x) => x.artifact === 'concept-preview'));
});
