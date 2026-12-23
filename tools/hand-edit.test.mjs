// LEDGER 4aj: the module proves who made what. Every filed output gets a
// fingerprint; a file that differs when next read is a hand edit, and a
// hand-edited output is not signed off as made by the agent.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { madeByAgent } from './lib/hand-edit.mjs';
import { makeDeps } from './visual-flow.mjs';

const { read, write } = makeDeps();

function rig() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-'));
  const file = path.join(dir, 'order.json');
  const doc = path.join(dir, 'docs', 'a.json');
  fs.mkdirSync(path.dirname(doc));
  const make = (words, status = 'draft') => fs.writeFileSync(doc,
    JSON.stringify({ envelope: { status }, body: { words } }));
  const rec = (kind) => ({ artifact: 'a', kind, role: 'maker',
    files: [doc] });
  const add = (kind) => {
    const order = read(file);
    order.records.push(rec(kind));
    write(file, order);
  };
  write(file, { records: [] });
  make('by the agent');
  add('make');
  const first = () => read(file).records[0];
  const save = () => write(file, read(file));
  return { make, add, first, doc, file, save };
}

test('the fingerprint is taken when the output is filed', () => {
  const r = rig();
  assert.equal(Object.keys(r.first().fingerprints).length, 1);
  assert.equal(madeByAgent(r.first()), true);
});

test('a changed file is a hand edit and is not signed off', () => {
  const r = rig();
  r.make('by a hand');
  assert.equal(madeByAgent(r.first()), false);
  assert.throws(() => r.add('sign-off'), /hand edit.*not made by the agent/);
});

test('the same words with the fields in another order are no edit', () => {
  const r = rig();
  const { doc, file } = r;
  const put = (body) => fs.writeFileSync(doc, JSON.stringify({ body }));
  put({ one: 1, two: [{ a: 1, b: 2 }] });
  r.add('make');
  put({ two: [{ b: 2, a: 1 }], one: 1 });
  assert.equal(madeByAgent(read(file).records.at(-1)), true);
  put({ two: [{ b: 2, a: 3 }], one: 1 });
  assert.equal(madeByAgent(read(file).records.at(-1)), false);
});

test('a stamp of the first kind is read, then renewed', () => {
  const r = rig();
  const { doc, file } = r;
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const [key] = Object.keys(order.records[0].fingerprints);
  order.records[0].fingerprints[key] = createHash('sha256')
    .update(JSON.stringify(JSON.parse(fs.readFileSync(doc)).body))
    .digest('hex');
  fs.writeFileSync(file, JSON.stringify(order));
  const again = read(file);
  assert.equal(madeByAgent(again.records[0]), true);
  assert.match(again.records[0].fingerprints[key], /^v2:/);
  r.make('by a hand');
  assert.equal(madeByAgent(r.first()), false);
});

test('a file removed or changed and then restored is not one', () => {
  const r = rig();
  r.make('by a hand');
  r.save();
  assert.equal(madeByAgent(r.first()), false);
  r.make('by the agent'); // as git restores the stamped bytes
  r.add('sign-off');
  assert.equal(madeByAgent(r.first()), true);
  assert.equal(r.first().handEdits.length, 1, 'the edit stays on record');
});

test('a file not there when filed is not stamped, so not flagged', () => {
  const r = rig();
  const order = read(r.file);
  const later = path.join(path.dirname(r.file), 'later.json');
  order.records.push({ artifact: 'b', kind: 'make', role: 'maker',
    files: [later] });
  write(r.file, order);
  fs.writeFileSync(later, '{}');
  assert.equal(madeByAgent(read(r.file).records[1]), true);
});

test('the agent making it again is signed off', () => {
  const r = rig();
  r.make('second round, by the agent');
  r.add('make');
  r.add('sign-off');
});

test('a status change of the envelope is not a hand edit', () => {
  const r = rig();
  r.make('by the agent', 'signed-off');
  assert.equal(madeByAgent(r.first()), true);
});

// review: the director signs, then a hand edits, then the client signs
test('a sign-off or review does not take over the made file', () => {
  for (const kind of ['sign-off', 'review']) {
    const r = rig();
    r.add(kind);
    r.make('by a hand');
    assert.throws(() => r.add('sign-off'), /hand edit/, kind);
  }
});

test('the notice of a hand edit is a warning, never output', (t) => {
  const out = t.mock.method(console, 'log', () => {});
  const warn = t.mock.method(console, 'warn', () => {});
  const r = rig();
  r.make('by a hand');
  r.first();
  assert.match(String(warn.mock.calls[0].arguments[0]), /^HAND EDIT a: /);
  assert.equal(out.mock.callCount(), 0);
});
