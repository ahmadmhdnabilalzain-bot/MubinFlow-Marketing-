// The film script and the ideas after a ruling that does not let them
// stand: acted on only by new work that passes its checks, made by a maker
// given the ruling's words; else held, with nothing bought after it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { scriptHolds, settleScript } from './lib/social-film-script.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { fileTalks } from './lib/talk-seat.mjs';

const json = (v) => ({ text: JSON.stringify(v) });
const RULING = 'RULED: name the hour.';
const verdict = (q) => {
  if (q.task.includes('"stands"') || q.system.includes('"stands"')) {
    return json({ stands: false, words: RULING });
  }
  return json({ confirmed: true, words: 'I have it.' });
};

const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  ...more });
const script = (caption) => ({ caption, motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] });
const said = (say) => [{ say, source: 'test' }];
const brief = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah', source: 'test' },
    today: said('Bread is fetched at dawn'),
    cost: said('A cafe opens late'), difference: said('At the door by 6') },
  mustNotSay: ['Any price'], facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };

const film = (rewrite) => {
  const w = { got: { script: script('Bread by 6.'), base: '',
    reading: { myBusiness: false } }, tasks: [] };
  const write = async (task) => { w.tasks.push(task);
    return JSON.stringify(rewrite(task)); };
  w.run = () => settleScript({ got: w.got, brief, write, save: () => {},
    ask: async (q) => verdict(q) });
  w.ruled = () => w.tasks.filter((t) => t.includes(RULING)).length;
  return w;
};

test('film: a refused rewrite holds, is tried once more, then no more',
  async () => {
    const w = film(() => ({ ...script('x'), shots: [] }));
    for (let n = 0; n < 4; n += 1) await w.run();
    assert.equal(w.ruled(), 2);
    assert.equal(scriptHolds(w.got).length, 1);
  });

test('film: a new script on the ruling lets it go on', async () => {
  const w = film((task) => script(task.includes(RULING)
    ? 'Loaves at 6.' : 'Bread by 6.'));
  await w.run();
  assert.equal(w.ruled(), 1);
  assert.equal(w.got.script.caption, 'Loaves at 6.');
  assert.deepEqual(scriptHolds(w.got), []);
});

const P = { buyer: { say: 'The owner of a UAE florist', source: 'test' },
  today: [{ say: 'Orders sit in a phone', source: 'test' }],
  cost: [{ say: 'A wedding date is missed', source: 'test' }],
  difference: [{ say: 'One book for orders', source: 'test' }] };
const ideas = (tag) => ({ ideas: [1, 2, 3, 4].map((n) => ({
  line: `${tag} line ${n}`, scene: `Scene ${n}`, contrast: 'two books',
  difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' } })) });

/** `onRuling`: what the writer gives once it is handed the ruling. */
const choice = (onRuling) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'idea-ruled-'));
  const w = { tasks: [] };
  const talks = () => fileTalks(path.join(dir, 'talks.json'));
  const ask = async (q) => {
    if (q.task.includes('<ideas>')) {
      return json(q.task.includes('ruled line')
        ? { pick: 1, why: 'it names the hour' }
        : { pick: 0, why: 'none is true' });
    }
    if (q.task.includes('<brief>')) {
      w.tasks.push(q.task);
      return json(q.task.includes(RULING) ? onRuling
        : ideas(`set ${w.tasks.length}`));
    }
    return verdict(q);
  };
  w.run = () => ideaChooser(ask)({ brief: { positioning: P }, piece: 'p1',
    door: (_s, _r, fn) => fn(), ...talks() });
  w.ruled = () => w.tasks.filter((t) => t.includes(RULING)).length;
  return w;
};

test('ideas: nothing new on the ruling: no line is handed on', async () => {
  const w = choice({ ideas: [] });
  await assert.rejects(w.run(), /ruling/);
  const once = w.ruled();
  await assert.rejects(w.run(), /ruling/);
  const twice = w.ruled();
  await assert.rejects(w.run(), /ruling/);
  assert.ok(once > 0 && twice > once);
  assert.equal(w.ruled(), twice);
});

test('ideas: new ideas on the ruling are chosen from', async () => {
  const w = choice(ideas('ruled'));
  assert.match(await w.run(), /ruled line 1/);
});
