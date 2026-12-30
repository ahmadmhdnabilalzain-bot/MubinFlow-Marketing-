// A file that is cut, emptied, gone or unreadable is never an answer: it
// is said aloud and the step or the delivery is held, with one row.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { canHoldTalk, talkFiles } from './lib/talk-files.mjs';
import { folderTalkProblems, orderTalkProblems } from './lib/talk-gate.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { signedProblems } from './lib/concept-signed.mjs';
import { briefAmended } from './lib/make-rules.mjs';
import { holdFor, unreadFaults } from './lib/needed-file.mjs';
import { wholeOfferGate } from './lib/gate-rules-concept.mjs';
import { CARD_GATES } from './lib/gate-rules-card.mjs';
import { ownerSign, ownerView } from './lib/owner-sign.mjs';
import { lockRun, unlockRun } from './lib/run-lock.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'failed-'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof text === 'string' ? text
    : JSON.stringify(text));
  return file;
};
const open = { id: 't1', asker: 'copywriter', to: 'web-developer',
  state: 'open', turns: [] };
const done = { ...open, state: 'confirmed' };
const rows = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const loop = (file) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.symlinkSync(path.basename(file), file);
};

/** The four ways a file fails, on a whole `value`. */
const BROKEN = {
  cut: (f, v) => {
    const text = JSON.stringify(v);
    return put(f, text.slice(0, Math.ceil(text.length / 2)));
  },
  emptied: (f) => put(f, ''),
  unreadable: (f) => loop(f),
};
const NAMES = ['talks-card1.json', 'talks.json', 'a.talks.json',
  'talk-arabic-gate-1.json', 'p1-bar.json', 'p1.loop.json', 'record.json'];

for (const [how, breakIt] of Object.entries(BROKEN)) {
  test(`a talk file or record that is ${how} holds, with one row`, () => {
    for (const name of NAMES) {
      const dir = temp();
      breakIt(path.join(dir, name), [open]);
      assert.match(folderTalkProblems(dir)[0], /cannot be read/, name);
      folderTalkProblems(dir);
      const made = rows(path.join(dir, 'held.json'));
      assert.deepEqual(made.map((r) => r.matter), [name]);
    }
  });
}

test('the sweep reads what the gate reads and files the same row', () => {
  const dir = temp();
  const file = put(path.join(dir, 'order.json'), { jobNumber: 'J' });
  put(path.join(dir, 'p1.loop.json'), '{"records":[{"ta');
  sweepHeld(file, 'J');
  folderTalkProblems(dir);
  const held = rows(file).approvals.map((r) => r.matter);
  assert.deepEqual(held, ['p1.loop.json']);
});

test('the hold ends by itself once the file reads again', () => {
  const dir = temp();
  const file = put(path.join(dir, 'talks.json'), '[{');
  assert.match(folderTalkProblems(dir)[0], /talks\.json/);
  folderTalkProblems(dir);
  assert.equal(rows(path.join(dir, 'held.json')).length, 1);
  put(file, [done]);
  assert.deepEqual(folderTalkProblems(dir), []);
  assert.deepEqual(rows(path.join(dir, 'held.json')), []);
});

test('a file being written is read once more before it holds', async () => {
  const dir = temp();
  const file = path.join(dir, 'talks.json');
  const writer = spawn(process.execPath, ['-e', `const fs = require('fs');
    fs.writeFileSync(process.argv[1], '[{'); console.log('cut');
    setTimeout(() => fs.writeFileSync(process.argv[1], '[]'), 60);`, file]);
  await new Promise((ready) => writer.stdout.once('data', ready));
  assert.deepEqual(folderTalkProblems(dir), []);
  assert.equal(fs.existsSync(path.join(dir, 'held.json')), false);
});

test('every sound order folder we keep reads whole: no hold', () => {
  for (const kept of ['../jobs/', 'fixtures/']) {
    const dir = fileURLToPath(new URL(kept, import.meta.url));
    const bad = talkFiles(dir).filter((f) => f.why !== undefined);
    assert.deepEqual(bad.map((f) => f.file), [], kept);
  }
});

