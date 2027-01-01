// Ideas made on a ruling are shown to the buyer, never bought again,
// where the buyer is silent or the run stops (stranger-buyer/ideas).
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import 'tsx';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { fileTalks } from './lib/talk-seat.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const P = { buyer: { say: 'The owner of a UAE florist', source: 'test' },
  today: [{ say: 'Orders sit in a phone', source: 'test' }],
  cost: [{ say: 'A wedding date is missed', source: 'test' }],
  difference: [{ say: 'One book for orders', source: 'test' }] };
const ideas = (tag) => ({ ideas: [1, 2, 3, 4].map((n) => ({
  line: `${tag} line ${n}`, scene: `Scene ${n}`, contrast: 'two books',
  difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' } })) });

function world(mode) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'idea-mend-'));
  const w = { made: 0, read: 0,
    talks: () => fileTalks(path.join(dir, 'talks.json')) };
  const ask = async ({ task, system = '' }) => {
    const t = `${system}${task}`;
    if (/"confirmed"/.test(t)) return { text: had('I have it.') };
    if (/"stands"/.test(t)) {
      return { text: ruled('Offer warmer ideas.', false) };
    }
    if (task.includes('<ideas>')) {
      if (!task.includes('warm set')) {
        return { text: '{"pick":0,"why":"none is true"}' };
      }
      w.read += 1;
      if (mode.buyer) return mode.buyer();
      return { text: '{"pick":1,"why":"true"}' };
    }
    if (t.includes('Confirm or not')) {
      return { text: '{"settled":true,"words":"These are warmer."}' };
    }
    if (!t.includes('<brief>')) {
      return { text: '{"settled":false,"words":"none is true"}' };
    }
    if (!t.includes('The ruling, obey it')) {
      return { text: JSON.stringify(ideas(`cold set ${
        t.match(/Offer new ideas/g)?.length ?? 0}`)) };
    }
    w.made += 1;
    return { text: JSON.stringify(ideas(`warm set ${'abc'[w.made - 1]}`)) };
  };
  w.choose = () => ideaChooser(ask)({ brief: { positioning: P },
    piece: 'p1', door: (_s, _r, fn) => fn(), ...w.talks() });
  return w;
}

for (const [name, buyer] of [
  ['silent', async () => ({ text: '' })],
  ['killed', async () => { throw new Error('process killed'); }]]) {
  test(`ideas: ${name} buyer after the ruled ideas`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
    const mode = { buyer };
    const w = world(mode);
    await assert.rejects(w.choose());
    assert.equal(w.made, 1);
    mode.buyer = null;
    // the next run is not yet the buyer's time; the one after is
    t.mock.timers.tick(60_000);
    const soon = await w.choose().catch(() => undefined);
    t.mock.timers.tick(soon ? 0 : 7 * 3600_000);
    const line = soon ?? await w.choose();
    assert.equal(w.made, 1, 'the ideas are not bought again');
    assert.match(line, /warm set a line 1/);
  });
}

test('ideas: killed after a no', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
  let n = 0;
  const mode = { buyer: async () => {
    n += 1;
    if (n === 1) return { text: '{"pick":0,"why":"not yet"}' };
    throw new Error('process killed');
  } };
  const w = world(mode);
  await assert.rejects(w.choose());
  assert.equal(w.made, 2);
  mode.buyer = null;
  let line;
  for (const h of [1, 7, 30]) {
    t.mock.timers.tick(h * 3600_000);
    line = await w.choose().catch((e) => e);
    if (typeof line === 'string') break;
  }
  assert.equal(w.made, 2, 'the ideas are not bought again');
  assert.match(line, /warm set b line 1/);
});
