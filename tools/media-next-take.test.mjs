// After "does not stand" and a yes that comes late, the maker's next take is
// the one judged: a take that was made is never passed over. USD 0.
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { main } from './media-review.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { releaseFile } from './lib/talk-release.mjs';

test('the take made after a late yes is judged', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'next-take-'));
  process.env.MF_JOBS_ROOT = dir;
  process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
  const at = (n, body) => {
    const f = path.join(dir, n);
    if (body !== undefined) fs.writeFileSync(f, body);
    return f;
  };
  const state = { yes: false, reviews: [], asks: [] };
  const ask = async (q) => {
    const say = (text) => ({ text, costUsd: 0, model: 'claude-opus-5-6',
      units: { tokensIn: 1, tokensOut: 1 } });
    if (q.files && !q.task.includes('Confirm or not')) {
      state.reviews.push(String(q.files[0].bytes ?? ''));
      return say('The cut drags.\nVerdict: returned');
    }
    state.asks.push(q.task);
    if (q.task.includes('"stands"')) return say(ruled('Recut it.', false));
    if (q.task.includes('this ruling')) {
      return say(state.yes ? had('I have it.')
        : JSON.stringify({ confirmed: false, words: 'Say it again.' }));
    }
    return say('{"settled":false,"words":"Still drags."}');
  };
  const argv = ['--role', 'creative-director', '--maker', 'film-editor',
    '--task', at('task.md', 'Judge the pictures.'), '--out',
    at('review.md'), '--job', 'J1', '--order',
    at('order.json', '{"jobNumber":"J1"}'),
    '--step', 'pictures', '--piece',
    'p1', '--media',
    at('a.png', 'take one')];
  const run = async () => {
    await main(argv, { ask });
    process.exitCode = 0;
  };
  // a new take for each round until the manager has ruled
  for (let i = 0; i < 6; i += 1) {
    at('a.png', `take ${i}`);
    await run();
    if (state.asks.some((t) => t.includes('this ruling'))) break;
  }
  assert.ok(state.asks.some((t) => t.includes('this ruling')), 'no ruling');
  state.yes = true;
  const talks = at('J1-pictures.talks.json');
  releaseFile(talks, '', 'clock', JSON.parse(fs.readFileSync(talks))[0].id,
    [], true);
  // rule (c): each seat is due again an hour on from its last call
  const aged = JSON.parse(fs.readFileSync(talks));
  aged[0].calls.forEach((c) => { c.at = new Date(Date.parse(c.at)
    - 61 * 60000).toISOString(); });
  fs.writeFileSync(talks, JSON.stringify(aged));
  // the next take is in place by the run that gets the yes
  at('a.png', 'the next take');
  const before = { reviews: state.reviews.length, asks: state.asks.length };
  await run();
  await run();
  assert.equal(state.reviews.length - before.reviews, 1,
    'the new take was passed over, or judged twice');
  // and the one who refused is asked whether it meets the ruling
  const after = state.asks.slice(before.asks);
  assert.ok(after.some((t) => t.includes('Recut it.')
    && t.includes('"settled"')), `the next take was passed over: ${
    after.map((t) => t.slice(0, 40)).join(' | ')}`);
});
