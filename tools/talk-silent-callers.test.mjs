// The callers that check ruled work by their own act: an asker who says
// nothing is woken by the clock like on every checked() channel, and the
// wake remakes nothing (LEDGER 5dp).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { actOn } from './lib/approval-talks.mjs';
import { onRuling } from './lib/film-bar-talk.mjs';
import { reviewTalk } from './lib/gen-loop-talk.mjs';
import { had, jobTalks, ruled } from './lib/had-testkit.mjs';
import { ruledRework } from './lib/interaction-ruling.mjs';
import { silent } from './lib/talk-ruling.mjs';
import { LATER, settle } from './lib/talks.mjs';

const at = (m) => () => new Date(Date.parse('2026-12-01T08:00:00Z')
  + m * 60_000).toISOString();
const YES = '{"settled":true,"words":"It is right now."}';

/** A talk ruled against its maker and confirmed, the ruled work not yet
 * made: `act: later` says so. */
async function ruledOn(channel) {
  const talks = jobTalks();
  await settle(talks, { id: `${channel}:website-design:up:1`, channel,
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', spent: true, read: async () => LATER,
    again: async () => LATER, act: async () => LATER,
    material: () => 'the page',
    have: async () => ({ confirmed: true, words: 'I have it.' }),
    rule: async () => ({ stands: false, words: 'Mend it.' }) }, at(0));
  return talks;
}

/** Silent at minute 0, then asked at minute 10: `made()` stays at one. */
async function woken(talks, go, seat, made) {
  await go(0);
  assert.equal(made(), 1);
  assert.ok(silent(talks[0]), 'marked for the clock');
  seat.say = YES;
  await go(10);
  assert.ok(talks[0].acted, 'the answer at the wake is the act');
  assert.equal(made(), 1, 'no new make');
}

const carry = (talks, act) => (m) => settle(talks, { id: talks[0].id,
  channel: talks[0].channel, opener: talks[0].asker, answerer: talks[0].to,
  about: 'x', act, read: async () => LATER, again: async () => LATER,
  material: () => 'the page', have: async () => LATER,
  rule: async () => LATER }, at(m)).catch((e) => e);

test('interaction plan: the reviewer silent on the new plan', async () => {
  const talks = await ruledOn('interaction-plan');
  const seat = { say: '' };
  let plan = 1;
  const act = ruledRework(() => plan, async () => { plan += 1; },
    async () => (seat.say ? JSON.parse(seat.say) : ''));
  await woken(talks, carry(talks, act), seat, () => plan - 1);
});

test('film bar: the judge silent on the changed film', async () => {
  const talks = await ruledOn('film-bar');
  const seat = { say: '' };
  const record = { recut: { ruled: 'Changed: sound' }, aspects: {} };
  const act = onRuling({ record, fault: () => '', save: async () => {},
    d: { barSay: async () => seat.say } });
  await woken(talks, carry(talks, act), seat, () => 1);
});

test('approval consult: the one who consulted, silent', async () => {
  const talks = await ruledOn('approval-consult');
  const seat = { say: '' };
  let page = 1;
  const run = { talks, artifact: 'website-design', records: [],
    now: at(0), work: () => page, rework: async () => { page += 1; },
    ask: async (q) => {
      if (q.kind === 'answer') return { confirmed: true, words: 'Cut.' };
      if (q.kind !== 'review' || !seat.say) return undefined;
      return { verdict: 'approve', reasons: ['It holds now.'] };
    } };
  const go = async (m) => {
    run.now = at(m);
    await actOn(run, talks[0]).catch((e) => e);
  };
  await woken(talks, go, seat, () => page - 1);
});

test('review loop: the reviewer silent on the ruled draft', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(at(0)()) });
  const seat = { say: '', ruled: false, mends: 0, asks: 0 };
  const record = { talks: [], adjustments: [] };
  let saved = 'draft';
  // the job's folder, where the loop's held rows lie
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'silent-loop-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const ctx = { job: { id: 'j1', kind: 'website' }, record,
    ports: { folder: { dir: root } },
    models: { review: 'r', draft: 'd' },
    cfg: { talk: { reviewers: ['creative-director'],
      makers: { website: 'web-developer' } } } };
  const ask = async (_c, step) => {
    if (step === 'rule') {
      seat.ruled = true;
      return ruled('Mend it.', false);
    }
    if (step !== 'confirm') return had('I have it.');
    if (!seat.ruled) return '{"settled":false,"words":"Still wrong."}';
    seat.asks += 1;
    return seat.say;
  };
  const tools = { ask, handed: (_c, _r, task) => task,
    save: (text) => { saved = text; },
    applied: async (_c, text) => { seat.mends += 1;
      return { text: `${text}+${seat.mends}`,
        rows: [{ outcome: 'applied' }] }; } };
  const run = () => reviewTalk(ctx, { adjustments: [{ what: 'x' }] },
    saved, tools).catch((e) => e);
  for (let n = 0; n < 4 && !seat.ruled; n += 1) await run();
  const talk = () => record.talks.at(-1);
  assert.ok(silent(talk()), 'marked for the clock');
  const [mends, asks, draft] = [seat.mends, seat.asks, saved];
  seat.say = YES;
  t.mock.timers.tick(10 * 60_000);
  assert.equal(await run(), draft, 'the ruled draft stands');
  assert.equal(seat.asks - asks, 1);
  assert.equal(seat.mends, mends, 'nothing mended again');
  assert.ok(talk().acted);
});
