// A held run leaves one record shape on both roads, ends the run with its
// sentence, and is never taken as finished. The host tells the Account
// Manager from these records (4rd, 4k).
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';

const { approveCommand } = await import('./lib/approve-command.mjs');
const { falDoor } = await import('./lib/people-door.mjs');
const { makePeopleSet } = await import('./lib/social-people.mjs');
const { heldError, heldRow } = await import('./lib/held-row.mjs');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'held-'));
const FIELDS = ['kind', 'order', 'matter', 'seat', 'to', 'why', 'at'];
const sentence = (s) => /^[A-Z][^\n]*[^.]\.$/.test(s);

test('4rd: an approval held for no reason leaves the one record, prints its '
  + 'sentence and exits non-zero', async () => {
  const order = { jobNumber: 'C-0001-J001' };
  const said = [];
  const { log, error } = console;
  console.log = console.error = (...a) => said.push(a.join(' '));
  try {
    await approveCommand('order.json', 'scope-change', { about: 'more posts' },
      { read: () => order, write: () => {},
        ask: async () => ({ verdict: 'approve' }) });
  } finally { Object.assign(console, { log, error }); }
  const code = process.exitCode;
  process.exitCode = 0;
  assert.equal(code, 1);
  const [row] = order.approvals;
  // an unusable reply is carried with why it could not be read
  assert.deepEqual(Object.keys(row), [...FIELDS, 'unclear']);
  assert.ok(row.unclear.trim().length > 0, row.unclear);
  assert.deepEqual([row.kind, row.order, row.matter, row.to],
    ['held', 'C-0001-J001', 'scope-change', 'account-manager']);
  assert.ok(sentence(row.why), row.why);
  assert.ok(said.includes(row.why), said.join('\n'));
});

/** Every paid or model seam of the people door, stood in. */
const stands = () => ({ premake: openGate(), check: {},
  config: config(false), look: async () => ({ ok: true, youngest: 40 }),
  media: { makeUpload: (_k, label) => ({ label }),
    planFalEndpoint: () => ({}) },
  small: async () => ({ text: '{"people":false,"under21":false}' }),
  judge: async () => ({ believed: false, change: 'waxy', words: 'Waxy.' }),
  run: async () => ({ ok: true, files: [Buffer.from('p')], cost: 1 }) });

function door(dir, more = {}) {
  const said = (task) => (task.includes('"stands"')
    ? ruled('Hands only.', false) : task.includes('"settled"')
      ? JSON.stringify({ settled: false, words: 'Waxy.' })
      : had('I have it.'));
  const model = fakeModel({ talk: (c) => said(String(c.task)) });
  return falDoor({ ...stands(), ...more, job: 'C-0001-J001', dir,
    ask: (c) => model({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) }) });
}

test('4k: a held picture leaves the same record and throws its sentence',
  async () => {
    const dir = tmp();
    const e = await door(dir).make({ prompt: 'a desk', ratio: '4:5',
        piece: 'p1 cover',
      people: false }).catch((x) => x);
    const rows = JSON.parse(fs.readFileSync(
      path.join(dir, 'people', 'held.json'), 'utf8'));
    assert.equal(rows.length, 1);
    assert.deepEqual(Object.keys(rows[0]), FIELDS);
    assert.deepEqual([rows[0].kind, rows[0].order, rows[0].seat, rows[0].to],
      ['held', 'C-0001-J001', 'quality-reviewer', 'account-manager']);
    assert.ok(sentence(rows[0].why), rows[0].why);
    assert.ok(e.message.startsWith(rows[0].why), e.message);
    assert.deepEqual(e.held, rows[0]);
  });

const row = heldRow({ order: 'J1', matter: 'm', seat: 'copywriter',
  why: 'it is held',
  at: '2026-12-25T00:00:00.000Z' });

test('4k: a held person or frame is never a stand-in', async () => {
  const character = { id: 'c1', dress: 'smart casual', sheet: 'A person.' };
  const set = (more) => makePeopleSet({ character, scenes: ['a shop'],
    ...more });
  const stop = async () => { throw heldError(row); };
  await assert.rejects(set({ make: stop, edit: stop }), /It is held\./);
  await assert.rejects(set({ person: stop, make: stop, edit: stop }),
    /It is held\./);
});

test('4k: a run that meets a hold exits non-zero with the sentence', () => {
  const run = spawnSync(process.execPath, ['--input-type=module', '-e',
    `import { heldError } from './tools/lib/held-row.mjs';
throw heldError(${JSON.stringify(row)});`], { encoding: 'utf8' });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /It is held\./);
});

const { pictureOrStandIn } = await import('./lib/social-pictures.mjs');

test('4k: the stand-in picture never takes a held run for finished',
  async () => {
    process.env.MF_JOBS_ROOT = tmp();
    await assert.rejects(pictureOrStandIn({ prompt: 'a baker', ratio: '4:5',
      job: 'INT-held', dir: tmp(), people: true, piece: 'p1 cover',
      ...stands(),
      small: async () => ({ text: JSON.stringify({ who: 'a baker',
        sex: 'woman', age: 34, dress: 'casual-modest', people: true,
        under21: false }) }),
      ask: async () => { throw heldError(row); } }), /It is held\./);
  });

const { shootJudged } = await import('./lib/people-shoot.mjs');

test('4k: a shot stopped by an earlier ruling is a held run too', async () => {
  const gate = () => ({ order: 'Hands only.', releases: 0, kinds: [],
    how: 'no further take is bought' });
  const take = async () => assert.fail('a take was bought');
  await assert.rejects(shootJudged({ first: take, fresh: take, change: take,
    faceless: take, judge: take, gate, files: { filed: () => false },
    held: (why) => heldRow({ order: 'J1', matter: 'm', seat: 'copywriter', why,
      at: 'a' }) }),
  (e) => !!e.held && /Ruled: Hands only\./.test(e.message));
});

test('4k: a scene held under a ruling says so again as a held run',
  async () => {
    const dir = tmp();
    // code passes the take and the judge says no, so the manager rules
    const empty = { look: async () => ({ ok: true, youngest: 'nobody' }) };
    const run = () => door(dir, empty).make({ prompt: 'a desk', ratio: '4:5',
        piece: 'p1 cover',
      people: false }).catch((e) => e);
    const first = await run();
    // the filed takes are of other inputs now: nothing is replayed
    fs.rmSync(path.join(dir, 'takes'), { recursive: true });
    const again = await run();
    // one record a work: the second run ends with the first's sentence
    assert.deepEqual(again.held, first.held);
    assert.ok(again.held, again.message);
  });
