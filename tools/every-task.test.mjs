// The owner's order (task 4): no task without a specific agent. The list
// is derived from the code (tools/lib/every-task.mjs); a planted task
// with no agent, an unknown agent or two owners turns it red.
// A talk answered "by any agent" (consult, escalation, ...) is bounded
// by the roster alone: an id off it is refused when the talk is run
// (talks.mjs, the tool's input type), so the roster is its whole list.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  everyTask, faults, rosterOf, runtimeOf, said,
} from './lib/every-task.mjs';
import { INVENTORY, inventory, unlisted } from './lib/every-task-list.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const roster = rosterOf(root);
const runtime = await runtimeOf(root);
const tasks = everyTask(root, runtime);

/** The faults of the planted task `name`, the source `rel` changed. */
function plant(rel, from, to, name) {
  const text = read(rel);
  assert.ok(text.includes(from), `${rel} has no ${from}`);
  const found = everyTask(root, runtime,
    { [rel]: text.replace(from, to) })
    .filter((t) => t.name === name);
  assert.ok(found.length, `the planted task ${name} is not listed`);
  return faults(found, roster).map((f) => f.why);
}

/** The faults of a row added to the running clock table. */
function job(who) {
  const jobs = [{ id: 'planted', every: 'day', hour: 1, what: 'x', ...who },
    ...runtime.jobs];
  const found = everyTask(root, { ...runtime, jobs })
    .filter((t) => t.name === 'planted');
  assert.ok(found.length, 'the planted job is not listed');
  return faults(found, roster).map((f) => f.why);
}

const PLANTS = [
  ['a job with no agent', {}, 'no agent'],
  ['a job with an unknown agent', { agent: 'ghost-agent' },
    'unknown agent ghost-agent'],
  ['a job with two owners', { agent: 'copywriter', seat: 'web-developer' },
    'two owners copywriter, web-developer'],
];
for (const [what, who, why] of PLANTS) {
  test(`planted: ${what} is found`, () => {
    assert.deepEqual(job(who), [why]);
  });
}

test('planted: a job with one rostered agent passes', () => {
  assert.deepEqual(job({ agent: 'copywriter' }), []);
});

test('planted: a runner step with no agent is found', () => {
  assert.deepEqual(plant('packages/host-prod/src/runner-steps.ts',
    '{ id: "commerce-release"', '{ id: "planted", everyMs: MIN, run: '
    + '() => undefined },\n    { id: "commerce-release"', 'planted'),
  ['no agent']);
});

test('planted: a talk answered by an unknown agent is found', () => {
  assert.deepEqual(plant('org/talk-channels.json', '"channels": [',
    '"channels": [\n  {"id": "planted", "answerer": "ghost-agent"},',
    'planted'), ['unknown agent ghost-agent']);
});

test('planted: a talk with no answerer is found', () => {
  assert.deepEqual(plant('org/talk-channels.json', '"channels": [',
    '"channels": [\n  {"id": "planted"},', 'planted'), ['no agent']);
});

test('planted: a document with two producers is found', () => {
  assert.deepEqual(plant('org/artifacts.json', '"artifacts": [',
    '"artifacts": [\n  {"id": "planted", "producer": '
    + '["copywriter", "web-developer"], "signOff": null},', 'planted'),
  ['two owners copywriter, web-developer']);
});

test('planted: a step declared for an unknown agent is found', () => {
  const seatOf = (order, step) => (step === 'kit' ? 'ghost-agent'
    : runtime.seatOf(order, step));
  const found = everyTask(root, { ...runtime, seatOf })
    .filter((t) => t.kind === 'logo-step' && t.name === 'kit');
  assert.deepEqual(faults(found, roster).map((f) => f.why),
    ['unknown agent ghost-agent']);
});

test('planted: a step nobody declared is found', () => {
  assert.deepEqual(plant('packages/worker-service/src/logo-order.ts',
    '[!has(ev, "intake"), "intake"],',
    '[!has(ev, "intake"), "intake"],\n    [true, "planted"],', 'planted'),
  ['no agent']);
});

test('planted: a tool nobody holds is found', () => {
  const rel = 'packages/contract/src/marketing-tools.ts';
  const head = 'export const MARKETING_TOOLS = {';
  assert.deepEqual(plant(rel, head, `${head}\n  planted: {},`, 'planted'),
    ['no agent']);
});

test('planted: a tool held by an unknown agent is found', () => {
  const holders = { ...runtime.holders, web_read: ['ghost-agent'] };
  const found = everyTask(root, { ...runtime, holders })
    .filter((t) => t.name === 'web_read' && t.kind === 'tool');
  assert.deepEqual(faults(found, roster).map((f) => f.why),
    ['unknown agent ghost-agent']);
});

test('planted: a talk value off the roster is found', () => {
  assert.deepEqual(plant('tools/lib/study-talk.mjs',
    "answerer: 'film-editor'", "answerer: 'ghost-agent'", 'study-sheet'),
  ['no agent']);
  assert.deepEqual(plant('tools/lib/page-review-talk.mjs',
    "const MAKER = 'web-developer'", "const MAKER = 'ghost-agent'",
    'page-review'), ['unknown agent ghost-agent']);
});

test('planted: a door with no agent is found', () => {
  const doorSeat = (route) => (route === '/team/queue' ? undefined
    : runtime.doorSeat(route));
  const found = everyTask(root, { ...runtime, doorSeat })
    .filter((t) => t.name.startsWith('team/queue/actions.ts'));
  assert.ok(found.length);
  assert.deepEqual(faults(found, roster).map((f) => f.why),
    found.map(() => 'no agent'));
});

test('every kind of source is read', () => {
  const kinds = new Set(tasks.map((t) => t.kind));
  for (const k of ['document-make', 'website-step', 'clock-job', 'talk',
    'runner-step', 'queue-kind', 'order-machine', 'tool', 'seat-call',
    'held-row', 'team-row', 'alarm', 'seat-task', 'queued-unit',
    'tool-step', 'client-message', 'person-step', 'support-topic',
    'web-action', 'web-route', 'billing', 'client-action']) {
    assert.ok(kinds.has(k), `no task of kind ${k}`);
  }
});

test('every task has exactly one agent of the roster', () => {
  const bad = faults(tasks, roster).map(said);
  assert.equal(bad.length, 0, `${bad.length} tasks:\n${bad.join('\n')}`);
});
