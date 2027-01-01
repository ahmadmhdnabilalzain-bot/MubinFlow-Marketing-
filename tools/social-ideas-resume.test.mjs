// A choice of idea that stopped is taken up by the same piece, though
// what the other pieces took has changed since.
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { fileTalks } from './lib/talk-seat.mjs';

const P = { buyer: { say: 'The owner of a UAE florist', source: 'test' },
  today: [{ say: 'Orders sit in a phone', source: 'test' }],
  cost: [{ say: 'A wedding date is missed', source: 'test' }],
  difference: [{ say: 'One book for orders', source: 'test' }] };
const ideas = (tag) => ({ ideas: [1, 2, 3, 4].map((n) => ({
  line: `${tag} line ${n}`, scene: `Scene ${n}`, contrast: 'two books',
  difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' } })) });

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'idea-resume-'));
  const w = { asked: 0, stop: true,
    talks: () => fileTalks(path.join(dir, 'talks.json')) };
  const ask = async ({ task }) => {
    if (!task.includes('<ideas>')) {
      w.asked += 1;
      return { text: JSON.stringify(ideas(`set ${w.asked}`)) };
    }
    if (w.stop) throw new Error('the run stopped');
    return { text: '{"pick":1,"why":"true","words":"I take the first."}' };
  };
  w.choose = (more) => ideaChooser(ask)({ brief: { positioning: P },
    door: (_s, _r, fn) => fn(), ...w.talks(), ...more });
  return w;
}

test('the piece takes up its own talk and its own ideas', async (c) => {
  mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
  c.after(() => mock.timers.reset());
  const w = world();
  await assert.rejects(w.choose({ piece: 'p2' }), /run stopped/);
  w.stop = false;
  // rule (b): the buyer's call broke, so it is asked again after 10 min
  mock.timers.tick(11 * 60_000);
  const line = await w.choose({ piece: 'p2', taken: ['another idea'] });
  assert.equal(w.asked, 1, 'new ideas were asked for');
  assert.match(line, /set 1 line 1/);
  assert.deepEqual(w.talks().talks.map((t) => t.state), ['confirmed']);
});

test('another piece, or new words, is another choice', async () => {
  const w = world();
  await assert.rejects(w.choose({ piece: 'p2' }), /run stopped/);
  w.stop = false;
  await w.choose({ piece: 'p3' });
  await w.choose({ piece: 'p2', request: 'Warmer, please.' });
  assert.equal(w.asked, 3);
});
