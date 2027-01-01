// A task has one agent because its door refuses any other (the owner's
// order, task 4); here each door is tried, and each way round it planted.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { everySource, goneRound } from './lib/every-task-round.mjs';
import { sourceOf } from './lib/every-task-text.mjs';
import { rosterOf } from './lib/every-task.mjs';
import { writeList } from './lib/held-list.mjs';
import { heldRow, heldSeat } from './lib/held-row.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const roster = new Set(rosterOf(root));
const at = (p) => import(`../packages/${p}.ts`);
const { openTeamRow, changeTeamRow, rowSeat } = await at(
  'contract/src/marketing-team-door');
const { MarketingAlarm, MarketingAction } = await at('contract/src/index');
const { agentOfUnit } = await at('host-prod/src/config');
const { JOBS } = await at('worker-service/src/jobs-table');

const kept = (rows = {}) => ({ rows,
  get: async (c, k) => rows[`${c}/${k}`],
  put: async (c, k, v) => { rows[`${c}/${k}`] = v; },
});
const ROW = { client: 'c', kind: 'x', at: 'a', status: 'open' };

test('the team queue takes no row without one of the agents', async () => {
  for (const seat of [undefined, 'ghost-agent', 'visitor', 'person']) {
    const r = kept();
    await assert.rejects(openTeamRow(r, 'k', { ...ROW, seat }),
      /not one of the agents/);
    assert.deepEqual(r.rows, {});
  }
});

test('a change cannot name another; an old row stays open', async () => {
  const r = kept({ 'senior-queue/k': { ...ROW } });
  await assert.rejects(changeTeamRow(r, 'k', { seat: 'ghost-agent' }),
    /not one of/);
  assert.equal(await changeTeamRow(r, 'k', { status: 'cleared' }), true);
  assert.deepEqual(r.rows['senior-queue/k'],
    { ...ROW, status: 'cleared' });
});

test('in production the matter is kept, for the account manager',
  (t) => {
    const said = t.mock.method(console, 'error', () => {});
    const was = process.env.NODE_TEST_CONTEXT;
    delete process.env.NODE_TEST_CONTEXT;
    try {
      assert.equal(rowSeat('ghost-agent', 'a row'), 'account-manager');
    } finally { process.env.NODE_TEST_CONTEXT = was; }
    assert.equal(said.mock.callCount(), 1);
  });

test('a held row asks one of the agents', () => {
  for (const seat of ['visitor', 'ghost-agent', 's']) {
    assert.throws(() => heldRow({ order: 'J1', matter: 'm', seat,
      why: 'w', at: 'a' }), /not one of the agents/);
  }
});

const agentRefused = (schema, key, value) => {
  const got = schema.safeParse({ [key]: value });
  return got.error.issues.some((i) => i.path[0] === key);
};

test('an alarm and an action of an unknown agent are refused', () => {
  assert.ok(agentRefused(MarketingAlarm, 'owner', 'ghost-agent'));
  assert.ok(agentRefused(MarketingAction, 'agent', 'ghost-agent'));
});

test('a unit is its row\'s or its task\'s agent', () => {
  assert.equal(agentOfUnit({ kind: 'daily-read' }), 'marketing-analyst');
  assert.equal(agentOfUnit({ kind: 'agent-run',
    payload: { task: { agent: 'copywriter' } } }), 'copywriter');
  assert.equal(agentOfUnit({ kind: 'nonsense' }), undefined);
  assert.equal(agentOfUnit({ kind: 'agent-run' }), undefined);
});

test('every row of the running clock table has an agent', () => {
  assert.ok(JOBS.length);
  assert.deepEqual(JOBS.filter((r) => !roster.has(r.agent)), []);
});

/** Every seat, owner and producer of org/ that is not an agent. */
function strangers(value, file, out) {
  if (!value || typeof value !== 'object') return out;
  for (const [key, v] of Object.entries(value)) {
    if (['seat', 'owner', 'producer'].includes(key)) {
      for (const one of [v].flat()) {
        // `all`: a class of release every agent does
        if (typeof one === 'string' && !roster.has(one) && !(one === 'all'
          && file.startsWith('release-policy/'))) {
          out.push(`${file}: ${key} ${one}`);
        }
      }
    }
    strangers(v, file, out);
  }
  return out;
}
// schemas; the Arabic gate's two reads; the owner's points on a guide
const NOT_TASKS = /^(shapes|client-arabic|guide-coverage)[\\/]/;
const orgFiles = () => fs.readdirSync(path.join(root, 'org'),
  { recursive: true }).filter((f) => f.endsWith('.json')
  && !NOT_TASKS.test(f));
