// The manager's "change this" on a concept preview starts one new picture
// while a paid try is left, with the ruling whole and the refused picture.
// One real preview run, stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { previewOne } from './lib/preview-run.mjs';
import { previewTalk } from './lib/preview-talk.mjs';
import { concept, facts, PNG, seams, verdict }
  from './lib/preview-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const RULING = 'Show the cup on its own.';

test('a ruling with a try left makes one new picture', async () => {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const i = facts({ orderId: 'o1' }, { m, ledger: { cost: 0 } });
  i.jobsRoot = path.join(i.docs, 'jobs');
  process.env.MF_JOBS_ROOT = i.jobsRoot;
  const s = seams({ verdicts: [verdict('back'), verdict('pass', 2)] });
  const made = [];
  const wrote = [];
  const talkAsk = async (q) => {
    const t = `${q.system}${q.task}`;
    if (/"confirmed"/.test(t)) return { text: had('I have it.'), costUsd: 0 };
    if (/"stands"/.test(t)) return { text: ruled(RULING, false), costUsd: 0 };
    return { text: 'The cup, alone on the table.', costUsd: 0 };
  };
  // three earlier refusals on this concept: the next one is ruled on
  const dir = path.join(i.docs, 'concept-preview', 'council-1');
  fs.mkdirSync(dir, { recursive: true });
  const talk = previewTalk({ dir, job: i.job, concept: 'council-1',
    ask: talkAsk });
  for (let round = 1; round <= 3; round += 1) {
    await talk.heard({ bytes: Buffer.from(`p${round}`), round,
      passed: false, plain: ['cut off'], judged: 'The hand is cut off.',
      prompt: 'A hand holding a cup.' });
  }
  const d = { ...s.d, talkAsk,
    ask: async (q) => {
      if (!q.review) wrote.push(q);
      return s.d.ask(q);
    },
    image: async (a) => {
      made.push(a);
      return { png: Buffer.concat([PNG, Buffer.from(`t${made.length}`)]),
        costUsd: 0 };
    } };
  const row = await previewOne(concept(), i, d);
  assert.equal(made.length, 2, JSON.stringify(row));
  assert.ok(wrote[1].task.includes(RULING), 'the ruling whole');
  assert.equal(wrote[1].files?.[0]?.name, 'refused.png');
  assert.equal(row.outcome, 'passed', JSON.stringify(row));
});
