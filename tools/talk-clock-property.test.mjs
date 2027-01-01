// The tools road of a talk on random runs over five days, by the shared
// world and rules (lib/talk-clock-kit.mjs): each run of the command is a
// freshly started process, and some die between a call's record and its
// end. Every question a side raised is on the talk.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { pointed } from './lib/points-testkit.mjs';
import { drive, END, iso, runs, uneven, WIDEST, world }
  from './lib/talk-clock-kit.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { asksNewThenRepeats, refusedThenRuled }
  from '../packages/marketing/tests/marketing/services/talk-clock-history.ts';

const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';

// the Managing Director rules the first pair; the second's ruler has
// someone above, so its silences reach the hand-up
const opened = (opener = ASKER, to = MAKER) => r.marketingTalkForced(
  r.marketingTalkOpen({ id: 'o1:film', client: 'demo', channel: 'consult',
    opener, to, question: 'The light is cold.' }, iso(0)));
const PASSABLE = () => opened('copywriter', 'graphic-designer');

function road(w, said, plant = false, start = opened()) {
  let filed = JSON.stringify([start]);
  const order = { approvals: [] };
  const seat = (who) => (who === start.asker ? 'asker' : 'maker');
  // a dead process asks nobody
  const call = (who) => {
    if (w.seen.dead) throw new Error('the process died');
    const got = w.call(who);
    // the planted fault: a seat that gave nothing is asked again at once
    if (plant && !got.words) w.call(who);
    return got;
  };
  const tick = async (min) => {
    const talks = JSON.parse(filed);
    // nothing is written once the process is dead
    const save = () => {
      if (!w.seen.dead) filed = JSON.stringify(talks);
    };
    try {
      await unfinished({ talks, save, on: order, order: 'o1',
        matter: 'film', at: () => iso(min), material: () => 'The film.',
        rule: async () => pointed('ruling',
          { stands: true, words: call('ruler').words }),
        have: async (who) => {
          const got = call(seat(who));
          if (got.words && !got.yes) said.push(got.words);
          return pointed('receipt',
            { confirmed: got.yes, words: got.words });
        } });
    } catch { /* held or a seat broke: the talk is kept */ }
    save();
  };
  return { talk: () => JSON.parse(filed)[0], tick };
}

const one = (crash, start = opened, uneasy = false) => async (seed) => {
  const w = world(seed, {}, crash), said = [];
  const x = road(w, said, false, start());
  const { bad } = await (uneasy
    ? drive(w, x, END, uneven(seed), WIDEST) : drive(w, x));
  const held = new Set(x.talk().turns.map((y) => y.text));
  const lost = crash ? [] : said.filter((q) => !held.has(q));
  return lost.length ? [...bad, `words lost: ${lost[0]}`] : bad;
};

test('tools road: two hundred random runs keep every clock', async () => {
  assert.equal(await runs(1, 200, one(false)), 'no run fails');
});

test('tools road: a process that dies in a call keeps every clock',
  async () => {
    assert.equal(await runs(201, 300, one(true)), 'no run fails');
  });

test('tools road: a manager with someone above, on uneven passes',
  async () => {
    assert.equal(await runs(1, 200, one(false, PASSABLE, true)),
      'no run fails');
  });

test('tools road: a manager silent four times is passed', async () => {
  const w = world(1, { asker: 'same', maker: 'same', ruler: 'mute' });
  const x = road(w, [], false, PASSABLE());
  const { bad } = await drive(w, x, 2000);
  assert.deepEqual(bad, []);
  assert.equal(x.talk().ruler, 'managing-director');
});

test('a planted second asking breaks a rule, the first round too',
  async () => {
    const w = world(1, { maker: 'mute', asker: 'mute' });
    const { bad } = await drive(w, road(w, [], true), 0);
    assert.ok(bad.some((x) => / asked 2 times in one pass at 0$/.test(x)),
      bad.join('; '));
  });

// a history no run of one side's calls leaves: the new question and the
// repeat of an answered one both still open, in either order
for (const order of ['the new question first', 'the repeat first']) {
  test(`a new question and a repeat, ${order}: the manager is asked`,
    async () => {
      const w = world(1, { asker: 'yes', maker: 'yes', ruler: 'yes' });
      const h = asksNewThenRepeats(opened());
      if (order === 'the repeat first') {
        h.turns.push(...h.turns.splice(-2).reverse());
      }
      const x = road(w, [], false, h);
      const { bad } = await drive(w, x, 100);
      assert.ok(w.seen.calls.some((c) => c.who === 'ruler' && c.at === 0),
        'the manager was not asked at the first pass');
      assert.equal(x.talk().state, 'confirmed');
      assert.deepEqual(bad, []);
    });
}

// the kit itself, on a road that hands up after the fourth silence
test('a run from a history counts a silence at its first pass', async () => {
  const w = world(1, { asker: 'yes', maker: 'yes', ruler: 'mute' });
  const t = asksNewThenRepeats(opened());
  const road = { talk: () => t, tick: async (min) => {
    if (![0, 10, 60, 360].includes(min)) return;
    w.call('ruler');
    if (min === 360) t.ruler = 'the seat above';
  } };
  const { bad } = await drive(w, road, 360);
  assert.deepEqual(bad.filter((x) => x.startsWith('handed up')), []);
});

test('a refusal before the last ruling holds nobody', async () => {
  const w = world(1, { asker: 'yes', maker: 'yes', ruler: 'yes' });
  const x = road(w, [], false, refusedThenRuled(opened()));
  await x.tick(0);
  assert.deepEqual(w.seen.calls.map((c) => c.who).sort(),
    ['asker', 'maker']);
  assert.equal(x.talk().state, 'confirmed');
});
