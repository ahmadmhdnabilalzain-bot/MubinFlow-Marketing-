// Every step of every order table, through the slot names the jobs write,
// and every row of the clock table gets one agent of org/org.json
// (owner's order, task 4). Run with: node --import tsx --test
import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { everyTask, rosterOf, runtimeOf } from './lib/every-task.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (f) => import(`../packages/worker-service/src/${f}.ts`);
const { seatOfSlot } = await at('step-seats');
const { jobAgent, JOBS } = await at('jobs-table');
const roster = new Set(rosterOf(root));
const tasks = everyTask(root, await runtimeOf(root));

const TABLES = { 'website-client-step': 'website', 'website-step': 'website',
  'website-held-step': 'website', 'logo-step': 'logo',
  'search-step': 'search', 'schedule-step': 'schedule', 'ads-step': 'ads' };

for (const [kind, order] of Object.entries(TABLES)) {
  test(`every ${kind} has an agent by every slot name`, () => {
    const steps = tasks.filter((t) => t.kind === kind).map((t) => t.name);
    assert.ok(steps.length, `no ${kind} read`);
    // the two forms a job writes, and the second with its round
    const none = steps.flatMap((s) => [s, `o1:${s}`, `o1:${s}:2`])
      .filter((slot) => !roster.has(seatOfSlot(`${order}-order:o1`, slot)));
    assert.deepEqual(none, []);
  });
}

test('every clock job has an agent, or is an order whose steps do', () => {
  assert.ok(JOBS.length);
  const walked = Object.values(TABLES).map((o) => `${o}-order`);
  // an order's loop names none: the step's seat is told (walked above)
  const none = JOBS.filter((r) => !walked.includes(r.id))
    .flatMap((r) => [r.id, `${r.id}:o1`])
    .filter((name) => !roster.has(jobAgent(name)));
  assert.deepEqual(none, []);
  const two = JOBS.filter((r) => walked.includes(r.id) && r.agent);
  assert.deepEqual(two, [], 'an order loop names no agent of its own');
});

test('a step or job nobody declared gets none', () => {
  assert.equal(seatOfSlot('logo-order:o1', 'o1:nonsense:2'), undefined);
  assert.equal(jobAgent('nonsense:o1'), undefined);
});
