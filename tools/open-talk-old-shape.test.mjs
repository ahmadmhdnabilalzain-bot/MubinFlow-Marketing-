// A talk filed before pieces were recorded is never passed over: the call
// it fits takes it up; any other leaves one row asking which piece it is.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { had } from './lib/had-testkit.mjs';

const ask = JSON.stringify({ ask: { to: 'web-developer', question: 'A?' } });

/** A talk left open by a run that died, then filed as it was before. */
async function oldTalk() {
  const w = openTalkWorld();
  let dies = true;
  const seats = (c) => {
    if (c.agent === 'web-developer') {
      return c.task.includes('"confirmed"') ? had('I have it.') : 'ANSWER';
    }
    if (c.task.includes('OTHER')) return 'work for another';
    if (!c.task.includes('## Your talks')) return dies ? ask : 'Built.';
    if (dies) throw new Error('the run dies here');
    return 'SETTLED: done.\nBuilt.';
  };
  const run = (task) => w.run(seats, 'web-copy', task);
  await assert.rejects(run('THE PIECE'), /dies/);
  dies = false;
  const dir = path.join(w.dir, 'talks');
  const file = path.join(dir, fs.readdirSync(dir)[0]);
  const old = JSON.parse(fs.readFileSync(file, 'utf8'))
    .map(({ piece, content, ...t }) => t);
  fs.writeFileSync(file, JSON.stringify(old));
  const rows = () => (fs.existsSync(path.join(w.dir, 'held.json'))
    ? JSON.parse(fs.readFileSync(path.join(w.dir, 'held.json'), 'utf8'))
    : []);
  return { w, run, rows };
}

test('the call an old talk fits takes it up', async () => {
  const { w, run, rows } = await oldTalk();
  await run('THE PIECE');
  assert.deepEqual(w.talks().map((t) => t.state), ['confirmed']);
  assert.deepEqual(rows(), []);
});

test('any other call leaves one row naming the talk', async () => {
  const { w, run, rows } = await oldTalk();
  await run('OTHER');
  await run('OTHER');
  const [talk] = w.talks();
  assert.notEqual(talk.state, 'confirmed');
  assert.equal(rows().length, 1);
  assert.equal(rows()[0].matter, talk.id);
  assert.match(rows()[0].why, /which piece is this talk about\?/i);
  // the piece itself then runs: the talk is taken up and the row goes
  await run('THE PIECE');
  assert.equal(w.talks()[0].state, 'confirmed');
  assert.deepEqual(rows(), []);
});
