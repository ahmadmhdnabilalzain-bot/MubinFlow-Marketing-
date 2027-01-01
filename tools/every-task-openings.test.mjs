// Each road by which the code opens a task is planted once: the task
// shows in the list, a fault of its agent is found, and the filed list
// of openings goes stale.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  everyTask, faultOf, faults, rosterOf, runtimeOf,
} from './lib/every-task.mjs';
import { filedIn, inventory, stale, unlisted } from './lib/every-task-list.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const roster = rosterOf(root);
const runtime = await runtimeOf(root);
const HOST = 'packages/worker-service/src/jobs.ts';
const filed = () => filedIn(root);

/** The list with `code` added to the end of the file `rel`, in a function
 * named `planted`; and that function's tasks. */
function opened(code, rel = HOST) {
  const text = `${read(rel)}\nasync function planted(e) {\n  ${code}\n}\n`;
  const tasks = everyTask(root, runtime, { [rel]: text });
  return { tasks, mine: tasks.filter((t) => / planted( |$)/.test(t.name)) };
}
const why = (t) => faultOf(t, roster);

const ROADS = [
  ['team-row', 'await fileMatter(e, "k", { seat: "copywriter" });'],
  ['team-row', 'await openTeamRow(e.records, "k", '
    + '{ client: "c", seat: "copywriter", status: "open" });'],
  ['team-row', 'await openTeamRowOnce(e.records, "k", '
    + '{ client: "c", seat: "copywriter", status: "open" });'],
  ['held-row', "fileHeld(file, { order: 'j', matter: 'm' });"],
  ['alarm', 'await marketingHeldAlarm(e.s, "c", "x", "y", "z", e.at, '
    + '"run", "copywriter");'],
  ['seat-task', 'await e.tx.create("c", "task", '
    + '{ id: "t", agent: "copywriter" });'],
  ['queued-unit', 'await e.queue.enqueue({ client: "c", '
    + 'kind: "daily-read" });'],
  ['client-message', 'await queueClientMessage(e, { client: "c" });'],
  ['held-row', "heldRow({ order: 'j', matter: 'm', seat: 'copywriter' });"],
  ['tool-step', "ask({ step: 'planted-step', seat: 'copywriter' });"],
];
for (const [kind, code] of ROADS) {
  test(`planted: a new ${kind} is listed, and the filed list lacks it`,
    () => {
      const { tasks, mine } = opened(code);
      assert.ok(mine.some((t) => t.kind === kind), `no ${kind} listed`);
      const gone = unlisted(filed(), tasks);
      assert.ok(gone.some((n) => n.startsWith(`${kind} `)), String(gone));
    });
}

test('planted: a team row with no agent is found', () => {
  const { mine } = opened('await openTeamRow(e.records, "k", '
    + '{ client: "c", status: "open" });');
  assert.deepEqual(mine.map(why), ['no agent']);
});

test('planted: an alarm for an agent outside the roster is found', () => {
  const { mine } = opened('await marketingHeldAlarm(e.s, "c", "x", "y", '
    + '"z", e.at, "run", "ghost-agent");');
  assert.deepEqual(mine.map(why), ['unknown agent ghost-agent']);
});

test('planted: a task with two agents is found', () => {
  const { mine } = opened('await e.tx.create("c", "task", { id: "t",\n'
    + '    agent: e.lead ? "copywriter" : "web-developer" });');
  assert.deepEqual(mine.map(why), ['two owners copywriter, web-developer']);
});

test('a row only brought up to date opens no task', () => {
  const { mine } = opened('await e.records.put("senior-queue", "k", '
    + '{ ...was, status: "closed" });');
  assert.deepEqual(mine, []);
});

test('every row says where it starts, who checks it and where it ends',
  () => {
    const all = everyTask(root, runtime);
    assert.ok(all.length > 900, `only ${all.length} rows`);
    for (const t of all) {
      const at = `${t.kind} ${t.name}`;
      assert.match(t.starts, /^[\w@./()[\]-]+:\d+$/, at);
      assert.ok(t.checker?.length, `${at}: no checker column`);
      assert.ok(t.ends?.length, `${at}: no end column`);
      assert.ok(['agent', 'code', 'client'].includes(t.by), at);
    }
  });

test('no two tasks share a kind and a name', () => {
  const names = everyTask(root, runtime).map((t) => `${t.kind} ${t.name}`);
  const twice = names.filter((n, i) => names.indexOf(n) !== i);
  assert.deepEqual(twice, []);
});

test('the filed list of openings holds what the code opens', () => {
  const tasks = everyTask(root, runtime);
  const run = 'run: node tools/every-task.mjs --write';
  assert.deepEqual(unlisted(filed(), tasks), [], run);
  // and nothing filed that the code no longer opens
  assert.deepEqual(stale(filed(), tasks), [], run);
  assert.deepEqual(filed(), inventory(tasks), run);
});

test('planted: a filed task the code no longer opens is found', () => {
  const tasks = everyTask(root, runtime);
  const old = filed();
  old['clock-job'] = [...old['clock-job'], 'gone-job'];
  old['gone-kind'] = ['gone'];
  assert.deepEqual(stale(old, tasks), ['clock-job gone-job',
    'gone-kind gone']);
});

test('a comma inside a quoted line does not move the alarm\'s owner', () => {
  const { mine } = opened('await marketingHeldAlarm(e.s, "c", "x", "y",\n'
    + '    "no table, so none", e.at, "run", "copywriter");');
  assert.deepEqual(mine.map((t) => t.owners), [['copywriter']]);
});

