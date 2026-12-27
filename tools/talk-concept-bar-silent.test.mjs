// A judge that says nothing on the bar's talk is counted as silent and
// holds it with one row: it is no broken answer.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run } from './talk-probes/concept-bar.mjs';

test('a silent bar judge leaves one row', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-silent-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const over = ({ task }) => (task.startsWith('Confirm or not.') ? '' : null);
  const held = { talks: [], dir: root };
  await assert.rejects(run({ lifts: false, over, held, root }));
  const rows = ['order.json', 'held.json'].map((f) => path.join(root, f))
    .filter((f) => fs.existsSync(f)).flatMap((f) => {
      const v = JSON.parse(fs.readFileSync(f, 'utf8'));
      return Array.isArray(v) ? v : v.approvals ?? [];
    });
  assert.equal(rows.filter((r) => r.kind === 'held'
    && r.matter.startsWith('INT-talk-bar/concept-bar:')).length, 1);
});
