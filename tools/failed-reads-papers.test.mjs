// One question for all who decide on an order's papers: sheet, intake,
// client brief, features. One broken holds sign, gate, card and make, with
// one row, which goes by itself once they all read.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { heldList } from './lib/held-list.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { unreadFaults } from './lib/needed-file.mjs';
import { ownerSign } from './lib/owner-sign.mjs';
import { signedBriefVersion } from './lib/read-brief.mjs';
import { claim, openJobs } from './lib/paid-jobs.mjs';
import { folderTalkProblems, orderTalkProblems } from './lib/talk-gate.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'papers-'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof text === 'string' ? text
    : JSON.stringify(text));
  return file;
};
const rows = (file) => JSON.parse(fs.readFileSync(file, 'utf8')).approvals
  ?? [];
const loop = (file) => fs.symlinkSync(path.basename(file), file);
const BROKEN = { cut: (f) => put(f, '{"a'), emptied: (f) => put(f, ''),
  unreadable: loop, removed: () => {} };
const PAPERS = ['sheet', 'intake', 'brief', 'features'];

/** A sound order in one folder. */
function sound() {
  const dir = temp();
  const at = Object.fromEntries(PAPERS.map((n) => [n,
    put(path.join(dir, `${n}.json`), { features: {} })]));
  const order = { jobNumber: 'J', orderId: 'o', client: 'c',
    records: [
    { artifact: 'website-brief', files: [at.sheet] },
    { artifact: 'client-brief', files: [at.brief] }],
  intake: { file: at.intake }, productFeatures: { file: at.features } };
  return { dir, at, order, file: put(path.join(dir, 'order.json'), order) };
}

for (const [how, breakIt] of Object.entries(BROKEN)) {
  for (const name of PAPERS) {
    test(`the ${name} ${how}: sign and gate hold, one row`, async () => {
      const w = sound();
      fs.rmSync(w.at[name]);
      breakIt(w.at[name]);
      const said = await ownerSign(w.file,
        { typed: 'x', by: 'y', client: 'c' });
      assert.equal(said.ok, false);
      assert.match(said.lines.join(), /cannot be read/);
      assert.equal(orderTalkProblems(w.order, undefined, w.file).length, 1);
      assert.equal(rows(w.file).length, 1);
      fs.rmSync(w.at[name], { force: true });
      put(w.at[name], { features: {} });
      assert.deepEqual(orderTalkProblems(w.order, undefined, w.file), []);
      assert.deepEqual(rows(w.file), []);
    });
  }
}

test('one row names every missing paper, renewed by the sweep', () => {
  const w = sound();
  fs.rmSync(w.at.sheet);
  sweepHeld(w.file, 'J');
  fs.rmSync(w.at.intake);
  sweepHeld(w.file, 'J');
  const [row, ...more] = rows(w.file);
  assert.equal(more.length, 0);
  assert.match(row.why, /website sheet.*intake/s);
  assert.equal(row.clock, true);
  put(w.at.sheet, {});
  put(w.at.intake, {});
  sweepHeld(w.file, 'J');
  assert.deepEqual(rows(w.file), []);
});

test('a byte mark at the head of a sound file is read', () => {
  const w = sound();
  for (const n of PAPERS) put(w.at[n], '\uFEFF{}');
  put(path.join(w.dir, 'talks.json'), '\uFEFF[]');
  assert.deepEqual(unreadFaults(w.order), []);
  assert.deepEqual(folderTalkProblems(w.dir), []);
});

test('a held list that is a loop is set aside with its row', () => {
  const dir = temp();
  loop(path.join(dir, 'held.json'));
  const got = heldList(path.join(dir, 'held.json'));
  assert.equal(got[0].matter, 'held.json');
});

test('a cut paid record files its row before it throws', () => {
  for (const act of [(d) => claim(d, 'k'), (d) => openJobs(d, 'pod')]) {
    const dir = temp();
    put(path.join(dir, 'k.json'), '{"ki');
    assert.throws(() => act(dir), /cannot be read/);
    const made = JSON.parse(fs.readFileSync(path.join(dir, 'held.json')));
    assert.equal(made[0].matter, 'k.json');
  }
});

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** A signed chat intake of version 3, and an order that names it `name`. */
function chat(name) {
  const w = sound();
  put(w.at.intake, { version: 3 });
  const file = name(w.at.intake);
  return { ...w, order: { ...w.order, intake: { kind: 'chat', file } } };
}

test('a paper the check passes is the one a real reader reads', () => {
  const { order } = chat((f) => path.relative(ROOT, f));
  assert.deepEqual(unreadFaults(order), []);
  assert.equal(signedBriefVersion(order), 3);
});

test('a paper its reader would not find is held, beside the order or not',
  () => {
    const { order } = chat((f) => path.basename(f));
    assert.throws(() => signedBriefVersion(order), /cannot be read/);
    assert.match(unreadFaults(order)[0], /intake.*cannot be read/);
  });

test('a bare name at the root is nobody\'s paper: held', () => {
  const { order } = chat(() => 'package.json');
  assert.match(unreadFaults(order)[0], /names no folder/);
});
