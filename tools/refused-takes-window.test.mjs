// A send's answer is unknowable only where the run can die between it and
// the job id on disk: two writes at most (the id's file and its rename).
// Red until the paid road writes the id first.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { held, run, sends } from './lib/refused-kill-testkit.mjs';

test('at most two writes lie between a send and its job id', async () => {
  const base = await held();
  const list = `${base}-writes`;
  await run(base, 'press', 0, { WRITES: list });
  assert.equal(sends(base), 3);
  const writes = fs.readFileSync(list, 'utf8').split('\n');
  const sent = writes.findIndex((w) => w.endsWith('fal.log'));
  const saved = writes.findIndex((w, i) => i > sent
    && /paid\/[0-9a-f]+\.json$/.test(w));
  assert.ok(sent >= 0 && saved > sent, 'no send, or no job id');
  const between = writes.slice(sent + 1, saved + 1);
  assert.equal(between.length, 2, between.join('\n'));
});
