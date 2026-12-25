// Every place that asks a seat twice must reach the seat twice: a door
// that keeps answers keeps no ruling or confirmation it cannot read
// (LEDGER 4k).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { lookSeats } from './lib/app-look/review.mjs';
import { newOrder } from './lib/app-look/order.mjs';
import { contextOf } from './lib/app-look/seat.mjs';
import { siteSay } from './lib/site-gate-lines.mjs';
import { managerOf } from './lib/site-talk.mjs';
import { HAVE_ASK, haveOf, RULE_ASK, ruleOf } from './lib/talks.mjs';

const NOT_READ = '{"words":"Noted."}';
const GOOD = { rule: '{"stands":true,"words":"It stands."}',
  have: '{"confirmed":true,"words":"I have it."}' };
const TALK = { id: 'x:1', asker: 'creative-director', to: 'copywriter',
  ruler: 'project-manager', channel: 'app-look', question: 'q', turns: [],
  answer: 'Use the second line.' };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'second-'));
const read = { rule: (a) => ruleOf(a)?.words,
  have: (a) => (haveOf(a).unread ? undefined : haveOf(a).words) };

/** A seat that is unreadable first, then readable. */
function seat(move) {
  const got = { calls: 0, asked: [] };
  got.say = async (c) => {
    got.asked.push(`${c.system}\n${c.task}`);
    got.calls += 1;
    const text = got.calls === 1 ? NOT_READ : GOOD[move];
    return { text, costUsd: 0, model: c.model };
  };
  return got;
}
const site = (s) => ({ cacheDir: tmp(), jobNumber: 'J1', order: {},
  seat: async (c) => (await s.say(c)).text });

const DOORS = {
  'the app talks': (s) => {
    const file = path.join(tmp(), 'order.json');
    newOrder(file);
    const up = lookSeats(contextOf(file,
      JSON.parse(fs.readFileSync(file)), { ask: s.say }));
    return { rule: () => up.rule(TALK),
      have: () => up.have(TALK.to, TALK) };
  },
  'the website documents': (s) => {
    const up = managerOf(site(s), null);
    return { rule: () => up.rule(TALK),
      have: () => up.have(TALK.to, TALK) };
  },
  'the Arabic gate': (s) => {
    const say = siteSay(site(s));
    const at = (role, move) => say(role, move, `the talk\n${
      move === 'rule' ? RULE_ASK : ''}`, TALK);
    return { rule: () => at(TALK.ruler, 'rule'),
      have: () => at(TALK.to, 'have') };
  },
};

for (const [door, make] of Object.entries(DOORS)) {
  for (const move of ['rule', 'have']) {
    test(`${door}: ${move} is asked again for real`, async () => {
      const s = seat(move);
      const ask = make(s)[move];
      assert.equal(read[move](await ask()), undefined);
      const second = await ask();
      assert.equal(s.calls, 2, 'the unread answer was replayed');
      assert.ok(read[move](second), 'the second answer is not read');
      await ask();
      assert.equal(s.calls, 2, 'a readable answer was bought twice');
      assert.ok(s.asked[0].includes(move === 'rule' ? RULE_ASK : HAVE_ASK));
      assert.ok(!s.asked[0].includes('object {"words"}'));
    });
  }
}