test('every writer of turns writes a name the gate knows', () => {
  const lib = new URL('lib/', import.meta.url);
  const found = [];
  for (const n of fs.readdirSync(lib, { recursive: true })) {
    if (!String(n).endsWith('.mjs') || /test|standin/.test(n)) continue;
    const src = fs.readFileSync(new URL(String(n), lib), 'utf8');
    for (const m of src.matchAll(/(talksAt|fileTalks|keepJson)\(/g)) {
      const call = src.slice(m.index, m.index + 160).split(';')[0];
      for (const [, f] of call.matchAll(/['`]([^'`/]*\.[a-z]+)['`]/g)) {
        if (!f.endsWith('.mjs')) found.push([String(n), f]);
      }
    }
    const made = /['`]([^'`/]*talk[^'`/]*\.[a-z]+)['`]/g;
    for (const [, f] of src.matchAll(made)) {
      if (!/\.(mjs|md|ts)$/.test(f)) found.push([String(n), f]);
    }
  }
  assert.ok(found.length > 20, `only ${found.length} writers found`);
  assert.deepEqual(found.filter(([, f]) => !canHoldTalk(f)), []);
});

/** A jobs root with one folder of order `o1` under client C-0001. */
function jobs(extra = {}) {
  const root = temp();
  const base = path.join(root, 'clients', 'C-0001', 'jobs');
  const job = path.join(base, 'C-0001-J1');
  put(path.join(job, 'order-file', 'order-id.json'), { orderId: 'o1' });
  const order = { orderId: 'o1', client: 'C-0001', jobNumber: 'C-0001-J1',
    ...extra };
  return { root, base, job, order };
}
const talkRow = (why) => ({ kind: 'held', order: 'C-0001-J1', matter: 't1',
  why });
const ROWS = ['Talk t1 is held: it is open.',
  'Talk t1: copywriter with web-developer is not confirmed.'];

test('a talk a held row names, whose file is gone, holds', () => {
  for (const why of ROWS) {
    const w = jobs({ approvals: [talkRow(why)] });
    const file = put(path.join(w.job, 'talks.json'), [done]);
    assert.deepEqual(orderTalkProblems(w.order, w.root), [], why);
    fs.rmSync(file);
    assert.match(orderTalkProblems(w.order, w.root)[0], /t1.*on no file/);
  }
});

test('a talk file a held row names, then removed, holds', () => {
  const w = jobs();
  put(path.join(w.job, 'held.json'), [{ ...talkRow('x'), matter: 'talks.json',
    why: 'Talk file talks.json cannot be read: cut.' }]);
  assert.match(orderTalkProblems(w.order, w.root)[0], /talks\.json.*gone/);
});

for (const [how, breakIt] of Object.entries(BROKEN)) {
  test(`a folder whose order id is ${how} holds its open talk`, () => {
    const w = jobs();
    const lost = path.join(w.base, 'C-0001-J2');
    const id = path.join(lost, 'order-file', 'order-id.json');
    put(path.join(lost, 'talks.json'), [open]);
    fs.mkdirSync(path.dirname(id), { recursive: true });
    breakIt(id, { orderId: 'o1' });
    assert.match(orderTalkProblems(w.order, w.root)[0], /names no order/);
    const made = rows(path.join(lost, 'held.json'));
    assert.ok(made.length && made.every((r) => r.order === 'C-0001-J1'),
      'the order\'s row');
    fs.rmSync(id, { force: true });
    put(id, { orderId: 'o9' });
    assert.deepEqual(orderTalkProblems(w.order, w.root), []);
  });
}

test('a folder that never had an order holds only itself', () => {
  const w = jobs();
  const own = path.join(w.base, 'C-0001-J2');
  put(path.join(own, 'talks.json'), [open]);
  assert.deepEqual(orderTalkProblems(w.order, w.root), []);
  const [row] = rows(path.join(own, 'held.json'));
  assert.deepEqual([row.order, row.matter],
    ['C-0001-J2', 'unnamed-folder/C-0001-J2']);
});

test('the row of a folder named again is gone', () => {
  const w = jobs();
  const lost = path.join(w.base, 'C-0001-J2');
  const id = put(path.join(lost, 'order-file', 'order-id.json'), '{"or');
  put(path.join(lost, 'talks.json'), [done, open]);
  assert.match(orderTalkProblems(w.order, w.root)[0], /names no order/);
  put(id, { orderId: 'o1' });
  put(path.join(lost, 'talks.json'), [done]);
  orderTalkProblems(w.order, w.root);
  assert.deepEqual(rows(path.join(lost, 'held.json'))
    .filter((r) => r.matter.startsWith('unnamed-folder')), []);
});

test('an unnamed folder of another client, or a quiet one, holds nothing',
  () => {
    const w = jobs();
    put(path.join(w.base, 'C-0001-J2', 'talks.json'), [done]);
    put(path.join(w.root, 'clients', 'C-0002', 'jobs', 'x', 'talks.json'),
      [open]);
    assert.deepEqual(orderTalkProblems(w.order, w.root), []);
  });

const concept = { landingConcepts: [{ id: 'a', status: 'approved',
  layout: [] }] };
const signed = (file, intake) => ({ records: [{ artifact: 'website-brief',
  files: [file] }], intake: { file: intake } });
const NEEDED = { ...BROKEN, removed: () => {} };

for (const [how, breakIt] of Object.entries(NEEDED)) {
  test(`a signed sheet, brief, intake or features file ${how} holds`, () => {
    const dir = temp();
    const bad = (n) => {
      const f = path.join(dir, n);
      breakIt(f, { body: { pages: [{ name: 'Home' }] } });
      return f;
    };
    const sheet = bad('sheet.json');
    const intake = bad('intake.json');
    const brief = bad('brief.json');
    const features = bad('features.json');
    const faults = signedProblems(concept, signed(sheet, intake), null);
    assert.equal(faults.filter((f) => /cannot be read/.test(f)).length, 2);
    const order = { ...signed(sheet, intake),
      productFeatures: { file: features },
      amendments: [{ date: '2999-01-01' }] };
    order.records.push({ artifact: 'client-brief', files: [brief] });
    assert.equal(unreadFaults(order).length, 4);
    assert.throws(() => briefAmended(order), /cannot be read/);
    const file = put(path.join(dir, 'order.json'), { jobNumber: 'J' });
    holdFor(file, 'J', unreadFaults(order));
    holdFor(file, 'J', unreadFaults(order));
    const held = rows(file).approvals;
    assert.equal(held.length, 1);
    assert.equal(held[0].to, 'account-manager');
    holdFor(file, 'J', unreadFaults(order).slice(1));
    const [renewed, ...more] = rows(file).approvals;
    assert.equal(more.length, 0);
    assert.ok(!renewed.why.includes('website sheet'), renewed.why);
    holdFor(file, 'J', []);
    assert.deepEqual(rows(file).approvals, []);
  });

  test(`product features ${how} fail the offer gates`, () => {
    const dir = temp();
    const file = path.join(dir, 'features.json');
    breakIt(file, { features: {} });
    const order = { productFeatures: { file } };
    const card = CARD_GATES.find((g) => g.id === 'card-whole-offer');
    assert.match(card.run({ order, body: { cards: [] } })[0],
      /cannot be read/);
    const suite = { ...order, records: [] };
    assert.ok(wholeOfferGate(suite, concept).length === 0
      || /cannot be read/.test(wholeOfferGate(suite, concept)[0]));
  });

  test(`a waiting brief ${how} is not "nothing open"`, async () => {
    const dir = temp();
    const doc = path.join(dir, 'docs', 'brief.json');
    fs.mkdirSync(path.dirname(doc), { recursive: true });
    breakIt(doc, { envelope: { openItems: [] }, body: {} });
    const file = put(path.join(dir, 'order.json'), { jobNumber: 'J',
      client: 'c',
      awaiting: [{ artifact: 'client-brief', doc }] });
    const view = ownerView(file);
    assert.match(view.brief.open[0], /cannot be read/);
    assert.match(view.brief.text, /cannot be read/);
    assert.equal(rows(file).approvals.length, 1);
    const said = await ownerSign(file, { typed: 'x', by: 'y', client: 'c' });
    assert.equal(said.ok, false);
    assert.match(said.lines[0], /^REFUSED unreadable/);
  });
}

test('a lock no living holder is named by is free at once', () => {
  for (const text of ['', 'abc']) {
    const file = put(path.join(temp(), 'build.lock'), text);
    assert.equal(lockRun(file), true);
    unlockRun(file);
  }
});

test('a living holder is never robbed by age', () => {
  const file = path.join(temp(), 'build.lock');
  assert.equal(lockRun(file), true);
  const past = new Date(Date.now() - 30 * 24 * 3600_000);
  fs.utimesSync(file, past, past);
  assert.equal(lockRun(file), false);
  unlockRun(file);
});

test('a lock is written whole: nothing is left beside it', () => {
  const dir = temp();
  const file = path.join(dir, 'build.lock');
  assert.equal(lockRun(file), true);
  assert.equal(lockRun(file), false);
  assert.deepEqual(fs.readdirSync(dir), ['build.lock']);
  unlockRun(file);
});
