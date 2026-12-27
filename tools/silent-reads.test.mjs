// What cannot be read is never taken as "not needed", and a design the
// order asks for that fails is a failure: never the plain picture, silently.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { papersUnread } from './lib/needed-file.mjs';
import { openRows } from './lib/held-rows.mjs';
import { finishPost } from './lib/social-order-design.mjs';
import { nextStep } from './lib/brand-source.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sr-'));

for (const [how, order] of [
  ['a recorded business read', (dir) => ({ businessRead: {
    file: path.join(dir, 'gone.md') } })],
  ['a recorded concept preview', (dir) => ({ records: [{
    artifact: 'concept-preview', files: [path.join(dir, 'gone.json')] }] })],
]) {
  test(`${how} that is missing holds the order on one row`, () => {
    const dir = tmp();
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, JSON.stringify({ orderId: 'J-1',
      ...order(dir) }));
    assert.equal(papersUnread(file, 'J-1').length, 1);
    papersUnread(file, 'J-1');
    assert.equal(openRows(file, 'J-1').length, 1);
    assert.match(openRows(file, 'J-1')[0].why, /gone\./);
  });
}

test('an unreadable preview record never drops the preview step', () => {
  const order = { brand: { source: 'own' }, signed: ['website-concept'],
    records: [{ artifact: 'website-concept', files: ['c.json'] },
      { artifact: 'concept-preview', files: ['x/p.json'] },
      { artifact: 'council-record', files: ['x/c.md'] }] };
  const read = (f) => (f === 'c.json' ? { body: { landingConcepts: [] } }
    : undefined);
  assert.equal(nextStep(order, true, read).step, 'concept-preview');
});

test('a design the order asks for that fails is thrown, not dropped',
  async () => {
    const dir = tmp();
    const draw = async () => ({ ok: false, reasons: ['no browser'] });
    await assert.rejects(finishPost({ id: 'p1', w: { design: {} },
      r: { bytes: 'x' }, dir, draw }), /no browser/);
    const plain = await finishPost({ id: 'p1', w: {}, r: { bytes: 'x' },
      dir, draw });
    assert.deepEqual(plain.files, ['p1.png']);
  });

test('a designer or seat that throws is the same failed design: it holds '
  + 'its own piece', async () => {
  const dir = tmp();
  const w = { kind: 'post', design: {} };
  const bad = [async () => { throw new Error('p1: the design was not '
    + 'drawn: junk'); }, async () => { throw new Error('seat is down'); }];
  for (const layout of bad) {
    await assert.rejects(finishPost({ id: 'p1', w, r: { bytes: 'x' }, dir,
      layout, draw: layout }), /^Error: the design asked for failed/);
    await assert.rejects(finishPost({ id: 'p1', w, r: { bytes: 'x' }, dir,
      draw: layout }), /^Error: the design asked for failed/);
  }
  const unread = async () => { throw Object.assign(new Error('unreadable: '
    + 'x'), { unreadable: true }); };
  await assert.rejects(finishPost({ id: 'p1', w, r: { bytes: 'x' }, dir,
    draw: unread }), /^Error: unreadable/);
});
