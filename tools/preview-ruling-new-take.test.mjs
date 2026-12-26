// The manager's "change this" on a concept preview starts one new picture
// while a paid try is left, with the ruling whole and the refused picture.
// The judge is handed that new picture and passes it only for what is in
// it; a picture that did not change does not meet the ruling. The real
// preview run, stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { previewOne } from './lib/preview-run.mjs';
import { previewTalk } from './lib/preview-talk.mjs';
import { concept, facts, PNG, prompt, seams, verdict }
  from './lib/preview-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';

const RULING = 'Show the cup on its own.';
const ASKED = 'The cup stands alone.';
const MARK = Buffer.from('CUP-ALONE');

/** One run of a concept refused three times before. `changes`: the maker
 * marks the picture when its prompt asks for the change. */
async function run(changes) {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const i = facts({ orderId: 'o1' }, { m, ledger: { cost: 0 } });
  i.jobsRoot = path.join(i.docs, 'jobs');
  process.env.MF_JOBS_ROOT = i.jobsRoot;
  const s = seams({});
  const made = [];
  const wrote = [];
  const judged = [];
  const talkAsk = async (q) => {
    const t = `${q.system}${q.task}`;
    if (/"confirmed"/.test(t)) return { text: had('I have it.'), costUsd: 0 };
    if (/"stands"/.test(t)) return { text: ruled(RULING, false), costUsd: 0 };
    if (/"settled"/.test(q.task)) {
      return { text: '{"settled":false,"words":"Words are no picture."}',
        costUsd: 0 };
    }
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
      if (q.review) return s.d.ask(q);
      wrote.push(q);
      const change = q.task.includes(RULING);
      return { text: prompt(change ? ASKED : ''), costUsd: 0,
        callId: `writer-${wrote.length}` };
    },
    image: async (a) => {
      made.push(a);
      const mark = changes && a.prompt.includes(ASKED) ? [MARK] : [];
      return { png: Buffer.concat([PNG, Buffer.from(`t${made.length}`),
        ...mark]), costUsd: 0 };
    },
    // the judge looks at the file it is handed, and at nothing else
    floor: async (a) => {
      const seen = fs.readFileSync(a.ours[0]).includes(MARK);
      judged.push(seen);
      fs.writeFileSync(`${a.out}.answers.txt`, seen ? 'The cup is alone.'
        : 'The hand is still there.');
      return verdict(seen ? 'pass' : 'back', a.round);
    } };
  const row = await previewOne(concept(), i, d);
  const talks = JSON.parse(fs.readFileSync(path.join(dir, 'talks.json')));
  return { row, made, wrote, judged, talk: talks[0] };
}

test('a ruling with a try left makes one new picture the judge sees',
  async () => {
    const r = await run(true);
    assert.equal(r.made.length, 2, JSON.stringify(r.row));
    assert.ok(r.wrote[1].task.includes(RULING), 'the ruling whole');
    assert.equal(r.wrote[1].files?.[0]?.name, 'refused.png');
    assert.deepEqual(r.judged, [false, true]);
    assert.equal(r.row.outcome, 'passed', JSON.stringify(r.row));
    assert.equal(r.talk.state, 'confirmed');
    assert.ok(r.talk.acted, 'the new picture is the act');
  });

test('a picture that did not change does not meet the ruling', async () => {
  const r = await run(false);
  assert.equal(r.made.length, 2, 'two paid makes, never a third');
  assert.deepEqual(r.judged, [false, false]);
  assert.equal(r.row.outcome, 'held');
  assert.equal(r.talk.acted, undefined);
});

test('a ruling with no try left says no picture was made', async () => {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const i = facts({ orderId: 'o1' }, { m, ledger: { cost: 0 } });
  i.jobsRoot = path.join(i.docs, 'jobs');
  process.env.MF_JOBS_ROOT = i.jobsRoot;
  const s = seams({ verdicts: [verdict('back')] });
  let made = 0;
  const d = { ...s.d,
    image: async () => ({ png: Buffer.concat([PNG, Buffer.from(
      `t${made += 1}`)]), costUsd: 0 }),
    talkAsk: async (q) => {
      const t = `${q.system}${q.task}`;
      if (/"confirmed"/.test(t)) return { text: had('Yes.'), costUsd: 0 };
      if (/"stands"/.test(t)) {
        return { text: ruled(RULING, false), costUsd: 0 };
      }
      if (/"settled"/.test(q.task)) {
        return { text: '{"settled":true,"words":"That will do."}',
          costUsd: 0 };
      }
      return { text: /which you follow/.test(q.task)
        ? 'A card with the line alone.' : 'A cup alone, in words.',
      costUsd: 0 };
    } };
  const row = await previewOne(concept(), i, d);
  assert.equal(made, 2);
  assert.equal(row.outcome, 'held');
  assert.equal(row.image, undefined, 'the refused picture is used nowhere');
  const dir = path.join(i.docs, 'concept-preview', 'council-1');
  const [talk] = JSON.parse(fs.readFileSync(path.join(dir, 'talks.json')));
  assert.equal(talk.state, 'confirmed');
  assert.match(talk.turns.map((x) => x.text).join('\n'),
    /No picture was made/);
  const rows = openRows(path.join(i.docs, 'order.json'), 'INT-test');
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.match(rows[0].why, /no new picture was made/);
  assert.match(row.reasons.join(), /no new picture was made/);
});