const orgOf = (f) => JSON.parse(fs.readFileSync(path.join(root, 'org', f),
  'utf8'));

test('org/: every seat, owner and producer is an agent', () => {
  assert.deepEqual(orgFiles().flatMap((f) => strangers(orgOf(f), f, [])),
    []);
  const planted = { matters: { x: { seat: 'ghost-agent' } } };
  assert.equal(strangers(planted, 'approvals.json', []).length, 1);
});

const src = sourceOf(root);
/** What is named when `code` is a file of its own at `rel`. */
const planted = (code, rel = 'tools/lib/visit/planted.mjs') =>
  goneRound(sourceOf(root, { [rel]: code }), [rel]);

const ROUND = [
  "await r.put('senior-queue', k, row);",
  "await r.putIfAbsent(TEAM_QUEUE, k, row);",
  "await r.set(TEAM_MATTERS, k, row);",
  "await r.update('senior-queue', k, row);",
  "const DESK = 'senior-queue';\nawait r.put(DESK, k, row);",
  "import { TEAM_QUEUE as Q } from 'x';\nawait r.change(Q, k, f);",
  "await write(r, TEAM_QUEUE, k, row);",
  "db.query(\"insert into host_kv values ('svc/senior-queue', $1)\");",
  "db.query('insert into queue_units (id) values ($1)');",
  "import { enqueue } from '@payroll/marketing-queue';",
  "import { writeList } from './held-list.mjs';\nwriteList(f, rows);",
  "order.approvals.push({ kind: 'held', order: 'J' });",
  "import * as c from '@payroll/contract';\nr.put(c.TEAM_QUEUE, k, v);",
  "import * as h from './held-list.mjs';\nh.writeList(f, rows);",
  "export const DESK = TEAM_QUEUE;",
  "export { TEAM_QUEUE as DESK } from '@payroll/contract';",
  "fs.writeFileSync(path.join(d, 'held.json'), JSON.stringify(rows));",
  "order.approvals.push(heldRow(more));",
  "const h = await import('./held-list.mjs');\nh.writeList(f, rows);",
  "const q = await import('@payroll/marketing-queue');\nq.enqueue(u);",
  "export const DESK = TEAM_MATTERS;",
  "export { TEAM_MATTERS as DESK } from '@payroll/contract';",
  "import * as q from '@payroll/marketing-queue';\nawait q.enqueue(u);",
  "import * as q from '../../packages/queue/src/index';\nq.enqueue(u);",
  "import { writeList } from './held-list';\nwriteList(f, rows);",
  "const h = await import('./held-list');\nh.writeList(f, rows);",
  "order.approvals.push(row);",
  "(order.approvals ?? []).push(row);",
];
test('every way round a door is named', () => {
  for (const code of ROUND) {
    assert.equal(planted(code).length > 0, true, code);
  }
});

test('a read goes round nothing', () => {
  assert.deepEqual(planted("const Q = 'senior-queue';\n"
    + 'await r.get(Q, k);\nawait r.list<Row>(TEAM_QUEUE);'), []);
});

test('nobody goes round a door, at any depth', () => {
  const files = everySource(src);
  assert.ok(files.includes('tools/lib/visit/rental.mjs'));
  assert.deepEqual(goneRound(src, files), []);
});

test('a live run files a stranger\'s held row for the manager', () => {
  const had = process.env.NODE_TEST_CONTEXT;
  delete process.env.NODE_TEST_CONTEXT;
  try {
    const row = heldRow({ order: 'J1', matter: 'm', seat: 'gateway',
      why: 'it is held' });
    assert.equal(row.seat, 'account-manager');
  } finally {
    process.env.NODE_TEST_CONTEXT = had;
  }
});

test('both copies of the rule agree for every agent and a stranger', () => {
  for (const id of [...rosterOf(root), 'ghost-agent']) {
    const told = (run) => {
      try { return run(); } catch { return 'refused'; }
    };
    assert.equal(told(() => heldSeat(id, 'm')),
      told(() => rowSeat(id, 'm')), id);
  }
});

test('a held list takes no new row of a stranger', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'door-'));
  const file = path.join(dir, 'held.json');
  const old = { matter: 'old', seat: 'producer', why: 'an old hold' };
  fs.writeFileSync(file, JSON.stringify([old]));
  writeList(file, [old]);
  assert.throws(() => writeList(file, [old, { matter: 'new',
    seat: 'ghost-agent' }]), /not one of the agents/);
  fs.rmSync(dir, { recursive: true, force: true });
});
