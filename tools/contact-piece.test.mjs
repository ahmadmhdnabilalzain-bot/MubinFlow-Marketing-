// Two asks of the contact check are two pieces of work: an open talk on one
// is never taken up by the other.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { actionContext } from './lib/actions.mjs';
import { takeAnswer } from './lib/contact-ask.mjs';

test('each ask of the contact check names its piece', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'contact-piece-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"J1"}');
  const seen = [];
  const ctx = { file, jobNumber: 'J1', deps: { jobsRoot: dir,
    ask: async () => {
      seen.push(actionContext().pieceId);
      return { text: 'yes', costUsd: 0 };
    } } };
  for (const kind of ['fix-creative-director', 'fix-ux-designer']) {
    await takeAnswer(ctx, { kind, role: 'cro-specialist',
      step: 'contact-confirm', task: `Say yes to ${kind}.`,
      read: (text) => ({ got: text }) });
  }
  assert.deepEqual(seen, ['fix-creative-director', 'fix-ux-designer']);
});
