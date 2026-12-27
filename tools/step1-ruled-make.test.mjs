// A ruling lets nothing go on until both sides have it: a made thing whose
// talk was ruled "stands" with a side unconfirmed stays held, on a rerun
// too, with its record and one row; nothing is paid or delivered again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { ruled } from './lib/had-testkit.mjs';

const judged = (c) => c.task.includes('--- the made thing ---');
const review = (c) => JSON.stringify({ adjustments: judged(c)
  ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
const NOT_HAD = '{"confirmed":false,"words":"I do not have it."}';

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unhad-made-'));
  const seen = { makes: 0, dir };
  const run = () => generate(job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate(), shelf: { dir, take: true } }), {
    config: config(false),
    folder: { dir, job: 'JOB-1' },
    model: fakeModel({ review,
      confirm: () => '{"settled":false,"words":"Still bent."}',
      adjust: () => JSON.stringify({ outcomes: [{ index: 0,
        status: 'applied', reason: 'straightened' }], text: 'draft v2' }),
      rule: () => ruled('It is used.', true),
      have: () => NOT_HAD,
      // only the ruling is refused; the maker's round answer is its words
      ack: (c) => (c.task.includes('--- the ruling ---') ? NOT_HAD
        : 'I straightened it.') }),
    render: async () => {
      seen.makes += 1;
      return { content: 'made', model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
    } });
  return { seen, run };
}

test('ruled "stands" and not confirmed: held on every run', async () => {
  const { seen, run } = world();
  for (const n of [1, 2, 3]) {
    await assert.rejects(run(), /job-1\/made is (held|not confirmed)/i,
      `run ${n}`);
  }
  assert.equal(seen.makes, 2);
  const rows = JSON.parse(fs.readFileSync(path.join(seen.dir, 'held.json')));
  assert.deepEqual(rows.map((r) => [r.kind, r.matter]),
    [['held', 'job-1/made']]);
  const kept = fs.readdirSync(path.join(seen.dir, 'talks'))
    .filter((f) => f.startsWith('loop-') && !f.includes('waiting'));
  const file = JSON.parse(fs.readFileSync(path.join(seen.dir, 'talks',
    kept[0])));
  const talks = file.talks ?? file.record.talks;
  assert.equal(talks.find((t) => t.id.endsWith('/made')).state === 'confirmed',
    false);
});
