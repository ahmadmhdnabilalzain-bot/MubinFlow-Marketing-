import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkPlan, readRatios, pickSize } from './check-picture-plan.mjs';

const SRC = new URL(
  '../packages/media-gen/src/google-current-rules.ts', import.meta.url);
const table = readRatios(fs.readFileSync(SRC, 'utf8'));

const plan = ({ size = '2048 by 1152', prompt = 'A glowing ring on a '
  + 'dark floor. No people and no lettering.', total = 4 } = {}) => [
  '# Plan', 'Model: Nano Banana 3. Every call counts against the cap of 25.',
  '', `> Wide picture, ${size}. ${prompt}`, '', `Total at most ${total}.`,
].join('\n');

const whys = (text) => checkPlan(text, table).map((f) => f.why);

test('a clean plan has no findings', () => {
  assert.deepEqual(checkPlan(plan(), table), []);
});

test('the table is read from the adapter source', () => {
  assert.equal(pickSize(table, 2048, 1152), '2720x1530');
});

test('a size no ratio holds fails, naming the line', () => {
  const f = checkPlan(plan({ size: '1000 by 1000 and 9000 by 9000' }),
    table);
  assert.equal(f.length, 1);
  assert.equal(f[0].line, 4);
  assert.match(f[0].why, /9000x9000/);
});

test('more than two negative phrases fail', () => {
  const w = whys(plan({ prompt: 'No clutter, not busy, without noise.' }));
  assert.match(w[0], /3 negative/);
});

test('people, lettering or a logo asked for inside the art fail', () => {
  assert.match(whys(plan({ prompt: 'A logo mark on the ring.' }))[0],
    /"logo"/);
  assert.match(whys(plan({ prompt: 'A woman beside the ring.' }))[0],
    /"woman"/);
  assert.match(whys(plan({ prompt: 'Lettering across the top.' }))[0],
    /"Lettering"/);
});

test('calls over the stated cap fail', () => {
  assert.match(whys(plan({ total: 30 }))[0], /exceed the cap of 25/);
});

test('a plan that cannot be read fails with the reason', () => {
  const w = whys('nothing here');
  assert.ok(w.some((x) => /Nano Banana 3/.test(x)));
  assert.ok(w.some((x) => /cap/.test(x)));
});

test('a table row prompt is checked', () => {
  const t = plan() + '\n\n| Slot | Size | Prompt |\n| --- | --- | --- |\n'
    + '| B1 | 2560x1440 | Show a logo\nnear the ring. |\n';
  assert.match(whys(t)[0], /"logo"/);
});
