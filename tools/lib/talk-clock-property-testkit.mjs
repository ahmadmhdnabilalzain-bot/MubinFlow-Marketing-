// The tools road of a talk on random runs over five days, by the shared
// world and rules (talk-clock-kit.mjs): each run of the command is a
// freshly started process, and some die between a call's record and its
// end. Every question a side raised is on the talk. The long runs are cut
// into files (tools/talk-clock-property-*.test.mjs), none over two minutes.
import * as r from '../../packages/engine/src/marketing/index.ts';
import { pointed } from './points-testkit.mjs';
import { drive, END, iso, uneven, WIDEST, world }
  from './talk-clock-kit.mjs';
import { unfinished } from './talk-unfinished.mjs';

const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';

// the Managing Director rules the first pair; the second's ruler has
// someone above, so its silences reach the hand-up
export const opened = (opener = ASKER, to = MAKER) => r.marketingTalkForced(
  r.marketingTalkOpen({ id: 'o1:film', client: 'demo', channel: 'consult',
    opener, to, question: 'The light is cold.' }, iso(0)));
export const PASSABLE = () => opened('copywriter', 'graphic-designer');

export function road(w, said, plant = false, start = opened()) {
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

export const one = (crash, start = opened, uneasy = false) => async (seed) => {
  const w = world(seed, {}, crash), said = [];
  const x = road(w, said, false, start());
  const { bad } = await (uneasy
    ? drive(w, x, END, uneven(seed), WIDEST) : drive(w, x));
  const held = new Set(x.talk().turns.map((y) => y.text));
  const lost = crash ? [] : said.filter((q) => !held.has(q));
  return lost.length ? [...bad, `words lost: ${lost[0]}`] : bad;
};
