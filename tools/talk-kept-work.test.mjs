// Work that was made is kept until the one who must check it has read it
// (LEDGER 5dp): a silent asker costs the maker no try, the same work is
// asked about when due, and nothing is made or bought a second time.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import * as r from '../packages/engine/src/marketing/index.ts';
import { marketingTalkForced }
  from '../packages/engine/src/marketing/talk-verdict.ts';
import { confirmEdits } from './lib/site-legal-talk.mjs';
import { remade } from './lib/site-ruled.mjs';
import { carryRead } from './lib/rule-talks.mjs';
import { newWords, realWork } from './lib/talk-maker.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { ruled } from './lib/had-testkit.mjs';
import { noAnswer } from './lib/seat-silence.mjs';

const T0 = Date.parse('2027-01-01T09:00:00.000Z');
const iso = () => new Date(Date.now()).toISOString();
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';
const json = (v) => JSON.stringify(v);
const YES = json({ settled: true, words: 'Warm now.' });
// a maker's words are checked point by point
const POINTED = json({ settled: true, words: 'Warm now.',
  points: [{ point: 'Warmth', says: 'Warmer.' }] });
const ok = (m) => { assert.ok(m.ok, m.why); return m.talk; };
const clock = (t) => t.mock.timers.enable({ apis: ['Date'], now: T0 });
const later = (t, min = 11) => t.mock.timers.setTime(Date.now()
  + min * 60_000);

/** Ruled "does not stand", confirmed by both, nothing made yet. */
function ruledTalk(id = 'o1:piece') {
  let t = marketingTalkForced(r.marketingTalkOpen({ id, client: 'demo',
    channel: 'consult', opener: ASKER, to: MAKER,
    question: 'Too cold.' }, iso()));
  t = ok(r.marketingTalkRule(t, t.ruler, 'Warm it.', iso(), false));
  for (const side of [ASKER, MAKER]) {
    t = ok(r.marketingTalkConfirm(t, side, 'I have it.', iso()));
  }
  return t;
}

/** The talk run twice by its clock; the asker is silent the first time. */
async function ride(t, act) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kept-')),
    'order.json');
  fs.writeFileSync(file, '{"jobNumber":"o1","approvals":[]}');
  const talks = [ruledTalk()];
  atHome(talks, { rows: file, job: 'o1' });
  fromList(talks, talks[0]);
  const run = () => settle(talks, { id: talks[0].id, channel: 'consult',
    opener: ASKER, answerer: MAKER, material: () => 'The piece.',
    about: 'Too cold.', again: async () => LATER,
    read: async () => LATER, act, save: () => {} });
  later(t, 1);
  await run();
  later(t);
  await run();
  return talks[0];
}

for (const [name, road] of Object.entries({
  'a changed file or record': (seen, check) => realWork(() => seen.made,
    async () => { seen.made += 1; return 'Made.'; }, check),
  'the maker\'s new words': (seen, check) => newWords({ first: 'Draft.',
    ask: async () => { seen.made += 1; return json({ confirmed: true,
      words: `Warmer ${seen.made}.` }); }, check, save: () => {} }),
})) {
  test(`${name}: silence keeps it, the same one is read when due`,
    async (t) => {
      clock(t);
      const seen = { made: 0, asked: 0 };
      const talk = await ride(t, road(seen, async () => {
        seen.asked += 1;
        return seen.asked === 1 ? '' : POINTED;
      }));
      assert.deepEqual(seen, { made: 1, asked: 2 });
      assert.ok(talk.acted, 'the yes on that work closes it');
    });
}

test('a legal edit: the silent writer is asked about that sentence',
  async (t) => {
    clock(t);
    const change = { page: 'privacy', language: 'ar', why: 'language',
      from: 'نحفظ بياناتك.', to: 'نحفظ بياناتكم.' };
    const NEW = 'ونحفظ بياناتكم.';
    const seen = [];
    let decided = false;
    let checks = 0;
    const seat = async ({ step, task }) => {
      seen.push({ step, task });
      if (step === 'talk-legal-read') {
        return json({ verdicts: JSON.parse(task).map(({ id }) =>
          ({ id, settled: false, words: 'Not yet.' })) });
      }
      if (step === 'talk-rule') {
        decided = true;
        return ruled('Keep the verb first.', false);
      }
      if (step === 'talk-legal-check') {
        checks += 1;
        if (checks === 1) throw noAnswer('gone quiet');
        return YES;
      }
      if (step.startsWith('talk-have')) {
        return json({ confirmed: true, words: 'I have it.' });
      }
      return json({ to: decided ? NEW : change.to });
    };
    const ctx = { talks: [], save: () => {}, seat,
      cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'legal-')) };
    const run = () => confirmEdits(ctx, {}, [change], () => true);
    await assert.rejects(run(), /legal edit|quiet/);
    later(t);
    const [out] = await run();
    assert.equal(out.to, NEW);
    assert.equal(checks, 2);
    const after = seen.slice(seen.findIndex((s) => s.step === 'talk-rule'));
    assert.equal(after.filter((s) => s.step === 'talk-legal').length, 1,
      'one sentence was bought on the ruling');
  });

test('a ruled site document: one new version, read when due', async (t) => {
  clock(t);
  const talk = { ...ruledTalk('website-sitemap:page@v1') };
  const order = { jobNumber: 'o1', talks: [talk], approvals: [] };
  atHome(order.talks, { on: order, job: 'o1' });
  let version = 1;
  const bodies = [{ a: 'old' }];
  let checks = 0;
  const ctx = { order, save: () => {}, seat: async () => {
    checks += 1;
    if (checks === 1) throw noAnswer('gone quiet');
    return YES;
  } };
  const go = () => remade({ ctx, due: order.talks.filter((x) => !x.acted),
    read: async (v) => ({ envelope: { version },
      body: bodies[(v ?? version) - 1] }),
    make: async () => { bodies.push({ a: `new ${version += 1}` }); } });
  await go().catch((e) => assert.match(e.message, /quiet/));
  later(t);
  await go();
  assert.equal(version, 2, 'nothing was written a second time');
  assert.equal(checks, 2);
  assert.ok(order.talks[0].acted);
});

test('a ruled rule reading: the mended draft is kept for its reader',
  async (t) => {
    clock(t);
    const talk = ruledTalk('o1:rules');
    const talks = [talk];
    atHome(talks, { job: 'o1', on: { approvals: [] } });
    fromList(talks, talk);
    const s = { talks, draft: { text: 'Old.' } };
    let mends = 0;
    let reads = 0;
    const o = { save: () => {}, ask: async () => {
      reads += 1;
      return { text: reads === 1 ? '' : YES };
    } };
    const go = () => carryRead(o, s, async () => {
      s.draft.text = `Mended ${mends += 1}.`;
    }, () => s.draft.text !== 'Old.');
    later(t, 1);
    await go();
    later(t);
    await go();
    assert.equal(mends, 1, 'one mend');
    assert.equal(s.draft.text, 'Mended 1.');
    assert.ok(s.talks[0].acted);
  });
