// A sign-off and a review of the runner are judging runs (barJudged):
// the concept maker's own message is deduplicated, a judge's never.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { barJudged, metered } from './lib/make-host.mjs';
import { withSectorBar } from './lib/sector-bar-door.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'judged-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const ORDER = { orderId: 'o-1', sector: 'software', signed: [] };
// a paragraph of the system text that the message repeats
const TWICE = `The same paragraph twice. ${'Long enough to count. '
  .repeat(30)}`;

/** The message one concept run of `kind` is sent. */
async function firstOf(kind, job) {
  let sent;
  const inner = { run: async (r) => {
    sent = r.first;
    r.emit({ kind: 'message', text: 'done' });
    return { costMicros: 1000, usage: { inputTokens: 1, outputTokens: 1 } };
  } };
  await withSectorBar(() => ORDER, () => metered(inner, { jobNumber: job,
    service: 'website', agent: 'creative-director',
    artifact: 'website-concept', kind, name: 'design' },
  { jobsRoot: root }).run({ system: `Role.\n\n${TWICE}\n\nEnd.`,
    first: `Task.\n\n${TWICE}`,
    model: 'claude-opus-5-6', emit: () => {} }));
  return sent;
}

test('a sign-off and a review are judging runs', () => {
  assert.ok(barJudged({ kind: 'sign-off' }));
  assert.ok(barJudged({ kind: 'review' }));
  assert.ok(!barJudged({ kind: 'submit' }));
});

test('a judge is sent its message whole, a maker without repeats',
  async () => {
    assert.ok((await firstOf('sign-off', 'INT-judged-1')).includes(TWICE));
    assert.ok((await firstOf('review', 'INT-judged-2')).includes(TWICE));
    assert.ok(!(await firstOf('submit', 'INT-judged-3')).includes(TWICE));
  });
