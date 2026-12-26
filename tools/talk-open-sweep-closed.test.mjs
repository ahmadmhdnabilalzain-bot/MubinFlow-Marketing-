// A run killed between "talk confirmed" and "row off" leaves a row on a
// closed talk: the host's pass takes it off, whatever the kind of talk.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { openRows } from './lib/held-rows.mjs';
import { withOutcome } from './lib/run-outcome.mjs';

const talk = (id, state) => ({ id, asker: 'copywriter', to: 'web-developer',
  state, turns: [] });
const row = (id) => ({ kind: 'held', order: 'J1', matter: id, talk: id,
  seat: 'web-developer', to: 'account-manager',
  why: `Talk ${id} is held: it is open.`, at: '2026-12-01T08:00:00Z' });
const put = (f, v) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
};
const KINDS = { people: ['people', 'talks.json'],
  media: ['docs', 'J1-make.talks.json'] };

function order(kind, talks, ids) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'closed-'));
  const file = path.join(dir, 'order.json');
  put(file, { jobNumber: 'J1', approvals: ids.map(row) });
  put(path.join(dir, ...KINDS[kind]), talks);
  return file;
}
const ok = (file) => withOutcome(file, async () => ({ ok: true }), 'J1');
const left = (file) => openRows(file, 'J1').map((r) => r.talk);

for (const kind of Object.keys(KINDS)) {
  test(`the row of a closed ${kind} talk goes, before an ok outcome`,
    async () => {
      const file = order(kind, [talk('t:1', 'confirmed')], ['t:1']);
      const said = await ok(file);
      assert.deepEqual(left(file), []);
      assert.equal(said.ok, true);
    });

  test(`the row of a replaced ${kind} talk goes`, async () => {
    const file = order(kind, [talk('t:1#2', 'confirmed')], ['t:1']);
    await ok(file);
    assert.deepEqual(left(file), []);
  });

  test(`an open ${kind} talk and an unreadable one keep their row`,
    async () => {
      const open = order(kind, [talk('t:1', 'answered')], ['t:1']);
      await ok(open);
      assert.deepEqual(left(open), ['t:1']);
      const cut = order(kind, '[{"id', ['t:1']);
      await ok(cut);
      assert.ok(left(cut).includes('t:1'));
    });
}
