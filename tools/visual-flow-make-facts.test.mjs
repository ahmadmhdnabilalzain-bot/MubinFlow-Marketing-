// LEDGER 4pt (am-4, am-5): a document `make` files says what the signed
// intake's record says of the client's uploads, and nothing of the
// agent's own tools or session; revised once, then refused. An unsigned
// artifact can be made again (the old kept); a signed one cannot.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf } from './visual-flow.mjs';
import { metaFaults, META } from './lib/make-meta.mjs';
import { uploadFactsText, producedFaults } from './lib/make-facts.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, session, signs,
  submits, workdir, write, writesRead,
} from './lib/make-testkit.mjs';
import { ownSeat } from './lib/own-seat-testkit.mjs';

// These tests stand in a maker that submits faults unchecked, to prove the
// host's own gates still judge it (am-40: a real one checks first).
process.env.MAKE_TEST_UNCHECKED = '1';

register();
/** The marketing package's upload rule, for the pure checks. */
const fakeM = await import('../packages/marketing/src/marketing/index.ts');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const NAME = { 'name-ar': 'مخبز الصباح' };
const NAMES = ['logo.png', 'favicon-32.png', 'hero-1.png', 'hero-2.png',
  'menu.pdf', 'cake-1.jpg', 'cake-2.jpg', 'shop-front.jpg'];
const at = '2026-12-16T09:00:00.000Z';
const uploads = (unread = []) => NAMES.map((name) => ({ name,
  ref: `ref/${name}`, read: !unread.includes(name),
  summary: 'a picture', at }));

async function run(cmd, file, artifact, opts, ses) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch(cmd, file, artifact, opts, { read, write, needsOf,
      agents, root, session: ses });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}

/** An order with eight uploads, its business read made and signed. */
async function withRead(name, unread = []) {
  const w = workdir(name);
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, { uploads: uploads(unread) });
  const o = { 'job-number': w.job, ...NAME };
  const r = await run('make', file, 'business-read', o, inOrder(
    writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')));
  assert.equal(r.code, 0, r.out);
  return { ...w, file, o };
}

/** The brief of a maker, with `text` as what it says of the business. */
function brief(w, text, version = 1, answers = []) {
  const input = briefInput(read(w.file), 'for-review', version, answers);
  input.document.body.snapshot.business = text;
  return input;
}
const GOOD = 'A home bakery. Eight demo screens uploaded, all read.';
const out = (w, a) => path.join(w.dir, 'docs', `${a}.json`);
const made = (w) => read(w.file).records.filter((r) =>
  r.artifact === 'client-brief').map((r) => `${r.kind}:${r.round}`);

test('am-4: a wrong count of uploads is revised once, then accepted',
  async () => {
    const w = await withRead('am4count');
    const seen = [];
    const spy = (s) => ({ run: (r) => {
      seen.push(`${r.system}\n${r.first}`);
      return s.run(r);
    } });
    const b = await run('make', w.file, 'client-brief', w.o, inOrder(
      spy(submits(brief(w, 'Nine demo screens uploaded.'))),
      spy(submits(brief(w, GOOD, 2, []))),
      spy(signs('demo-bakery', 'client-brief', 'pass', 2))));
    assert.equal(b.code, 0, b.out);
    assert.match(seen[0], /8 sent, 8 read, 0 could not be read/);
    assert.match(seen[1], /you wrote .Nine demo screens. but the record has 8/);
    assert.deepEqual(made(w), ['make:1', 'make:2', 'sign-off:2']);
    assert.equal(read(out(w, 'client-brief')).envelope.version, 2);
    assert.match(read(out(w, 'client-brief')).body.snapshot.business,
      /Eight demo screens/);
  });

test('am-4: a count that stays wrong is refused, nothing is filed',
  async () => {
    const w = await withRead('am4twice');
    const before = fs.readFileSync(w.file, 'utf8');
    const b = await run('make', w.file, 'client-brief', w.o, inOrder(
      submits(brief(w, 'Nine demo screens uploaded.')),
      submits(brief(w, 'Seven screens were uploaded.', 2))));
    assert.equal(b.code, 1);
    assert.match(b.out, /REFUSED make-out-of-step: client-brief /);
    assert.match(b.out, /Seven screens/);
    assert.equal(fs.existsSync(out(w, 'client-brief')), false);
    assert.deepEqual(read(w.file).records, []);
    assert.equal(fs.readFileSync(w.file, 'utf8')
      .includes('"client-brief"'), before.includes('"client-brief"'));
  });

test('am-4: a file said to be unreadable that the record has read is '
  + 'caught; a true unread claim and "3 hero images" are not', async () => {
  const w = await withRead('am4unread');
  const bad = await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(brief(w, 'Favicon 32px PNG: Unreadable on upload.')),
    submits(brief(w, 'Favicon 32px PNG: Unreadable on upload.', 2))));
  assert.equal(bad.code, 1);
  assert.match(bad.out, /make-out-of-step: .*favicon-32.png did not read/);
  assert.match(bad.out, /but the record has it read/);
  const order = read(w.file);
  assert.deepEqual(producedFaults(fakeM, order, 'Plan 3 hero images, 2 '
    + 'per page.'), []);
  const w2 = await withRead('am4true', ['menu.pdf']);
  const o2 = read(w2.file);
  assert.deepEqual(producedFaults(fakeM, o2, 'menu.pdf could not be read; '
    + 'ask the client. Eight files uploaded.'), []);
});

