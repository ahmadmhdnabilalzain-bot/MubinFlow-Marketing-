// An order saved from an old read: what others filed stays, what others
// ended stays ended, and a talk both changed is held in one row.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readOrderFile, writeOrderFile } from './lib/hand-edit.mjs';
import { talksOn } from './lib/order-talks.mjs';

const held = (matter) => ({ kind: 'held', order: 'j', matter,
  seat: 'copywriter', why: matter, at: '2026-12-26T00:00:00.000Z' });
const onDisk = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
function order(value) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'or-')),
    'order.json');
  fs.writeFileSync(file, `${JSON.stringify({ jobNumber: 'j', ...value })}\n`);
  return file;
}
const matters = (file) => (onDisk(file).approvals ?? [])
  .map((r) => r.matter ?? r.by).sort();
const lib = JSON.stringify(new URL('./lib/hand-edit.mjs', import.meta.url)
  .href);

/** Files a row, ends a row and files an approval, on each file in turn,
 * while the first process holds its old read of it. */
const OTHER = `const { readOrderFile, writeOrderFile } = await import(${lib});
const o = readOrderFile(process.argv[1]);
o.approvals = [...o.approvals.filter((r) => r.matter !== 'ends'),
  { kind: 'held', order: 'j', matter: 'new', seat: 'copywriter', why: 'new',
    at: '2026-12-26T00:00:00.000Z' }, { by: 'client', version: 1 }];
writeOrderFile(process.argv[1], o);`;
const other = (file) => new Promise((done) => spawn(process.execPath,
  ['--import', 'tsx', '--input-type=module', '-e', OTHER, file],
  { stdio: 'inherit' }).on('exit', done));

test('an old read saved late loses nothing and raises nothing, 50 of 50',
  async () => {
    let good = 0;
    for (let n = 0; n < 50; n += 1) {
      const file = order({ approvals: [held('ends'), held('stays')] });
      const old = readOrderFile(file);
      assert.equal(await other(file), 0);
      old.note = 'late';
      writeOrderFile(file, old);
      writeOrderFile(file, old);
      assert.deepEqual(matters(file), ['client', 'new', 'stays']);
      assert.equal(onDisk(file).note, 'late');
      good += 1;
    }
    assert.equal(good, 50);
  });

test('a row the writer ends goes; a spread copy remembers its read', () => {
  const file = order({ approvals: [held('a'), held('b')] });
  const mine = readOrderFile(file);
  const theirs = readOrderFile(file);
  theirs.approvals.push(held('c'));
  writeOrderFile(file, theirs);
  writeOrderFile(file, { ...mine,
    approvals: mine.approvals.filter((r) => r.matter !== 'a') });
  assert.deepEqual(matters(file), ['b', 'c']);
});

test('an order nobody read from the file is not written over it', () => {
  const file = order({ approvals: [held('a')] });
  const before = fs.readFileSync(file, 'utf8');
  assert.throws(() => writeOrderFile(file, { jobNumber: 'j' }),
    /not read from it/);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
});

const talk = (...texts) => ({ id: 't', state: 'open',
  turns: texts.map((text) => ({ by: 'a', kind: 'ask', text })) });

test('a talk both changed: the filed one stands, one row keeps the words',
  () => {
    const file = order({ talks: [talk('start')] });
    const mine = readOrderFile(file);
    const theirs = readOrderFile(file);
    theirs.talks[0].turns.push({ by: 'b', kind: 'again', text: 'theirs' });
    writeOrderFile(file, theirs);
    const [held1] = mine.talks;
    held1.turns.push({ by: 'a', kind: 'again', text: 'mine' });
    writeOrderFile(file, mine);
    writeOrderFile(file, mine);
    assert.deepEqual(onDisk(file).talks[0].turns.map((t) => t.text),
      ['start', 'theirs']);
    assert.equal(mine.talks[0], held1, 'the caller still holds the talk');
    const rows = onDisk(file).approvals.filter((r) => r.matter === 't');
    assert.equal(rows.length, 1);
    assert.match(rows[0].why, /Not written: mine/);
  });

test('a note another added takes nothing from the writer\'s change', () => {
  const file = order({ talks: [talk('start')] });
  const mine = readOrderFile(file);
  const theirs = readOrderFile(file);
  theirs.talks[0].turns.push({ by: 'b', kind: 'event', text: 'note' });
  writeOrderFile(file, theirs);
  mine.talks[0].turns.push({ by: 'a', kind: 'again', text: 'mine' });
  writeOrderFile(file, mine);
  assert.deepEqual(onDisk(file).talks[0].turns.map((t) => t.text),
    ['start', 'mine', 'note']);
  assert.equal(onDisk(file).approvals, undefined);
});

test('a talk save keeps what was signed since the talks were read', () => {
  const file = order({ talks: [talk('start')] });
  const kept = talksOn(file);
  const later = readOrderFile(file);
  later.signed = ['copy'];
  writeOrderFile(file, later);
  kept.talks[0].turns.push({ by: 'a', kind: 'again', text: 'mine' });
  kept.save();
  assert.deepEqual(onDisk(file).signed, ['copy']);
  assert.equal(onDisk(file).talks[0].turns.length, 2);
});

test('two seats hold one matter: a later write keeps both as they are', () => {
  const two = [held('m'), { ...held('m'), seat: 'web-developer', why: 'w' }];
  const file = order({ approvals: two });
  const mine = readOrderFile(file);
  mine.note = 'x';
  writeOrderFile(file, mine);
  writeOrderFile(file, mine);
  assert.deepEqual(onDisk(file).approvals, two);
});

