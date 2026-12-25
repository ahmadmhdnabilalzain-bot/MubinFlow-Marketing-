import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';

test('a ruling to stop is not undone by judging again', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-ruling-'));
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: ['a.png'] };
  const say = async (_agent, { task }) => (task.includes('proceed')
    ? '{"proceed":false,"words":"It goes to our team."}' : 'I have it.');
  const run = (returned) => mediaTalk({ a, returned, say,
    text: `Judged.\nVerdict: ${returned ? 'returned' : 'pass'}` });
  let got;
  for (let i = 0; i < 6 && !got?.line.includes(" stopped"); i += 1) {
    got = await run(true);
  }
  assert.match(reviewTalkFault(got.line), /stops the work/);
  const after = await run(false);
  assert.match(reviewTalkFault(after.line), /stops the work/);
});
