// A talk a manager ruled on stays on the shelf: what is raised after it is
// a talk of its own, never one written over it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/talk-verdict.ts');

const kept = (dir) => fs.readdirSync(dir).map((n) =>
  JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')));

test('a new matter does not replace the ruled talk', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-kept-'));
  const shelf = talkShelf(dir);
  const seats = judgeSeats({ job: 'INT-x', ask: async (_role, task) =>
    (task.includes('"confirmed"') ? had('I have it.')
      : ruled('Cut the second panel.')) });
  let minute = 0;
  const judge = () => marketingTalkJudged(shelf, { id: 'f1', client: 'c',
    channel: 'floor-judge', opener: 'creative-director',
    answerer: 'web-developer', at: `2026-01-01T00:${String(minute++)
      .padStart(2, '0')}:00Z`, open: 'Still crowded.',
    words: 'Still crowded.', mended: minute > 1 ? 'I moved it.' : undefined },
  seats);
  let ruledTalk;
  for (let n = 0; n < 6 && !ruledTalk; n += 1) {
    const t = await judge();
    if (t.ruler && t.state === 'confirmed') ruledTalk = t;
  }
  assert.ok(ruledTalk, 'no ruled and confirmed talk was reached');
  await judge();
  assert.ok(kept(dir).some((t) => t.ruler),
    'the ruled talk is gone from the shelf');
});
