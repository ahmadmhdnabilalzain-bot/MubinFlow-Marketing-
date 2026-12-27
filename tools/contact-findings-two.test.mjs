// A second finding for an owner whose contact talk is still open is not
// swallowed: the check goes on failing with it, and it gets a talk of its
// own once the first is closed. Real talk code, a stand-in specialist.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { closeFindings, openFindings } from './lib/contact-talk.mjs';

const finding = (problem) => ({ owner: 'web-developer', page: 'contact',
  problem, recommendation: 'mend it' });
const A = finding('the form has no label');
const B = finding('the map link is dead');

test('the second finding waits, then has its own talk', async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'two-f-')),
    'order.json');
  fs.writeFileSync(file, '{"jobNumber":"J1"}');
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'))
    .contactTalks;
  const say = async () => '{"settled":true,"words":"Put right."}';
  const dir = path.dirname(file);
  const ctx = { file, jobNumber: 'J1', deps: { jobsRoot: dir,
    ask: async (q) => ({ model: q.model, costUsd: 0, text: await say() }) } };
  const at = { file, dir, jobNumber: 'J1', say, ctx };
  await openFindings(at, 's1', [A], [], new Set());
  const waits = await openFindings(at, 's2', [A, B], [], new Set());
  assert.deepEqual(waits, [], 'a second talk over an open one');
  assert.equal(read().length, 1);
  await closeFindings(at, 's3', []);
  assert.equal(read()[0].state, 'confirmed');
  await openFindings(at, 's3', [B], [], new Set());
  const [first, second] = read();
  assert.ok(second.question.includes(B.problem), 'B was swallowed');
  assert.ok(!first.question.includes(B.problem));
});
