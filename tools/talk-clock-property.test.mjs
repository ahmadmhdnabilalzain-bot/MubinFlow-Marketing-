// The tools road of a talk on random runs over five days, by the shared
// world and rules (lib/talk-clock-kit.mjs): each run of the command is a
// freshly started process, and some die between a call's record and its
// end. Every question a side raised is on the talk.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { pointed } from './lib/points-testkit.mjs';
import { drive, iso, runs, world } from './lib/talk-clock-kit.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';

const opened = () => r.marketingTalkForced(r.marketingTalkOpen({
  id: 'o1:film', client: 'demo', channel: 'consult', opener: ASKER,
  to: MAKER, question: 'The light is cold.' }, iso(0)));

function road(w, said, plant = false) {
  let filed = JSON.stringify([opened()]);
  const order = { approvals: [] };
  const seat = (who) => (who === ASKER ? 'asker' : 'maker');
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

const one = (crash) => async (seed) => {
  const w = world(seed, {}, crash), said = [];
  const x = road(w, said);
  const { bad } = await drive(w, x);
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

test('a planted second asking breaks a rule, the first round too',
  async () => {
    const w = world(1, { maker: 'mute', asker: 'mute' });
    const { bad } = await drive(w, road(w, [], true), 0);
    assert.ok(bad.some((x) => / asked 2 times in one pass at 0$/.test(x)),
      bad.join('; '));
  });
