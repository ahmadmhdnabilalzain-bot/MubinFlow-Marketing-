// A website concept is signed by the managing director: the review talk
// has the director on one side and the maker on the other, and every turn
// is the words or the work of the seat it is filed under.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { hearConcept } from './lib/concept-talk.mjs';
import { previewTalk } from './lib/preview-talk.mjs';

const at = (version, headline) => ({ record: { envelope: { version },
  body: { landingConcepts: [{ headline }] } } });

test('the review talk: managing director against the maker', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sides-'));
  const review = (n, text) => {
    const abs = path.join(dir, `r${n}.md`);
    fs.writeFileSync(abs, text);
    return { abs, text };
  };
  const c = { talks: { talks: [], save() {} }, doc: at(1, 'First'),
    reviews: [review(1, 'The hero is flat.')] };
  const deps = { jobsRoot: dir, ask: async () => ({ text:
    '{"settled":true,"words":"I take the new five."}' }) };
  const base = { job: 'INT-sides' };
  await hearConcept(c, { kind: 'review', directorOk: false,
    whole: ['The hero is flat.'] }, base, deps);
  Object.assign(c, { doc: at(2, 'Second'),
    reviews: [...c.reviews, review(2, 'I take the new five.')] });
  await hearConcept(c, { approved: true }, base, deps);
  const [t] = c.talks.talks;
  assert.deepEqual([t.asker, t.to],
    ['managing-director', 'creative-director']);
  assert.equal(t.state, 'confirmed');
  const by = (kind) => t.turns.find((x) => x.kind === kind).text;
  assert.match(t.turns.findLast((x) => x.kind === 'event').text,
    /website-concept version 2/);
  assert.match(by('confirm'), /I take the new five\./);
});

test('a preview ruling is handed back to the run', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
  const ask = async ({ task }) => ({ text: task.startsWith('Rule on')
    ? '{"stands":false,"words":"Use the filed screens."}'
    : task.startsWith('Say whether')
      ? '{"confirmed":true,"words":"I have it."}' : 'Noted.' });
  const talk = previewTalk({ dir, job: 'INT-r', concept: 'c1', ask });
  await talk.heard({ bytes: Buffer.from('a'), round: 1, passed: false,
    plain: ['the hands are wrong'], prompt: 'a desk',
    judged: 'The hands are wrong.' });
  assert.equal(await talk.giveUp(), 'Use the filed screens.');
});

test('a concept ruled on buys no further picture, in the judge\'s words',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
    const ask = async ({ task }) => ({ text: task.startsWith('Rule on')
      ? '{"stands":false,"words":"Stop these pictures."}'
      : task.startsWith('Say whether')
        ? '{"confirmed":true,"words":"I have it."}'
        : task.includes('"settled"')
          ? '{"settled":true,"words":"That ends it."}' : 'Noted.' });
    const talk = previewTalk({ dir, job: 'INT-h', concept: 'c1', ask });
    let ruling;
    for (let round = 1; round < 6 && !ruling; round += 1) {
      ruling = await talk.heard({ bytes: Buffer.from(`p${round}`), round,
        passed: false, plain: ['the hands are wrong'], prompt: 'a desk',
        judged: 'The hands are still wrong.' });
    }
    assert.equal(ruling, 'Stop these pictures.');
    const [t] = JSON.parse(fs.readFileSync(path.join(dir, 'talks.json')));
    assert.equal(t.state, 'confirmed');
    assert.ok(t.acted);
    assert.ok(t.turns.filter((x) => x.kind === 'again')
      .every((x) => x.text === 'The hands are still wrong.'));
    // what code found is an event, never the judge's words
    assert.ok(t.turns.some((x) => x.kind === 'event'
      && x.text.includes('the hands are wrong')));
  });
