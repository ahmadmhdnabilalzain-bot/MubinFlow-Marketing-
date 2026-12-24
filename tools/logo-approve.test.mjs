// A returned logo kit reaches the logo job: the reviewer's words mend the
// mark the client picked, then the kit is looked at again (LEDGER 4er).
// Stand-in seats; no paid call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { approveKit } from './lib/logo-approve.mjs';

const root = new URL('..', import.meta.url).pathname;
const agents = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'))
  .agents.map((a) => a.id);
const no = { verdict: 'return', reasons: ['the small size is unclear'] };
const yes = { verdict: 'approve', reasons: [] };

function rig(verdicts, words) {
  const files = {}, said = [];
  const st = { dir: '/nowhere', get: (f, d) => files[f] ?? d,
    put: (f, v) => (files[f] = v) };
  const seat = async () => verdicts.shift() ?? no;
  const run = () => approveKit(st, seat, { root, agents, job: 'INT-test',
    words,
    look: async () => [], secondRead: async () => ({ road: 'another-road',
      words: 'open the counter of the letter' }),
    rework: async (x) => { said.push(x[0]); return { ok: true }; } });
  return { run, said, files };
}

test('a return is mended by the logo job and then signed', async () => {
  const r = rig([no, yes]);
  assert.deepEqual(await r.run(), { ok: true });
  assert.match(r.said[0], /Keep the mark.*small size is unclear/);
});

test('the client\'s answer mends the kit once, then it is read', async () => {
  const at = '2099-01-01T00:00:00.000Z';
  const r = rig([yes, yes], async () => [{ at, message: 'the green one',
    email: 'owner@example.test' }]);
  r.files['second-reads.json'] = { approvals: [{ kind: 'second-read',
    artifact: 'business-kit', road: 'ask-client', words: 'Which colour?',
    at: '2026-12-24T00:00:00.000Z' }] };
  await r.run();
  await r.run();
  assert.equal(r.said.length, 1);
  assert.match(r.said[0], /Which colour\?.*the green one/);
});
