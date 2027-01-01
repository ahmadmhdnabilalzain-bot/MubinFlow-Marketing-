// A talk with new work on its ruling, driven by the clock, and what the
// one who asked says of it (talk-asker-silences, talk-silent-checker-*).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as r from '../packages/engine/src/marketing/index.ts';
import { marketingTalkForced }
  from '../packages/engine/src/marketing/talk-verdict.ts';
import { atHome, fromList } from './lib/talk-home.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { onNewWork } from './lib/talk-ruling.mjs';
import { askerCheck, checked } from './lib/talk-seat.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { pointed } from './lib/points-testkit.mjs';
import { ruled } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';

const T0 = Date.parse('2027-01-01T09:00:00.000Z');
const iso = (min) => new Date(T0 + min * 60_000).toISOString();
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';
const ok = (m) => { assert.ok(m.ok, m.why); return m.talk; };

export function confirmed([opener, to] = [ASKER, MAKER]) {
  let t = marketingTalkForced(r.marketingTalkOpen({ id: 'o1:piece',
    client: 'demo', channel: 'consult', opener, to,
    question: 'Too cold.' }, iso(0)));
  t = ok(r.marketingTalkRule(t, t.ruler, 'Warm it.', iso(0), false));
  for (const side of r.marketingTalkSides(t)) {
    t = ok(r.marketingTalkConfirm(t, side, 'I have it.', iso(0)));
  }
  return t;
}

/** One talk driven by the clock; `plan(n)` is the asker's n-th check. */
export function walk(t, plan, word = 'Keep it warm.', stands = true,
  manager = () => ruled(word, stands), start = confirmed(),
  kept = () => {}, own = () => false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silences-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"o1","approvals":[]}');
  const talks = [start];
  /** `t` as the talk the next run takes up. */
  const load = (t) => {
    talks.splice(0, talks.length, t);
    atHome(talks, { rows: file, job: 'o1' });
    fromList(talks, talks[0]);
  };
  load(start);
  const seen = { made: 0, checks: 0, manager: 0, asked: [] };
  const act = checked(onNewWork(() => seen.made, async () => {
    seen.made += 1;
    return 'made';
  }, { free: true }), (talk) => own() ? false : askerCheck(talk, () => {
    seen.checks += 1;
    const got = plan(seen.checks);
    if (got === 'down') throw new Error('the service failed');
    // the process stops: nothing after this is saved
    if (got === 'killed') throw new Error('the run was killed');
    if (got === 'mute') throw noAnswer('no answer');
    if (got === 'no') return '{"settled":false,"words":"Still cold."}';
    return '{"settled":true,"words":"Warm now."}';
  }, { work: 'new' }, () => kept(talks[0])));
  t.mock.timers.enable({ apis: ['Date'], now: T0 });
  const run = async (min) => {
    t.mock.timers.setTime(T0 + min * 60_000);
    await settle(talks, { id: talks[0].id, channel: 'consult',
      opener: start.asker, answerer: start.to, material: () => 'The piece.',
      about: 'Too cold.', again: async () => LATER, read: async () => LATER,
      // an empty reply of `manager` is a seat that says nothing
      rule: async (shown) => {
        seen.asked.push(shown.ruler);
        const got = manager(seen.manager += 1, shown);
        return got && pointed('ruling', JSON.parse(got));
      },
      have: async () => pointed('receipt',
        { confirmed: true, words: 'I have it.' }),
      act, save: () => kept(talks[0]) }, () => iso(min)).catch((e) => {
      // a silent seat's throw is the job runner's: it asks again later
      if (!e.noAnswer && !/service failed|held/i.test(e.message)) throw e;
    });
  };
  return { seen, run, load, talk: () => talks[0], dir, file };
}
