// The made-content record of the generated film (parity T27): a record
// beside each shot, each kept take and the joined film, made by the media
// package's madeRecord, in the zip's files, holding no prompt, no key and
// no name; a record that would is not written. Real madeRecord and real
// lavfi clips under tsx; fake fal doors. Nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { bannedOf, recordFaults } from './lib/social-genfilm-record.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const root = new URL('..', import.meta.url).pathname;
const run = (f) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', f],
    { cwd: root, encoding: 'utf8', maxBuffer: 1 << 24 });
  return { r, got: r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
    .at(-1)) : null };
};
const a = run('tools/lib/social-genfilm-record-cases.mjs');
const b = run('tools/lib/social-genfilm-cases.mjs');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfr-'));

test('the cases ran', () => {
  assert.equal(a.r.status, 0, a.r.stderr);
  assert.equal(b.r.status, 0, b.r.stderr);
});
test('a record sits beside each shot, each take and the film, and all '
  + 'ride in the files of the piece', () => {
  const x = a.got;
  assert.equal(x.error, undefined);
  assert.deepEqual(x.names, ['p1-s1-take1.record.json',
    'p1-s1-take2.record.json', 'p1-s1.record.json', 'p1-s2.record.json',
    'p1.record.json']);
  for (const n of x.names) assert.ok(x.more.includes(n), n);
  assert.equal(x.records.count, 5);
});
test('the record says the file was made: model, cost, hashes, and the '
  + 'edits done after', () => {
  const x = a.got;
  assert.equal(x.shot.made, true);
  assert.equal(x.shot.model, 'happy_wan');
  assert.equal(x.shot.provider, 'fal');
  assert.equal(x.shot.take, 2);
  // the 4 s shot is ordered as 5 s: the handle is paid for
  assert.equal(x.shot.cost, 500000);
  assert.deepEqual(x.film.assembled, ['s1', 's2']);
  assert.ok(x.film.edits.includes('shots joined'));
  assert.equal(x.hashOk, true);
  assert.match(x.shot.requestSheetHash, /^[0-9a-f]{64}$/);
});
test('no prompt, no key and no name is in any record', () => {
  assert.deepEqual(a.got.leaks, []);
  for (const k of ['prompt', 'text', 'look', 'scene', 'line', 'key',
    'business']) assert.ok(!a.got.keys.includes(k), k);
});
test('a record that would carry the order\'s words or a secret is not '
  + 'written, and the rest are', async () => {
  const dir = tmp();
  const bad = { ...fakePorts([]), readAt: 'x', madeRecord: (i) => ({
    record: { piece: i.request.piece, stepId: i.request.stepId,
      leak: 'Fresh from the oven at seven, come by.' } }) };
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'p'), id: 'p5', dir, d: bad });
  assert.equal(r.error, undefined);
  assert.match(r.records.error, /would carry the order's own words/);
  assert.equal(r.records.count, 0);
  assert.ok(!fs.readdirSync(dir).some((f) => f.endsWith('.record.json')));
  assert.equal(r.file, 'p5.mp4');
});
test('a secret from the host is refused the same way', async () => {
  const d = { ...fakePorts([]), readAt: 'x', secrets: () => ['sk-live-12'
    + '3456'], madeRecord: (i) => ({ record: { stepId: i.request.stepId,
    note: 'made with sk-live-123456' } }) };
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'p'), id: 'p5', dir: tmp(), d });
  assert.match(r.records.error, /secrets/);
});
test('the words and secrets are found in a text, case aside', () => {
  const ban = bannedOf(SPOKEN, ['Almond Hearth']);
  assert.deepEqual(recordFaults('made by almond hearth', ban),
    ['Almond Hearth']);
  assert.deepEqual(recordFaults('{"model":"happy_wan"}', ban), []);
});
test('a host with no record door writes no record', async () => {
  const dir = tmp();
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'p'), id: 'p5', dir, d: fakePorts([]) });
  assert.equal(r.records, undefined);
  assert.ok(!fs.readdirSync(dir).some((f) => f.endsWith('.record.json')));
});
// ruled 24 December: the made records stay with us, not in the zip
test('a real order with the record door keeps its records and hands the '
  + 'client the film without them', () => {
  const x = b.got.record;
  assert.equal(x.ok, true, x.message);
  assert.equal(x.records.count, 3);
  assert.deepEqual(x.files, ['p1.mp4', 'p1.png']);
  assert.equal(x.delivered, true);
  assert.deepEqual(x.inZip, { film: true, records: false });
});