test('am-5: talk of the agent\'s tools or session is revised once, '
  + 'then refused', async () => {
  const w = await withRead('am5');
  const talk = 'I could not call the update, because it isn\'t '
    + 'available in this session. A home bakery.';
  const ok = await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(brief(w, talk)), submits(brief(w, GOOD, 2)),
    signs('demo-bakery', 'client-brief', 'pass', 2)));
  assert.equal(ok.code, 0, ok.out);
  assert.doesNotMatch(fs.readFileSync(out(w, 'client-brief'), 'utf8'),
    /this session/);
  const w2 = await withRead('am5twice');
  const bad = await run('make', w2.file, 'client-brief', w2.o, inOrder(
    submits(brief(w2, talk)), submits(brief(w2, talk, 2))));
  assert.equal(bad.code, 1);
  assert.match(bad.out, /REFUSED make-out-of-step: .*your tools or session/);
  assert.equal(fs.existsSync(out(w2, 'client-brief')), false);
});

test('am-5: the business read is checked the same way, and a read '
  + 'with talk of tools is revised once', async () => {
  const w = workdir('am5read');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, { uploads: uploads() });
  const o = { 'job-number': w.job, ...NAME };
  const talk = 'I could not call `task_update` in this session.\n\n'
    + readText();
  const r = await run('make', file, 'business-read', o, inOrder(
    writesRead(talk), writesRead(readText()),
    says('VERDICT: approved\nSCORE: 95/100\nGrounded.')));
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(fs.readFileSync(read(file).businessRead.file, 'utf8'),
    /task_update/);
  const w2 = workdir('am5read2');
  process.env.MF_JOBS_ROOT = w2.jobs;
  const f2 = openOrder(w2.dir, { uploads: uploads() });
  const bad = await run('make', f2, 'business-read', { 'job-number': w2.job,
    ...NAME }, inOrder(writesRead(talk), writesRead(talk)));
  assert.match(bad.out, /REFUSED make-out-of-step: business-read /);
  assert.equal(read(f2).businessRead, undefined);
});

test('am-5: the patterns of talk about tools and the session, in one '
  + 'place: what they catch and what they leave', () => {
  const caught = ['I could not call `task_update`.', 'Use artifact_submit.',
    'It is not available in this session.', 'As an AI, I cannot say.',
    'The tool call failed.', 'I apologise for the error.',
    'The tool isn\'t available to me.', 'I couldn\'t read the page.'];
  for (const t of caught) {
    assert.ok(metaFaults(t).length > 0, `not caught: ${t}`);
  }
  const left = ['Custom cakes by WhatsApp.', 'An ad_hoc plan for Ramadan.',
    'The session with the owner is on Monday.',
    'Tools used by the client: WhatsApp.',
    'The domain is not available yet.'];
  for (const t of left) assert.deepEqual(metaFaults(t), [], t);
  assert.ok(META.length >= 6);
});