test('both file on one hold: neither\'s words are lost', () => {
  const file = order({ approvals: [] });
  const mine = readOrderFile(file);
  const theirs = readOrderFile(file);
  theirs.approvals = [{ ...held('m'), why: 'theirs' }];
  writeOrderFile(file, theirs);
  mine.approvals = [{ ...held('m'), why: 'mine' }];
  writeOrderFile(file, mine);
  const [row, ...more] = onDisk(file).approvals;
  assert.deepEqual(more, []);
  assert.match(row.why, /mine/);
});

for (const who of ['the writer', 'the other']) {
  test(`${who} words a row the other side ends: the words are kept`, () => {
    const file = order({ approvals: [held('m')] });
    const first = readOrderFile(file);
    const second = readOrderFile(file);
    const [ends, words] = who === 'the writer' ? [first, second]
      : [second, first];
    const write = (o) => writeOrderFile(file, o);
    ends.approvals = [];
    words.approvals[0].why = 'new words';
    for (const o of who === 'the writer' ? [ends, words] : [words, ends]) {
      write(o);
    }
    assert.deepEqual(onDisk(file).approvals.map((r) => r.why), ['new words']);
  });
}

test('a released row stays released through the other\'s bookkeeping', () => {
  const file = order({ approvals: [held('m')] });
  const clock = readOrderFile(file);
  const release = readOrderFile(file);
  release.approvals = [];
  writeOrderFile(file, release);
  Object.assign(clock.approvals[0], { at: '2026-12-27T00:00:00.000Z',
    told: true, seat: 'account-manager', history: [{ why: 'm' }] });
  writeOrderFile(file, clock);
  assert.deepEqual(onDisk(file).approvals, []);
});

test('an approval without id that both edited stands once', () => {
  const asked = { kind: 'second-read', artifact: 'copy', version: 1,
    at: '2026-12-26T00:00:00.000Z' };
  const file = order({ approvals: [asked] });
  const first = readOrderFile(file);
  const second = readOrderFile(file);
  first.approvals[0].answer = 'yes';
  writeOrderFile(file, first);
  second.approvals[0].used = true;
  writeOrderFile(file, second);
  assert.deepEqual(onDisk(file).approvals,
    [{ ...asked, answer: 'yes', used: true }]);
});

/** An order read afresh with a talk list laid over it, which replaces what
 * another changed on a talk. */
const WHOLE = /\.\.\.\s*read\w*\([^()]*\),\s*\w*[tT]alks\b/;

test('no road lays a whole talk list on a fresh read', () => {
  const lib = new URL('./lib/', import.meta.url);
  assert.deepEqual(fs.readdirSync(lib).filter((f) => f.endsWith('.mjs')
    && WHOLE.test(fs.readFileSync(new URL(f, lib), 'utf8'))), []);
  assert.match('write(file, { ...readOrder(file), talks })', WHOLE);
});

test('a talk its writer removed stays removed, one changed since stays', () => {
  const file = order({ talks: [talk('start'), { ...talk('b'), id: 'u' }] });
  const mine = readOrderFile(file);
  const theirs = readOrderFile(file);
  theirs.talks[1].turns.push({ by: 'b', kind: 'again', text: 'theirs' });
  writeOrderFile(file, theirs);
  mine.talks = [];
  writeOrderFile(file, mine);
  writeOrderFile(file, mine);
  assert.deepEqual(onDisk(file).talks.map((t) => t.id), ['u']);
});

test('a list read before another removed a talk does not bring it back',
  () => {
    const file = order({ talks: [talk('start')] });
    const old = readOrderFile(file);
    const other = readOrderFile(file);
    other.talks = [];
    writeOrderFile(file, other);
    old.note = 'late';
    writeOrderFile(file, old);
    assert.deepEqual(onDisk(file).talks, []);
    assert.deepEqual(old.talks, []);
  });

/** The other writer adds a turn and files; then `mine` changes fields only. */
function fieldsOnly(filedAlso, change) {
  const file = order({ talks: [talk('start')] });
  const mine = readOrderFile(file);
  const theirs = readOrderFile(file);
  theirs.talks[0].turns.push({ by: 'b', kind: 'event', refusal: true,
    text: 'theirs' });
  Object.assign(theirs.talks[0], filedAlso);
  writeOrderFile(file, theirs);
  Object.assign(mine.talks[0], change);
  writeOrderFile(file, mine);
  const o = onDisk(file);
  return { talk: o.talks[0], rows: (o.approvals ?? []).map((r) => r.why) };
}

test('a field the filed talk does not have is laid on it', () => {
  const got = fieldsOnly({}, { answer: 'yes', print: 'p1' });
  assert.equal(got.talk.answer, 'yes');
  assert.equal(got.talk.print, 'p1');
  assert.equal(got.talk.turns.length, 2);
  assert.deepEqual(got.rows, []);
});

test('a field both wrote differently is told in a row', () => {
  const got = fieldsOnly({ answer: 'no' }, { answer: 'yes' });
  assert.equal(got.talk.answer, 'no');
  assert.equal(got.rows.length, 1);
  assert.match(got.rows[0], /answer: "yes"/);
});

test('the same field, or a time stamp alone, makes no row', () => {
  const got = fieldsOnly({ answer: 'yes', answeredAt: 'one' },
    { answer: 'yes', answeredAt: 'two' });
  assert.deepEqual(got.rows, []);
  assert.equal(got.talk.answeredAt, 'one');
});
