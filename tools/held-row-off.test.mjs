// A held row for work that waits on a source leaves the order FILE once the
// work goes on after the draft's say.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { draftSay } from './lib/draft-say.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, v) => fs.writeFileSync(f, JSON.stringify(v));

const NEED = 'creative-brief';
const ROW = { kind: 'held', matter: 'used/production-plan' };
const fine = async ({ task }) => JSON.stringify(Object.fromEntries(
  [...task.matchAll(/^## (\S+@\d+)$/gm)]
    .map(([, at]) => [at, { words: `Mine on ${at}.`, wrong: false }])
    .concat([['own', { wrong: false }]])));

/** `order` with the draft `production-plan` is built from, and the row. */
function withDraft(file) {
  const draft = path.join(path.dirname(file), `${NEED}.json`);
  fs.writeFileSync(draft, JSON.stringify({ of: NEED }));
  const order = read(file);
  write(file, { ...order, approvals: [ROW], records: [...order.records
    ?? [], { artifact: NEED, role: 'creative-director', kind: 'make',
    version: 1, files: [draft] }] });
}

const rows = (file) => (read(file).approvals ?? [])
  .filter((r) => r.matter === ROW.matter);

test('the draft say takes the row off the file', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'row-off-'));
  const file = path.join(dir, 'order.json');
  write(file, { services: ['website'] });
  withDraft(file);
  assert.equal(await draftSay({ file, artifact: 'production-plan',
    seat: fine }), undefined);
  assert.deepEqual(rows(file), []);
});

test('a later hold after a clean hand-in is told', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'row-off-'));
  const file = path.join(dir, 'order.json');
  write(file, { jobNumber: 'WL-1', services: ['website'] });
  withDraft(file);
  write(file, { ...read(file), approvals: [{ ...ROW, order: 'WL-1',
    seat: 'producer', to: 'account-manager', why: 'An old hold.' }] });
  const go = (seat) => draftSay({ file, artifact: 'production-plan', seat });
  await go(fine);
  const draft = path.join(dir, 'brief-2.json');
  fs.writeFileSync(draft, JSON.stringify({ of: NEED, changed: true }));
  const order = read(file);
  write(file, { ...order, records: [...order.records, { artifact: NEED,
    role: 'creative-director', kind: 'make', version: 2,
    files: [draft] }] });
  const held = await go(async (q) => JSON.stringify({
    ...JSON.parse(await fine(q)),
    own: { wrong: true, words: 'It names no day.' } }));
  assert.match(held, /names no day/);
  assert.deepEqual(rows(file).map((r) => /names no day/.test(r.why)),
    [true]);
});
