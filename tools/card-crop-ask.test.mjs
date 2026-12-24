// A faulty crop is asked for alone, every answer is kept, and the second
// reading strikes lettering from drawn props (LEDGER 4yh).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { briefOf, GUIDES, promptFaults, reviewTask, standInWriter, writePrompt,
  writeTask } from './lib/card-prompt-write.mjs';

const card = { id: 'card-p-4', headline: 'Work in one place',
  lead: 'Three systems.' };
const b = briefOf(card, { products: ['MubinFlow - Projects'], marks: [],
  actions: ['Book a demo'] }, ['broker-renewals', 'marketing-results']);

/** A writer whose boxes for `bad` are too thin until asked alone. */
function writer(bad) {
  const calls = [];
  const kept = [];
  const ask = async (q) => {
    calls.push(q.prompting);
    if (q.prompting === 'crop') {
      return { callId: 'c', text: JSON.stringify({ crops: b.screenIds
        .map((screen) => ({ screen, box: [0, 0, 0.9, 0.9] })) }) };
    }
    const r = standInWriter({ brief: b, prompting: q.prompting });
    const got = JSON.parse(r.text);
    got.crops = got.crops.map((c) => (c.screen === bad
      ? { ...c, box: [0, 0, 0.1, 0.5] } : c));
    return { ...r, text: JSON.stringify(got) };
  };
  return { calls, kept, d: { ask, cost: () => {},
    keep: (e) => kept.push(e) } };
}

test('a faulty crop is asked for alone, not the whole write', async () => {
  const w = writer('marketing-results');
  const out = await writePrompt(card, b, w.d, []);
  assert.deepEqual(w.calls, ['write', 'review', 'crop']);
  assert.deepEqual(out.crops.find((c) => c.screen === 'marketing-results')
    .box, [0, 0, 0.9, 0.9]);
  assert.deepEqual(out.crops.find((c) => c.screen === 'broker-renewals')
    .box, [0, 0, 1, 1]);
  assert.deepEqual(w.kept.map((k) => k.call), ['write', 'review', 'crop']);
});

test('the fault names the box, and the writer is told the limits', () => {
  const got = JSON.parse(standInWriter({ brief: b, prompting: 'write' })
    .text);
  got.crops = [{ screen: 'broker-renewals', box: [0, 0, 0.1, 0.5] }];
  const faults = promptFaults(got, b).join('; ');
  assert.match(faults, /broker-renewals.*\[0,0,0\.1,0\.5\]/);
  assert.match(faults, /marketing-results.*no box was given/);
  const task = writeTask(card, b);
  assert.match(task, /at least 0\.7 wide and 0\.7 high/);
  assert.doesNotMatch(task, /handful of big words/);
  assert.match(task, /one crop for each of: broker-renewals, marketing-r/);
});

test('the second reading strikes lettering from drawn props', () => {
  assert.match(reviewTask(card, b, {}),
    /Strike every callout, dimension and note/);
});

test('every writer call asks for the guides in the cached system', async () => {
  const w = writer('marketing-results');
  const seen = [];
  await writePrompt(card, b, { ...w.d, ask: (q) => {
    seen.push(q.guides);
    return w.d.ask(q);
  } }, []);
  assert.equal(seen.length, 3);
  for (const g of seen) assert.deepEqual(g, GUIDES);
});
