// A social make whose kept paid picture, talk file or client brief cannot
// be read buys nothing: one row says which file, and it goes when the file
// reads again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { heldMake } from './lib/social-held.mjs';
import { openRows } from './lib/held-rows.mjs';
import { pictureSteps } from './lib/social-order-picture.mjs';
import { talksAt } from './lib/talks.mjs';
import { heldRoad } from './lib/logo-held.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sp-'));
const rows = (dir) => openRows(path.join(dir, 'order.json'), 'J-1');

/** `run` as the order's make step, as the seams run it. */
const step = (dir, run) => heldMake(dir, 'J-1', async () => {
  try { await run(); return { ok: true }; } catch (e) {
    return { ok: false, message: String(e.message) };
  }
});

const lose = {
  'a link to itself': (f) => { fs.rmSync(f); fs.symlinkSync(f, f); },
  'a folder': (f) => { fs.rmSync(f); fs.mkdirSync(f); },
  'an empty file': (f) => fs.writeFileSync(f, ''),
};

for (const [how, spoil] of Object.entries(lose)) {
  test(`the kept shot is ${how}: nothing is bought, one row`, async () => {
    const [dir, bought] = [tmp(), []];
    const { picture } = pictureSteps({ dir: () => dir, standIns: true,
      make: async () => { bought.push(1); return { bytes: 'png' }; },
      finish: async () => ({}) });
    const run = () => step(dir, () => picture('c', 'o', 'p1',
      { kind: 'post', picture: 'a cup' }));
    assert.equal((await run()).ok, true);
    const [file] = fs.readdirSync(dir).filter((f) => f.endsWith('.png'))
      .map((f) => path.join(dir, f));
    const bytes = fs.readFileSync(file);
    spoil(file);
    for (let n = 0; n < 2; n += 1) assert.equal((await run()).code, 'held');
    assert.equal(bought.length, 1);
    assert.equal(rows(dir).length, 1);
    assert.match(rows(dir)[0].why, /kept picture .*shot.*\.png/);
    fs.rmSync(file, { recursive: true });
    fs.writeFileSync(file, bytes);
    assert.equal((await run()).ok, true);
    assert.equal(bought.length, 1);
    assert.deepEqual(rows(dir), []);
  });
}

for (const [how, text] of [['cut', '[{"id'], ['emptied', '']]) {
  test(`the talk file ${how}: one row, gone when it reads`, async () => {
    const dir = tmp();
    const file = path.join(dir, 'talks-p1.json');
    fs.writeFileSync(file, text);
    const run = () => step(dir, () => talksAt(file));
    for (let n = 0; n < 2; n += 1) assert.equal((await run()).code, 'held');
    assert.equal(rows(dir).length, 1);
    assert.match(rows(dir)[0].why, /talks-p1\.json/);
    fs.writeFileSync(file, '[]');
    assert.equal((await run()).ok, true);
    assert.deepEqual(rows(dir), []);
  });
}

test('the client brief cannot be read: one row on the order', async () => {
  const dir = tmp();
  const run = () => step(dir, () => { throw new Error(
    'unreadable: the client brief of order o cannot be read (cut)'); });
  for (let n = 0; n < 2; n += 1) assert.equal((await run()).code, 'held');
  assert.equal(rows(dir).length, 1);
  assert.match(rows(dir)[0].why, /client brief of order o/);
  assert.equal(rows(dir)[0].to, 'account-manager');
});

test('a logo step on a cut talk file: one row, gone when it reads',
  async () => {
    const dir = tmp();
    const file = path.join(dir, 'order-file', 'lettering-talks.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, '[{"id');
    const run = () => heldRoad(dir, 'J-1', async () => {
      talksAt(file);
      return { ok: true };
    });
    for (let n = 0; n < 2; n += 1) assert.equal((await run()).code, 'held');
    assert.equal(rows(dir).length, 1);
    assert.match(rows(dir)[0].why, /lettering-talks\.json/);
    fs.writeFileSync(file, '[]');
    assert.equal((await run()).ok, true);
    assert.deepEqual(rows(dir), []);
  });

test('a row stays while its file is broken, whatever else the order makes',
  async () => {
    const dir = tmp();
    const shot = path.join(dir, 'p1-shot.png');
    fs.writeFileSync(shot, '');
    const said = `unreadable: the kept picture ${shot} cannot be read (x)`;
    assert.equal((await step(dir, () => { throw new Error(said); })).code,
      'held');
    // another piece makes well, then one fails for another reason
    await step(dir, () => {});
    await step(dir, () => { throw new Error('the seat is down'); });
    assert.equal(rows(dir).length, 1);
    assert.match(rows(dir)[0].why, /p1-shot\.png/);
    fs.writeFileSync(shot, 'png');
    await step(dir, () => {});
    assert.deepEqual(rows(dir), []);
  });

test('two files broken are both named until each reads', async () => {
  const dir = tmp();
  const [a, b] = ['a.png', 'b.png'].map((f) => path.join(dir, f));
  for (const f of [a, b]) {
    fs.writeFileSync(f, '');
    await step(dir, () => { throw new Error(
      `unreadable: the kept picture ${f} cannot be read (x)`); });
  }
  assert.match(rows(dir)[0].why, /a\.png.*b\.png/);
  fs.writeFileSync(a, 'png');
  await step(dir, () => {});
  assert.doesNotMatch(rows(dir)[0].why, /a\.png/);
  assert.match(rows(dir)[0].why, /b\.png/);
});

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452'
  + '00000001000000010806000000' + '1f15c489'
  + '0000000a49444154789c636000000002000148afa471'
  + '0000000049454e44ae426082', 'hex');

test('a half cover already on disk is held on one row, never used',
  async () => {
    const [dir, bought] = [tmp(), []];
    const { picture } = pictureSteps({ dir: () => dir, standIns: true,
      make: async () => { bought.push(1); return { bytes: PNG }; },
      finish: async () => ({}) });
    const run = () => step(dir, () => picture('c', 'o', 'p1',
      { kind: 'post', picture: 'a cup' }));
    assert.equal((await run()).ok, true);
    const file = path.join(dir, fs.readdirSync(dir)
      .find((f) => f.endsWith('.png')));
    fs.writeFileSync(file, PNG.subarray(0, 40));
    for (let n = 0; n < 2; n += 1) assert.equal((await run()).code, 'held');
    assert.equal(bought.length, 1);
    assert.equal(rows(dir).length, 1);
    assert.match(rows(dir)[0].why, /kept picture .*not whole/);
  });

test('a kill in the middle of the write leaves nothing under the name',
  async (t) => {
    const [dir, bought] = [tmp(), []];
    const { picture } = pictureSteps({ dir: () => dir, standIns: true,
      make: async () => { bought.push(1); return { bytes: PNG }; },
      finish: async () => ({}) });
    const real = fs.writeFileSync;
    t.mock.method(fs, 'writeFileSync', (f, data, ...rest) => {
      real(f, Buffer.from(data).subarray(0, 9), ...rest);
      throw new Error('killed');
    });
    await assert.rejects(picture('c', 'o', 'p1',
      { kind: 'post', picture: 'a cup' }), /killed/);
    t.mock.restoreAll();
    assert.deepEqual(fs.readdirSync(dir).filter((f) => f.endsWith('.png')),
      []);
  });
