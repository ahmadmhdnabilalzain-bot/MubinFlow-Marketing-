// A beat's judged talk that ends in "stands" is put to the two seats as it
// is filed: no later command of a beat asks them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { holdJudged } from './lib/judge-held.mjs';
import { talkShelf } from './lib/talk-shelf.mjs';

const at = '2026-12-27T06:00:00.000Z';
const turn = (by, kind, text) => ({ by, kind, text, at });
const talk = { id: 'f1', client: 'c', channel: 'floor-judge',
  asker: 'creative-director', to: 'web-developer', state: 'confirmed',
  ruler: 'managing-director', stands: true, question: 'Still crowded.',
  answer: 'Keep it.', turns: [turn('creative-director', 'question',
    'Still crowded.'), turn('managing-director', 'ruling', 'Keep it.')] };

test('a beat files a "stands" only after the two seats saw it', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'beat-held-'));
  const was = process.env.MF_JOBS_ROOT;
  process.env.MF_JOBS_ROOT = root;
  t.after(() => {
    if (was === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = was;
    fs.rmSync(root, { recursive: true, force: true });
  });
  const dir = path.join(root, 'INT-x', 'verdicts');
  talkShelf(dir).put(talk);
  const asked = [];
  const seats = { lift: async (x) => {
    asked.push(x.id);
    return { lifted: true, by: ['a', 'b'], what: 'composition' };
  } };
  await holdJudged({ dir, job: 'INT-x', kind: 'mockup', subject: 'hero' },
    talk, seats);
  assert.deepEqual(asked, ['f1']);
  assert.equal(talkShelf(dir).get('f1').lifted, true);
  const rows = path.join(root, 'INT-x', 'people', 'held.json');
  assert.deepEqual(fs.existsSync(rows)
    ? JSON.parse(fs.readFileSync(rows, 'utf8')) : [], []);
});
