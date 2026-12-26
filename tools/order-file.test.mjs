// An order file written by two: what the other filed meanwhile is kept.
import test from 'node:test';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { keepOrder, readOrderText } from './lib/order-file.mjs';

const row = (matter, why = 'held') => ({ kind: 'held', matter, why });
const onDisk = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
function order(value) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'of-')),
    'order.json');
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
  return file;
}

test('a row filed while a step worked is not written over', () => {
  const file = order({ approvals: [], talks: [] });
  const mine = readOrderText(file);
  const other = readOrderText(file);
  other.approvals.push(row('b'));
  keepOrder(file, other);
  mine.signed = ['copy'];
  mine.approvals.push(row('a'));
  keepOrder(file, mine);
  assert.deepEqual(onDisk(file).approvals, [row('b'), row('a')]);
  assert.deepEqual(onDisk(file).signed, ['copy']);
});

test('a spread copy, and a second write, keep it too', () => {
  const file = order({ approvals: [] });
  const mine = readOrderText(file);
  const other = readOrderText(file);
  keepOrder(file, { ...other, approvals: [row('b')] });
  keepOrder(file, { ...mine, paid: true });
  assert.deepEqual(onDisk(file), { approvals: [row('b')], paid: true });
  mine.signed = ['copy'];
  keepOrder(file, mine);
  assert.deepEqual(onDisk(file),
    { approvals: [row('b')], paid: true, signed: ['copy'] });
});

test('a row taken away stays away', () => {
  const file = order({ approvals: [row('a'), row('b')] });
  const mine = readOrderText(file);
  keepOrder(file, { ...readOrderText(file), approvals: [row('a')] });
  mine.note = 'x';
  mine.approvals.push(row('c'));
  keepOrder(file, mine);
  assert.deepEqual(onDisk(file).approvals, [row('a'), row('c')]);
});

test('a list and a talk a caller holds stay the same objects', () => {
  const file = order({ talks: [{ id: 't', turns: [] }] });
  const mine = readOrderText(file);
  const { talks } = mine;
  const [talk] = talks;
  keepOrder(file, { ...readOrderText(file), paid: true });
  mine.note = 'x';
  keepOrder(file, mine);
  assert.equal(mine.talks, talks);
  assert.equal(mine.talks[0], talk);
});

test('two writers of one talk: the later one is refused aloud', () => {
  const file = order({ talks: [{ id: 't', state: 'open', turns: [] }] });
  const mine = readOrderText(file);
  keepOrder(file, { ...readOrderText(file),
    talks: [{ id: 't', state: 'held', turns: [] }] });
  mine.talks[0].state = 'confirmed';
  assert.throws(() => keepOrder(file, mine), { moved: true });
  assert.equal(onDisk(file).talks[0].state, 'held');
});

test('its own row comes off while another is added', () => {
  const file = order({ approvals: [row('a')] });
  const mine = readOrderText(file);
  keepOrder(file, { ...readOrderText(file),
    approvals: [row('a'), row('b')] });
  mine.approvals = [];
  keepOrder(file, mine);
  assert.deepEqual(onDisk(file).approvals, [row('b')]);
});

test('an order built afresh drops no row on the file', () => {
  const file = order({ approvals: [row('a')] });
  keepOrder(file, { jobNumber: 'j' });
  assert.deepEqual(onDisk(file), { jobNumber: 'j', approvals: [row('a')] });
});

test('two processes of forty writes each lose no row', async () => {
  const file = order({ approvals: [] });
  const lib = new URL('./lib/order-file.mjs', import.meta.url).href;
  const script = `const { keepOrder, readOrderText } = await import(
    ${JSON.stringify(lib)});
    const [file, who] = process.argv.slice(1);
    const nap = new Int32Array(new SharedArrayBuffer(4));
    for (let n = 0; n < 40; n += 1) {
      const o = readOrderText(file);
      Atomics.wait(nap, 0, 0, 2);
      o.approvals.push({ kind: 'held', matter: who + n });
      keepOrder(file, o);
    }`;
  const run = (who) => new Promise((done) => spawn(process.execPath,
    ['--input-type=module', '-e', script, file, who],
    { stdio: 'inherit' }).on('exit', done));
  assert.deepEqual(await Promise.all([run('a'), run('b')]), [0, 0]);
  assert.equal(onDisk(file).approvals.length, 80);
});
