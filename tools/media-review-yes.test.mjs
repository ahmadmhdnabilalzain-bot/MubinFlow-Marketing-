// A media review held because a yes is missing: a later run over the same
// work asks for that yes alone. No new review is bought and no new take.
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main } from './media-review.mjs';
import { reviewTalkFault } from './lib/media-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { releaseFile } from './lib/talk-release.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'media-yes-'));
process.env.MF_JOBS_ROOT = dir;
process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
const at = (name, text) => {
  const file = path.join(dir, name);
  if (text !== undefined) fs.writeFileSync(file, text);
  return file;
};

test('a late yes buys no review and no take', async () => {
  const state = { yes: false, reviews: 0, asks: 0 };
  const ask = async (q) => {
    const say = (text) => ({ text, costUsd: 0, model: 'claude-opus-5-6',
      units: { tokensIn: 1, tokensOut: 1 } });
    // the review asked of the judge: talk turns show the work's files too
    if (q.task.includes('Judge the pictures.')) {
      state.reviews += 1;
      return say('The cut drags.\nVerdict: returned');
    }
    state.asks += 1;
    if (q.task.includes('"stands"')) return say(ruled('Recut it.', false));
    if (q.task.includes('this ruling')) {
      return say(state.yes ? had('I have it.')
        : JSON.stringify({ confirmed: false, words: 'Say it again.' }));
    }
    return say('I will look at the cut.');
  };
  const argv = ['--role', 'creative-director', '--maker', 'film-editor',
    '--task', at('task.md', 'Judge the pictures.'), '--out',
    at('review.md'), '--job', 'J1', '--order',
    at('order.json', '{"jobNumber":"J1"}'),
    '--step', 'pictures', '--piece', 'cut',
    '--media',
    at('a.png', 'take one')];
  const run = async () => {
    await main(argv, { ask });
    const code = process.exitCode;
    process.exitCode = 0;
    return code;
  };
  const open = () => reviewTalkFault(fs.readFileSync(at('review.md'), 'utf8'));
  // each round brings a new take: the same file twice is no round
  for (let i = 0; i < 4; i += 1) {
    at('a.png', `round ${i}`);
    await run();
  }
  assert.match(open(), /not confirmed|stops/);
  const bought = state.reviews;
  state.asks = 0;
  state.yes = true;
  // held: nothing is asked or bought until the hold is released
  await run();
  assert.deepEqual([state.reviews, state.asks], [bought, 0]);
  // the clock comes back to it
  // the matter the held row names: the piece's own talk
  const [{ id }] = JSON.parse(fs.readFileSync(at('J1-pictures.talks.json'),
    'utf8'));
  releaseFile(at('J1-pictures.talks.json'), '', 'clock', id, [], true);
  await run();
  assert.equal(state.reviews, bought, 'a review was bought again');
  assert.ok(state.asks, 'the yes was not asked for');
  assert.match(open(), /stops the work/);
  await run();
  assert.equal(state.reviews, bought, 'unchanged work was judged again');
  // a changed take is judged anew
  at('a.png', 'take two');
  await run();
  assert.equal(state.reviews, bought + 1);
});

test('a death inside the talk buys no second judgement', async () => {
  let reviews = 0;
  const talks = at('J2-pictures.talks.json');
  const ask = async (q) => {
    if (q.task.includes('Judge the pictures.')) {
      reviews += 1;
      // the talk cannot be filed while this folder stands in its place
      if (reviews === 1) fs.mkdirSync(talks);
    }
    return { text: 'The cut drags.\nVerdict: returned', costUsd: 0,
      model: 'claude-opus-5-6', units: { tokensIn: 1, tokensOut: 1 } };
  };
  const argv = ['--role', 'creative-director', '--maker', 'film-editor',
    '--task', at('task.md', 'Judge the pictures.'), '--out',
    at('review2.md'), '--job', 'J2', '--order',
    at('order2.json', '{"jobNumber":"J2"}'),
    '--step', 'pictures', '--piece', 'cut',
    '--media', at('b.png', 'take one')];
  await assert.rejects(main(argv, { ask }));
  fs.rmdirSync(talks);
  await main(argv, { ask });
  process.exitCode = 0;
  assert.equal(reviews, 1, 'the judge was bought again');
});
