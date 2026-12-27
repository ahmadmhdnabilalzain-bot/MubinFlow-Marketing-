// The same work handed in again on an open talk is no new round: the judge
// is not asked or paid again, the maker is not asked as if work had come,
// and the person who ran it reads so in one line. New bytes are a new round.
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main } from './media-review.mjs';
import { noNewPiece, pairTalk, versionOf } from './lib/pair-talk.mjs';

const SAID = /same file as last time: the judge's points stand, nothing was/;
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'same-work-'));

test('media review: three runs of one file ask the judge once', async (t) => {
  const root = dir();
  process.env.MF_JOBS_ROOT = root;
  process.env.MF_SPEND_ROOT = path.join(root, 'spend');
  const at = (name, text) => {
    const file = path.join(root, name);
    if (text !== undefined) fs.writeFileSync(file, text);
    return file;
  };
  const calls = [];
  const ask = async (q) => {
    calls.push(q.task.slice(0, 40));
    return { text: 'The cut drags.\nVerdict: returned', costUsd: 0,
      model: 'claude-opus-5-6', units: { tokensIn: 1, tokensOut: 1 } };
  };
  const argv = ['--role', 'creative-director', '--maker', 'film-editor',
    '--order', at('order.json', '{"jobNumber":"J3"}'),
    '--task', at('task.md', 'Judge the pictures.'), '--out',
    at('review.md'), '--job', 'J3', '--step', 'pictures', '--piece', 'cut',
    '--media', at('c.png', 'take one')];
  const log = t.mock.method(console, 'log');
  const printed = () => log.mock.calls.map((c) => c.arguments.join(' '));
  const talk = () => JSON.parse(fs.readFileSync(
    at('J3-pictures.talks.json'), 'utf8')).at(-1);
  await main(argv, { ask });
  assert.match(fs.readFileSync(at('review.md'), 'utf8'), /The cut drags/);
  const turns = talk().turns.length;
  await main(argv, { ask });
  await main(argv, { ask });
  assert.equal(calls.length, 1, calls.join(' | '));
  assert.equal(talk().turns.length, turns, 'a round was recorded');
  assert.equal(printed().filter((l) => SAID.test(l)).length, 2);
  at('c.png', 'take two');
  await main(argv, { ask });
  assert.ok(calls.length > 1, 'new bytes are judged');
  assert.ok(talk().turns.length > turns);
  process.exitCode = 0;
});

test('pair judge: the same piece is not handed to the judge again',
  async (t) => {
    const root = dir();
    process.env.MF_JOBS_ROOT = path.join(root, 'jobs');
    const file = path.join(root, 'piece.json');
    const pictures = [{ name: 'a.png', bytes: new Uint8Array([1]) }];
    const v = { pair: 'p', round: 1, rounds: [], outcome: 'rival',
      reasons: { verdict: ['weak type'] },
      version: versionOf(pictures[0].bytes) };
    let asked = 0;
    const say = async () => { asked += 1; return 'x'; };
    const give = () => pairTalk(file, v, { maker: 'logo-designer', say,
      pictures, job: 'INT-same' });
    fs.writeFileSync(file, '{}');
    assert.equal(noNewPiece(file, { version: v.version, pictures }), '');
    const first = await give();
    assert.match(noNewPiece(file, { version: v.version, pictures }), SAID);
    assert.equal(first.state, 'open');
    assert.equal(asked, 0);
    assert.equal(noNewPiece(file, { version: 'other', pictures }), '');
  });
