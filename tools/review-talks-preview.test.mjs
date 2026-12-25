// The concept seats that object end their own matters. The preview judge's
// refusal is a talk with the prompt writer:
// the judge confirms the remade picture, and one still held after its
// remakes goes up to the manager. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { hearConcept } from './lib/concept-talk.mjs';
import { previewOne } from './lib/preview-run.mjs';
import { concept, facts, seams, verdict } from './lib/preview-testkit.mjs';
import { had, toTalk } from './lib/had-testkit.mjs';

register();
const m = await import('../packages/marketing/src/marketing/index.ts');

const talksOfConcept = (f) => {
  const file = path.join(f.docs, 'concept-preview', 'council-1',
    'talks.json');
  return fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
};

test('a preview the judge sent back is a talk the judge confirms', async () => {
  const s = seams({ verdicts: [verdict('back'), verdict('pass', 2)],
    png: Buffer.from('first') });
  let n = 0;
  s.d.image = async () => ({ png: Buffer.from(`take ${n += 1}`),
    costUsd: 0.07 });
  const f = facts({}, { m });
  assert.equal((await previewOne(concept(), f, s.d)).outcome, 'passed');
  const [t] = talksOfConcept(f);
  assert.equal(t.asker, 'creative-director');
  assert.equal(t.to, 'generation-specialist');
  assert.equal(t.state, 'confirmed');
  assert.equal(t.turns.at(-1).by, 'creative-director');
});

test('a preview held after its remakes goes up to the manager, and '
  + 'the talk does not stay open', async () => {
  const s = seams({ verdicts: [verdict('back')] });
  let n = 0;
  s.d.image = async () => ({ png: Buffer.from(`take ${n += 1}`),
    costUsd: 0.07 });
  s.d.talkAsk = async (q) => ({
    text: toTalk(`${q.system}${q.task}`, 'Understood.', false) });
  const f = facts({}, { m });
  assert.equal((await previewOne(concept(), f, s.d)).outcome, 'held');
  const [t] = talksOfConcept(f);
  assert.equal(t.state, 'confirmed');
  assert.equal(t.turns.filter((x) => x.kind === 'again').length, 3);
  // the writer's turns after the judge holds are its seat's own words
  assert.ok(t.turns.filter((x) => x.kind === 'answer').at(-1).text
    .startsWith('Understood.'));
  assert.ok(t.turns.some((x) => x.kind === 'ruling'
    && x.by === 'managing-director'));
});

test('a judge that gave no words is not spoken for', async () => {
  const s = seams({ verdicts: [verdict('back')], says: '' });
  const f = facts({}, { m });
  const out = await previewOne(concept(), f, s.d)
    .then((r) => JSON.stringify(r), (e) => e.message);
  assert.match(out, /gave no words of its own/);
  assert.ok(!JSON.stringify(talksOfConcept(f)).includes('outcome'));
});

test('the independent seat\'s objection is confirmed by that seat, on '
  + 'its next reading', async () => {
  const talks = [];
  const c = { seat: 'marketing-strategist', reviews: [],
    talks: { talks, save: () => {} },
    doc: { record: { envelope: { version: 1 },
      body: { landingConcepts: [] } } } };
  const base = { job: 'INT-seat' };
  await hearConcept(c, { kind: 'review', directorOk: true,
    whole: ['The independent seat asks for changes: the hero'],
    independent: { ok: false, text: 'the hero is wrong' } }, base, {});
  assert.deepEqual(talks.map((t) => [t.asker, t.state]),
    [['marketing-strategist', 'open']]);
  c.doc.record.envelope.version = 2;
  await hearConcept(c, { approved: true,
    independent: { ok: true, text: 'VERDICT: approved' } }, base, {});
  assert.deepEqual(talks.map((t) => [t.asker, t.state]),
    [['marketing-strategist', 'confirmed']]);
  assert.equal(talks[0].turns.at(-1).by, 'marketing-strategist');
});
