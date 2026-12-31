// A floor talk held while a concept preview is judged, through `make
// concept-preview`: its row tells the Account Manager, the talk is kept
// for the release, no further picture is bought and the concept does not
// pass. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import 'tsx';
import { run } from './lib/concept-flow-kit.mjs';
import { filed } from './lib/preview-flowkit.mjs';
import { read } from './lib/make-testkit.mjs';
import { PNG, verdict } from './lib/preview-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { pointedText } from './lib/points-testkit.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/talk-verdict.ts');

const silent = (_, task) => (/"confirmed"|"takes"/.test(task) ? ''
  : pointedText(JSON.stringify({ stands: false, words: 'Cut.' })));
const yes = async (_, task) => (/"takes"/.test(task)
  ? '{"takes":true,"words":"Cutting."}'
  : pointedText('{"confirmed":true,"words":"I have it."}'));

/** A talk ruled and not confirmed, kept where the gate was told to. */
async function heldTalk(a) {
  const seats = judgeSeats({ job: a.job, ask: async (...q) => silent(...q) });
  let talk;
  for (let n = 1; n <= 4; n += 1) {
    talk = await marketingTalkJudged(talkShelf(path.dirname(a.out)), {
      id: `floor:${a.subject}`, client: 'mubinflow-floor',
      channel: 'floor-judge', opener: 'creative-director',
      answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
      open: 'Still.', words: 'Still.',
      ...(n > 1 ? { mended: 'm' } : {}) }, seats);
  }
  return talk;
}

/** `outcome` for the first concept, with a held talk; the rest pass. */
async function make(name, outcome) {
  const f = await filed(name);
  const bought = [];
  const floorGate = async (a) => {
    fs.writeFileSync(`${a.out}.answers.txt`, 'The picture, as I read it.');
    const v = { ...verdict('pass', a.round), jobNumber: a.job };
    if (a.subject !== f.ids[0]) return v;
    bought.push(a.round);
    return { ...v, outcome, talk: await heldTalk(a) };
  };
  let n = 0;
  let images = 0;
  const again = () => run('make', f.w.file, 'concept-preview', { ...f.w.o,
    model: 'claude-sonnet-5-5', 'screens-dir': f.shots }, {
    ask: async (q) => {
      if (q.review) return (await import('./lib/prompt-write.mjs'))
        .standInReading(q);
      const hex = /Palette hex values to name: (.*)/.exec(q.task)?.[1];
      return { text: hex ? 'A 16:9 desktop shot, header and hero, with a '
        + `language switch EN / AR and a hero in ${hex}.`
        : '{"stands":false,"words":"Cut."}', costUsd: 0,
      callId: `writer-${n += 1}` };
    },
    image: async () => {
      images += 1;
      return { png: PNG, costUsd: 0 };
    },
    floorGate, wordmark: f.wordmark });
  const pv = await again();
  return { f, pv, bought, again, images: () => images };
}

for (const outcome of ['back', 'pass']) {
  test(`a held floor talk in a preview (${outcome}) files its row, `
    + 'is kept and comes back', async () => {
    const { f, pv, bought, again, images } = await make(`held-${outcome}`,
      outcome);
    const job = f.w.o['job-number'];
    const rows = openRows(f.w.file, job)
      .filter((r) => r.matter === `floor:${f.ids[0]}`);
    assert.equal(rows.length, 1, pv.out);
    assert.deepEqual(bought, [1], 'no further picture');
    const rec = read(f.w.file).records.findLast((r) => r.artifact
      === 'concept-preview');
    const [first] = read(rec.files[0]).body.previews;
    assert.equal(first.outcome, 'held');
    const made = images();
    for (let n = 1; n <= 2; n += 1) {
      await again();
      assert.equal(images(), made, 'a passed concept is not bought again');
      assert.deepEqual(bought, [1], 'no judging while held');
    }
    await releaseRow(f.w.file, job, { matter: rows[0].matter,
      words: 'Read it again.', by: 'account-manager' },
    judgeSeats({ job, ask: yes }));
    assert.deepEqual(openRows(f.w.file, job)
      .filter((r) => r.matter === rows[0].matter), []);
  });
}