test('a template string nested in the line moves no argument', () => {
  const { mine } = opened('await marketingHeldAlarm(e.s, "c", "x", "y",\n'
    + '    `t ${e.no ? `${e.to} asks, and ${e.who}` : "}, ("}`,\n'
    + '    e.at, "run", "copywriter");');
  assert.deepEqual(mine.map((t) => t.owners), [['copywriter']]);
});

test('planted: an alarm that names no owner is a fault', () => {
  const { mine } = opened('await marketingHeldAlarm(e.s, "c", "x", "y", '
    + '"z", e.at, "run");');
  assert.deepEqual(mine.map(why), ['no agent']);
});

test('planted: a filed matter that names no seat is a fault', () => {
  const { mine } = opened('await fileMatter(e, "k", { client: "c" });');
  assert.deepEqual(mine.map(why), ['no agent']);
});

test('a task in an arrow with a parameter object takes its name', () => {
  const { tasks } = opened('await e.go();\n}\n'
    + 'const reader = ({ job, call = e.raw }) => async (png) => {\n'
    + "  ask({ step: 'arrow-step', seat: 'copywriter' });\n};\n{");
  const mine = tasks.filter((t) => t.kind === 'tool-step'
    && t.name.endsWith(' reader'));
  assert.equal(mine.length, 1);
});

test('a task that rests on a later gate or a named signer says so', () => {
  const tasks = everyTask(root, runtime);
  const of = (kind, name) => tasks.find((t) => t.kind === kind
    && t.name === name).checker;
  assert.equal(of('search-step', 'change-set'),
    'performance-lead, approval step');
  assert.equal(of('logo-step', 'routes'), 'client, pick step');
  assert.equal(of('support-topic', 'payment'),
    'account-manager, who reads and passes its words');
  assert.equal(of('document-make', 'concept-cards'), 'client-pick');
  assert.equal(of('search-step', 'handover'), 'none in the code');
});

test('every gate named is a later step of the same order', () => {
  const tasks = everyTask(root, runtime);
  let named = 0;
  for (const t of tasks) {
    const gate = /, ([\w-]+) step$/.exec(t.checker)?.[1];
    if (!gate) continue;
    const steps = tasks.filter((s) => s.kind === t.kind).map((s) => s.name);
    assert.ok(steps.indexOf(gate) > steps.indexOf(t.name),
      `${t.kind} ${t.name}: ${gate} is not after it`);
    named += 1;
  }
  assert.ok(named > 10, String(named));
});

test('every talk has its ruling, by one manager the engine picks', () => {
  const tasks = everyTask(root, runtime);
  const of = (kind) => tasks.filter((t) => t.kind === kind);
  const rulings = of('talk-ruling');
  assert.deepEqual(rulings.map((t) => t.name).sort(),
    of('talk').map((t) => t.name).sort());
  for (const t of rulings) {
    assert.ok(t.choices?.length || t.owners.length === 1, t.name);
  }
  const ruler = (name) => {
    const t = rulings.find((r) => r.name === name);
    return [...t.owners, ...t.choices ?? []];
  };
  assert.deepEqual(ruler('alarm-up'), ['managing-director']);
  const managers = new Set(roster.flatMap((a) => roster.map((b) =>
    runtime.ruler(a, b))));
  for (const t of rulings) {
    for (const r of ruler(t.name)) assert.ok(managers.has(r), r);
  }
});

test('a call whose seat is a variable has its row', () => {
  const calls = everyTask(root, runtime)
    .filter((t) => t.kind === 'seat-call');
  for (const file of ['points-seat.ts', 'ads-bidder.ts', 'ads-maker.ts']) {
    assert.ok(calls.some((t) => t.name.startsWith(`host-prod/${file}`)
      || t.name.startsWith(`${file}:`)), `no row for ${file}`);
  }
});

test('planted: a new call with a variable seat is listed', () => {
  const { mine } = opened('await ask({ role: who, system: "s" });');
  assert.ok(mine.some((t) => t.kind === 'seat-call'), 'no seat call');
});

test('a task a builder of the file makes has that agent', () => {
  const [legal] = everyTask(root, runtime).filter((t) =>
    t.kind === 'seat-task' && t.file.endsWith('legal-must-rows.ts'));
  assert.deepEqual(legal.owners, ['account-manager']);
});

test('planted: a builder\'s agent off the roster is found', () => {
  const { tasks } = opened('const made = (c) => ({ id: "t", client: c,\n'
    + '    agent: "ghost-agent" });\n  const row = made("c");\n'
    + '  await e.tx.create("c", "task", row);');
  // the row is named after the builder, the nearest function above it
  assert.deepEqual(faults(tasks, roster).map((f) => f.why),
    ['unknown agent ghost-agent']);
});

test('a row written straight into raiseHeld is listed with its `to`', () => {
  const rows = everyTask(root, runtime)
    .filter((t) => t.kind === 'held-row');
  for (const file of ['social-package.ts', 'social-undelivered.ts']) {
    const mine = rows.filter((t) => t.file.endsWith(file));
    assert.ok(mine.length, `no row for ${file}`);
    assert.deepEqual(mine[0].owners, ['account-manager'], file);
  }
});

test('planted: a raiseHeld row with no `to` is a fault', () => {
  const { mine } = opened('await raiseHeld(c, p, [{ order: "o",\n'
    + '    matter: "m", why: "w", at: "a" }]);');
  assert.deepEqual(mine.filter((t) => t.kind === 'held-row').map(why),
    ['no agent']);
});
