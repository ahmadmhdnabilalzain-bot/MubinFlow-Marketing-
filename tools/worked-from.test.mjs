// A seat names the pool files it worked from; the door checks each claim
// against what it sent and what was written, and records no words.
import './lib/open-hold-for-tests.mjs';
import { test, beforeEach } from 'node:test';
import { barAnswer } from './lib/sector-bar-testkit.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { withSectorBar } from './lib/sector-bar-door.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claimsOf, checkClaims } from './lib/worked-from.mjs';
import { gatedCommand, readUsage, withUsage, writeCap } from './lib/usage.mjs';

let root;
beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'worked-'));
  fs.writeFileSync(path.join(root, 'a.md'),
    'Never promise a ranking position to any client.\n');
});

const said = 'G1: kept short; worked: a.md :: Never promise a ranking '
  + 'position\nworked: b.md :: anything at all here';

test('claims are read from the closing line', () => {
  assert.deepEqual(claimsOf(said), [
    { file: 'a.md', rule: 'Never promise a ranking position' },
    { file: 'b.md', rule: 'anything at all here' }]);
  assert.deepEqual(claimsOf('G1: short'), []);
});

test('a claim is checked against what was sent and written', () => {
  const carried = { whole: ['a.md'], part: {} };
  const check = (work, c = carried) => checkClaims(claimsOf(said),
    { root, carried: c, work });
  assert.deepEqual(check('We never promise a ranking position.'), [
    { file: 'a.md', is: 'checked', shown: true },
    { file: 'b.md', is: 'not sent', shown: false }]);
  assert.equal(check('Other words.')[0].shown, false);
  const wrong = checkClaims([{ file: 'a.md', rule: 'always promise it' }],
    { root, carried, work: '' });
  assert.equal(wrong[0].is, 'rule not in the file');
});

test('the door records the checked claims, never the words', async () => {
  const spec = { provider: 'anthropic', model: 'claude-opus-5-5',
    units: { tokensIn: 10, tokensOut: 5 } };
  const dir = path.join(root, 'internal', 'INT-test');
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
  const got = { text: 'An answer.\n<guides>G1: x\nworked: '
    + 'skills/nope/x.md :: a rule of four words</guides>', costUsd: 0.01 };
  // a website call names its order and answers its sector bar (5af)
  const order = { orderId: 'o-1', sector: 'software', signed: [] };
  got.text += barAnswer({ bar: { points: barFor(order).points } });
  await withSectorBar(() => order, () => withUsage({ job: 'INT-test',
    step: 'gate-1', role: 'arabic-seat', service: 'website', root },
  () => gatedCommand(spec, async () => got)));
  assert.equal(got.text, 'An answer.');
  const line = readUsage(dir).at(-1);
  assert.deepEqual(line.pool.worked, [{ file: 'skills/nope/x.md',
    is: 'not sent', shown: false }]);
  assert.ok(!JSON.stringify(line).includes('a rule of four words'));
});
