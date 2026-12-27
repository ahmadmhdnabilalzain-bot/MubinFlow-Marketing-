// A person's release asks a first judging that did not come through at
// once; the clock is only for askings nobody has answered.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openGate } from './lib/pre-make.mjs';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { madeTalkId } from './lib/made-talk.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'judge-rel-'));

test('released, the first judging is asked again at once', async () => {
  const dir = temp();
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'INT-rel',
    approvals: [] }));
  let broken = true, asked = 0;
  const model = fakeModel({ review: (c) => {
    if (String(c.task).includes('--- the made thing ---')) {
      asked += 1;
      if (broken) throw new Error('the judge timed out');
    }
    return JSON.stringify({ adjustments: [], checked: c.segments
      .map((s) => ({ segment: s.id, reason: 'read' })) });
  } });
  const one = job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate(), shelf: { dir: temp(), take: true } });
  const run = () => generate(one, { config: config(false), model,
    folder: { dir, job: 'INT-rel' }, render: async () => ({ content: 'made',
      model: 'm', files: [{ name: 'x.png', bytes: Buffer.from('x') }] }) });
  await assert.rejects(run, /timed out/);
  await assert.rejects(run, /waiting for its clock/);
  broken = false;
  await releaseRow(order, 'INT-rel', { matter: madeTalkId(one),
    words: 'Look again.', by: 'account-manager' });
  await run();
  assert.equal(asked, 2);
});