test('am-4: the facts the agents are given say what was sent and read',
  () => {
    const t = uploadFactsText([{ name: 'a.png', read: true },
      { name: 'b.pdf', read: false }]);
    assert.match(t, /2 sent, 1 read, 1 could not be read/);
    assert.match(t, /a\.png \(read\); b\.pdf \(NOT read\)/);
    assert.match(uploadFactsText([]), /no files/);
  });

test('a brief not yet signed off is made again: the old document and '
  + 'records are kept, the order logs it', async () => {
  const w = await withRead('remake');
  const first = await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(brief(w, GOOD)), signs('demo-bakery', 'client-brief')));
  assert.equal(first.code, 0, first.out);
  const old = fs.readFileSync(out(w, 'client-brief'), 'utf8');
  const again = await run('make', w.file, 'client-brief', { ...w.o,
    again: 'the director asked for another' }, inOrder(
    submits(brief(w, `${GOOD} Again.`, 2, [])),
    signs('demo-bakery', 'client-brief', 'pass', 2)));
  assert.equal(again.code, 0, again.out);
  const order = read(w.file);
  assert.equal(read(out(w, 'client-brief')).envelope.version, 2);
  assert.deepEqual(order.awaiting.map((a) => a.version), [2]);
  assert.deepEqual(made(w), ['make:1', 'sign-off:1']);
  assert.equal(order.remakes.length, 1);
  assert.equal(order.remakes[0].artifact, 'client-brief');
  assert.equal(fs.readFileSync(order.remakes[0].doc, 'utf8'), old);
  const kept = read(order.remakes[0].records);
  assert.equal(kept.records.length, 2);
  assert.match(order.remakes[0].doc, /superseded/);
  assert.equal(order.remakes[0].why, 'the director asked for another');
});

/** A brief made and waiting; a session that fails if it is ever run. */
const waiting = async (name) => {
  const w = await withRead(name);
  await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(brief(w, GOOD)), signs('demo-bakery', 'client-brief')));
  return w;
};
const none = inOrder(session(async () => { throw new Error('no run'); }));

test('a waiting brief run again with nothing changed buys nothing',
  async () => {
    const w = await waiting('waits');
    const before = fs.readFileSync(w.file, 'utf8');
    const again = await run('make', w.file, 'client-brief', w.o, none);
    assert.equal(again.code, 0, again.out);
    assert.match(again.out, /client-brief waits for the client/);
    assert.equal(fs.readFileSync(w.file, 'utf8'), before);
  });

test('a waiting brief is made again when what it was made from changed',
  async () => {
    const w = await waiting('changed');
    const order = read(w.file);
    order.orderVersion = (order.orderVersion ?? 1) + 1;
    fs.writeFileSync(w.file, JSON.stringify(order));
    const again = await run('make', w.file, 'client-brief', w.o, inOrder(
      submits(brief(w, `${GOOD} Changed.`, 2, [])),
      signs('demo-bakery', 'client-brief', 'pass', 2)));
    assert.equal(again.code, 0, again.out);
    assert.deepEqual(read(w.file).awaiting.map((a) => a.version), [2]);
  });

test('--again with no why is refused', async () => {
  const w = await waiting('nowhy');
  for (const why of [true, '  ']) {
    const again = await run('make', w.file, 'client-brief',
      { ...w.o, again: why }, none);
    assert.equal(again.code, 1);
    assert.match(again.out, /REFUSED again-empty/);
  }
});

test('a brief signed off is not made again', async () => {
  const w = await withRead('noremake');
  await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(brief(w, GOOD)), signs('demo-bakery', 'client-brief')));
  const ok = await run('signoff', w.file, 'client-brief',
    { ...ownSeat(w.file), typed: 'Confirmed' });
  assert.equal(ok.code, 0, ok.out);
  const before = fs.readFileSync(w.file, 'utf8');
  const again = await run('make', w.file, 'client-brief', w.o,
    inOrder(session(async () => { throw new Error('no run'); })));
  assert.equal(again.code, 1);
  assert.match(again.out, /REFUSED make-exists: client-brief is already /);
  assert.match(again.out, /signed off for this order/);
  assert.equal(fs.readFileSync(w.file, 'utf8'), before);
});

