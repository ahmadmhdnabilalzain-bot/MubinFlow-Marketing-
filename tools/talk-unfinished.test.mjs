// The talk on file is finished before anything is redone: only the missing
// confirmation is asked, bounded over all runs, and a held one holds.
import assert from 'node:assert/strict';
import test from 'node:test';
import './lib/ts-load.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { REASKS, unfinished } from './lib/talk-unfinished.mjs';

const YES = { confirmed: true, words: 'I have it.' };
const rule = (stands) => async () => ({ stands, words: 'Cut it.' });
const silent = async () => ({ words: '' });

/** A talk ruled on and never confirmed, as an earlier run left it. */
async function left({ stands = true, have = silent, spent = true } = {}) {
  const talks = [];
  await settle(talks, { id: 'copy-review:p1', channel: 'copy-review',
    opener: 'creative-director', answerer: 'copywriter',
    about: 'the heading', answer: 'the page', spent,
    read: async () => LATER, again: async () => LATER,
    rule: rule(stands), have, act: async () => LATER });
  return talks;
}

/** One later run over `talks`, with every ask and row noted. */
function run(talks, have = silent, stands = true) {
  const asked = [];
  const rows = [];
  const done = unfinished({ talks, channel: 'copy-review', order: 'J1',
    matter: 'p1', of: (t) => t.id.endsWith(':p1'),
    rule: async (t) => { asked.push('rule'); return rule(stands)(t); },
    have: async (who) => { asked.push(who); return have(); },
    hold: (row) => rows.push(row) });
  return { done, asked, rows };
}

test('no talk, or a round still open: none, and nothing is asked',
  async () => {
    assert.equal(await run([]).done, 'none');
    const talks = [];
    await settle(talks, { id: 'copy-review:p1', channel: 'copy-review',
      opener: 'creative-director', answerer: 'copywriter',
      about: 'the heading', answer: 'the page',
      read: async () => ({ settled: false, words: 'No.' }),
      again: async () => LATER });
    const r = run(talks);
    assert.equal(await r.done, 'none');
    assert.deepEqual(r.asked, []);
  });

test('the confirmation that now comes closes the talk, it alone asked',
  async () => {
    const talks = await left();
    const r = run(talks, async () => YES);
    assert.equal(await r.done, 'closed');
    assert.deepEqual(r.asked, ['creative-director', 'copywriter']);
    assert.equal(talks[0].state, 'confirmed');
    assert.deepEqual(r.rows, []);
  });

test('still silent: TalkHeld with its reason and one row; over all runs '
  + 'the askings end', async () => {
  const talks = await left();
  let asks = 0;
  for (let n = 0; n < REASKS + 2; n += 1) {
    const r = run(talks);
    await assert.rejects(r.done, (e) => e.name === 'TalkHeld'
      && /not confirmed/.test(e.message));
    assert.deepEqual(r.rows.map((x) => [x.order, x.matter]), [['J1', 'p1']]);
    asks += r.asked.length;
    if (n >= REASKS) assert.deepEqual(r.asked, []);
  }
  assert.equal(asks, REASKS * 3);
});

test('a ruling against the work, confirmed, is left for the maker: closed',
  async () => {
    const talks = await left({ stands: false });
    const r = run(talks, async () => YES, false);
    assert.equal(await r.done, 'closed');
    assert.equal(talks[0].acted, undefined);
  });

test('unruled work the asker never confirmed: only its yes is asked, from '
  + 'the shelf, and the talk is filed back', async () => {
  const talks = [];
  await settle(talks, { id: 'gate:p1', channel: 'gate',
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', read: async () => LATER, again: async () => LATER });
  const kept = new Map([['gate:p1', talks[0]]]);
  const shelf = { get: (id) => kept.get(id), put: (t) => kept.set(t.id, t) };
  const asked = [];
  const got = await unfinished({ shelf, id: 'gate:p1', order: 'J1',
    matter: 'p1', confirm: async (t) => { asked.push(t.asker); return YES; } });
  assert.equal(got, 'closed');
  assert.deepEqual(asked, ['creative-director']);
  assert.equal(kept.get('gate:p1').state, 'confirmed');
});

test('a ruled work whose tries are used is held with nothing asked',
  async () => {
    const talks = await left({ stands: false, have: async () => YES,
      spent: true });
    talks[0].turns.push(...['1', '2'].map(() => ({ by: 'copywriter',
      kind: 'event', text: 'A try at the ruled work begins.' })));
    const r = run(talks, async () => YES, false);
    await assert.rejects(r.done, { name: 'TalkHeld' });
    assert.deepEqual(r.asked, []);
  });
