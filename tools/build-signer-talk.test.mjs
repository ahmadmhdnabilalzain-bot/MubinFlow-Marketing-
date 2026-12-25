// The comparison that faults the concept itself: the managing director
// signed it, so it opens that talk and reads each of the director's
// answers; after the rounds its word is final, confirmed by the director.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildTalks, OPENER, SIGNER } from './lib/build-talk.mjs';
import { read, world } from './lib/build-match-testkit.mjs';
import { ruled } from './lib/had-testkit.mjs';

const ENTRY = { record: '1|build|a', holds: 'Nothing for you.',
  blame: { [OPENER]: 'The concept is weak.' } };
const no = JSON.stringify({ settled: false, words: 'I still hold it.' });
const yes = JSON.stringify({ settled: true, words: 'You have answered it.' });

async function signed({ agreesAt = 0, confirms = true } = {}) {
  const w = world();
  const calls = [];
  let reads = 0;
  const ask = async ({ task }) => {
    calls.push(task);
    let text;
    if (task.includes('"stands"')) text = ruled('The page stands.');
    else if (task.includes('this ruling')) {
      text = JSON.stringify({ confirmed: confirms, words: 'My word.' });
    } else if (task.startsWith('You signed')) {
      reads += 1;
      text = reads === agreesAt ? yes : no;
    } else text = `The director answers ${calls.length}.`;
    return { model: 'claude-opus-5-6', costUsd: 0, text };
  };
  const run = () => buildTalks({ file: w.file, jobNumber: 'J1',
    deps: { ask, jobsRoot: w.dir } }, 'bar-compare', ENTRY);
  const talk = () => read(w.file).talks.find((t) => t.to === OPENER);
  return { run, talk, calls, order: () => read(w.file) };
}

test('the signer reads the director\'s answer and closes the talk',
  async () => {
    const s = await signed({ agreesAt: 2 });
    await s.run();
    assert.equal(s.talk().state, 'confirmed');
    assert.equal(s.talk().turns.at(-1).by, SIGNER);
    assert.match(s.calls.findLast((c) => c.startsWith('You signed')),
      /The director answers/);
  });

test('after the rounds the signer\'s word is confirmed by the director only',
  async () => {
    const s = await signed();
    await s.run();
    const t = s.talk();
    assert.equal(t.state, 'confirmed');
    assert.deepEqual(t.turns.filter((x) => x.kind === 'confirm')
      .map((x) => x.by), [OPENER]);
  });

test('a director who refuses the signer\'s word holds the order, loudly',
  async () => {
    const s = await signed({ confirms: false });
    await assert.rejects(s.run(), /refuses .* decision; the order holds/);
    assert.notEqual(s.talk().state, 'confirmed');
  });

test('a standing ruling not confirmed by both files one held row',
  async () => {
    const s = await signed({ confirms: false });
    await assert.rejects(s.run());
    await assert.rejects(s.run());
    const rows = (s.order().approvals ?? []).filter((r) => r.kind === 'held');
    assert.deepEqual(rows.map((r) => [r.order, r.matter, r.to]),
      [['J1', s.talk().id, 'account-manager']]);
  });

