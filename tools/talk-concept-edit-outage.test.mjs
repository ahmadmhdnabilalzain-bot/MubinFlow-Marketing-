// concept-edit: the editor's call breaks during the ruled rework. A throw
// is no try: the talk waits for the clock, and the next run asks again.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { runWire } from './lib/concept-wire.mjs';
import { EDIT_SYSTEM } from './lib/edit-pass.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { failedTries } from './lib/talk-ruling.mjs';

const START = Date.parse('2026-12-01T08:00:00Z');
const HOUR = 3_600_000;
const five = (lead) => [1, 2, 3, 4, 5].map((n) => ({
  headline: `Bread number ${n} of the morning`, lead,
  buttons: ['Order'], proof: 'Baked here', heroVisual: 'A warm loaf',
  layout: ['hero', 'menu'] }));
const narrow = (n) => JSON.stringify({ concepts: five(`Fresh ${n}`)
  .map((d) => ({ ...d, narrow: true, narrowWhy: 'a list' })) });

/** `w.down`: the editor's call throws once the manager has ruled. */
function world() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'edit-out-'));
  const w = { down: true, thrown: 0, edits: 0, ruled: false,
    held: { talks: [] } };
  const ask = async ({ system, task, model }) => {
    let text = had('I have it.');
    if (system === EDIT_SYSTEM) {
      if (w.ruled && w.down) {
        w.thrown += 1;
        throw new Error('OUTAGE 529');
      }
      text = narrow(w.edits += 1);
    } else if (task.startsWith('Confirm or not.')) {
      text = JSON.stringify({ settled: w.ruled,
        words: w.ruled ? 'taken' : 'give my lead back' });
    } else if (task.startsWith('Rule on this talk')) {
      w.ruled = true;
      text = ruled('the director\'s five stand.', false);
    } else if (task.includes('THE COUNCIL')) {
      text = JSON.stringify({ concepts: five('Baked before the city') });
    }
    return { text, model, costUsd: 0,
      units: { tokensIn: 0, tokensOut: 0 } };
  };
  const ctx = { job: 'INT-edit-out', ownerJudged: true, vision: 'bread',
    leaders: '', study: '', brief: 'a bakery', council: '[]', rules: [],
    facts: {} };
  w.run = () => runWire({ ask, jobsRoot: root }, ctx,
    { directorLed: false, barRetries: 0 }, w.held)
    .then((n) => n.ok, () => false);
  return w;
}

test('a throwing editor spends no try and is asked again by the clock',
  async (t) => {
    mock.timers.enable({ apis: ['Date'], now: START });
    t.after(() => mock.timers.reset());
    const w = world();
    for (const h of [0, 1, 8, 15]) {
      mock.timers.setTime(START + h * HOUR);
      await w.run();
    }
    const talk = () => w.held.talks.at(-1);
    assert.ok(w.thrown > 1, 'the clock asked the editor again');
    assert.ok(!talk().acted, 'nothing is acted while the call breaks');
    assert.doesNotMatch(String(failedTries(talk())), /tried twice/);
    w.down = false;
    mock.timers.setTime(START + 30 * HOUR);
    assert.equal(await w.run(), true, 'it goes on once the call is back');
    assert.ok(talk().acted, 'the ruling is met');
  });
