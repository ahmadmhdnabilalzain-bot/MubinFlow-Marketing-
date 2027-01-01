// The manager has the made work only after the one who asked was silent
// four times. A check that fails is no silence, whatever the clock did.
import assert from 'node:assert/strict';
import test from 'node:test';
import { confirmed, walk } from './lib/talk-silences-testkit.mjs';
import { ruled } from './lib/had-testkit.mjs';

const ASKER = 'quality-reviewer';

test('a check that fails counts no step towards the manager', async (t) => {
  const { seen, run, talk } = walk(t, (n) => (n === 1 ? 'mute'
    : n < 7 ? 'down' : 'yes'));
  for (let n = 0; n <= 8; n += 1) await run(n * 400);
  assert.equal(seen.manager, 0, 'one silence is not four');
  assert.ok(talk().acted, 'the asker read it when the service was back');
  assert.equal(seen.made, 1, 'made once');
});

test('after four silences the manager has it', async (t) => {
  const { seen, run } = walk(t, () => 'mute');
  for (let n = 0; n <= 3; n += 1) await run(n * 400);
  assert.equal(seen.manager, 0, 'not before the fourth silence');
  await run(4 * 400);
  assert.equal(seen.manager, 1);
  assert.equal(seen.made, 1, 'made once');
});

test('after an answer the count starts again', async (t) => {
  // three silences, a no, then one silence on the new work
  const { seen, run, talk } = walk(t, (n) => (n === 4 ? 'no'
    : n < 6 ? 'mute' : 'yes'));
  for (let n = 0; n <= 8; n += 1) await run(n * 400);
  assert.equal(seen.manager, 0, 'one silence since its answer');
  assert.ok(talk().acted, 'the asker read the new work');
});

const inPlace = (x) => x.takes && x.by !== ASKER;

test('the manager\'s yes in the asker\'s place ends the talk', async (t) => {
  const { seen, run, talk } = walk(t, () => 'mute', 'It does it.', true);
  for (let n = 0; n <= 8; n += 1) await run(n * 400);
  assert.deepEqual([seen.made, seen.manager, seen.checks], [1, 1, 4]);
  assert.ok(talk().acted, JSON.stringify(talk().turns));
  const said = talk().turns.filter(inPlace);
  assert.deepEqual(said.map((x) => [x.by, x.kind, x.text]),
    [[talk().ruler, 'confirm', 'It does it.']]);
  assert.equal(talk().turns.filter((x) => x.kind === 'ruling').length, 1);
});

test('its no goes to the maker, and the asker reads first again',
  async (t) => {
    const { seen, run, talk } = walk(t, (n) => (n < 5 ? 'mute' : 'yes'),
      'Still cold.', false);
    for (let n = 0; n <= 8; n += 1) await run(n * 400);
    assert.deepEqual([seen.made, seen.manager, seen.checks], [2, 1, 5]);
    assert.ok(talk().acted, 'the asker read the second work');
    assert.deepEqual(talk().turns.filter(inPlace)
      .map((x) => [x.kind, x.refusal]), [['again', true]]);
  });

test('a manager silent four times too: the seat above reads', async (t) => {
  const asked = [];
  let manager;
  // silent to the asker's checks, and the first seat to read is silent
  const { run, talk, seen } = walk(t, () => 'mute', 'It does it.', true,
    (_, shown) => {
      const yes = ruled('It does it.', true);
      if (!shown.answer.includes('Read it in their place')) return yes;
      manager ??= shown.ruler;
      asked.push(shown.ruler);
      return shown.ruler === manager ? '' : yes;
    }, confirmed(['copywriter', 'graphic-designer']));
  for (let n = 0; n <= 14; n += 1) await run(n * 800);
  const above = asked.at(-1);
  assert.notEqual(above, manager, `only the manager was asked: ${asked}`);
  assert.equal(asked.filter((who) => who === manager).length, 4);
  assert.deepEqual(talk().turns.filter((x) => x.takes && !x.silent)
    .map((x) => [x.by, x.kind]), [[above, 'confirm']]);
  assert.ok(talk().acted, JSON.stringify(talk().turns));
  assert.equal(seen.made, 1, 'made once');
});
