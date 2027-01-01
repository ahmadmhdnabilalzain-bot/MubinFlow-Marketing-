// The manager has the made work only after the one who asked was silent
// four times. A check that fails is no silence, whatever the clock did.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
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

const T0 = Date.parse('2027-01-01T09:00:00.000Z');
const iso = (min) => new Date(T0 + min * 60_000).toISOString();
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';
const ok = (m) => { assert.ok(m.ok, m.why); return m.talk; };

function confirmed(pair = [ASKER, MAKER]) {
  const [asker, maker] = pair;
  let t = marketingTalkForced(r.marketingTalkOpen({ id: 'o1:piece',
    client: 'demo', channel: 'consult', opener: asker, to: maker,
    question: 'Too cold.' }, iso(0)));
  t = ok(r.marketingTalkRule(t, t.ruler, 'Warm it.', iso(0), false));
  for (const side of [asker, maker]) {
    t = ok(r.marketingTalkConfirm(t, side, 'I have it.', iso(0)));
  }
  return t;
}

/** One talk driven by the clock; `plan(n)` is the asker's n-th check. */
function walk(t, plan, word = 'Keep it warm.', stands = true,
  mute = () => false, pair = [ASKER, MAKER]) {
  const [asker, maker] = pair;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silences-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"o1","approvals":[]}');
  const talks = [confirmed(pair)];
  atHome(talks, { rows: file, job: 'o1' });
  fromList(talks, talks[0]);
  const seen = { made: 0, checks: 0, manager: 0 };
  const act = checked(onNewWork(() => seen.made, async () => {
    seen.made += 1;
    return 'made';
  }, { free: true }), (talk) => askerCheck(talk, () => {
    seen.checks += 1;
    const got = plan(seen.checks);
    if (got === 'down') throw new Error('the service failed');
    if (got === 'mute') throw noAnswer('no answer');
    if (got === 'no') return '{"settled":false,"words":"Still cold."}';
    return '{"settled":true,"words":"Warm now."}';
  }, { work: 'new' }, () => {}));
  t.mock.timers.enable({ apis: ['Date'], now: T0 });
  const run = async (min) => {
    t.mock.timers.setTime(T0 + min * 60_000);
    await settle(talks, { id: talks[0].id, channel: 'consult',
      opener: asker, answerer: maker, material: () => 'The piece.',
      about: 'Too cold.', again: async () => LATER, read: async () => LATER,
      rule: async (shown) => {
        seen.manager += 1;
        if (mute(shown)) return '';
        return pointed('ruling', JSON.parse(ruled(word, stands)));
      },
      have: async () => pointed('receipt',
        { confirmed: true, words: 'I have it.' }),
      act, save: () => {} }, () => iso(min)).catch((e) => {
      if (!/service failed|held/i.test(e.message)) throw e;
    });
  };
  return { seen, run, talk: () => talks[0] };
}

test('a check that fails counts no step towards the manager', async (t) => {
  const { seen, run, talk } = walk(t, (n) => (n === 1 ? 'mute'
    : n < 7 ? 'down' : 'yes'));
  for (let n = 0; n <= 8; n += 1) await run(n * 400);
  assert.equal(seen.manager, 0, 'one silence is not four');
  assert.ok(talk().acted, 'the asker read it when the service was back');
  assert.equal(seen.made, 1, 'made once');
});

test('after four silences the manager has it', async (t) => {
  const { seen, run } = walk(t, () => 'mute');
  for (let n = 0; n <= 3; n += 1) await run(n * 400);
  assert.equal(seen.manager, 0, 'not before the fourth silence');
  await run(4 * 400);
  assert.equal(seen.manager, 1);
  assert.equal(seen.made, 1, 'made once');
});

test('after an answer the count starts again', async (t) => {
  // three silences, a no, then one silence on the new work
  const { seen, run, talk } = walk(t, (n) => (n === 4 ? 'no'
    : n < 6 ? 'mute' : 'yes'));
  for (let n = 0; n <= 8; n += 1) await run(n * 400);
  assert.equal(seen.manager, 0, 'one silence since its answer');
  assert.ok(talk().acted, 'the asker read the new work');
});

const inPlace = (x) => x.takes && x.by !== ASKER;

test('the manager\'s yes in the asker\'s place ends the talk', async (t) => {
  const { seen, run, talk } = walk(t, () => 'mute', 'It does it.', true);
  for (let n = 0; n <= 8; n += 1) await run(n * 400);
  assert.deepEqual([seen.made, seen.manager, seen.checks], [1, 1, 4]);
  assert.ok(talk().acted, JSON.stringify(talk().turns));
  const said = talk().turns.filter(inPlace);
  assert.deepEqual(said.map((x) => [x.by, x.kind, x.text]),
    [[talk().ruler, 'confirm', 'It does it.']]);
  assert.equal(talk().turns.filter((x) => x.kind === 'ruling').length, 1);
});

test('its no goes to the maker, and the asker reads first again',
  async (t) => {
    const { seen, run, talk } = walk(t, (n) => (n < 5 ? 'mute' : 'yes'),
      'Still cold.', false);
    for (let n = 0; n <= 8; n += 1) await run(n * 400);
    assert.deepEqual([seen.made, seen.manager, seen.checks], [2, 1, 5]);
    assert.ok(talk().acted, 'the asker read the second work');
    assert.deepEqual(talk().turns.filter(inPlace)
      .map((x) => [x.kind, x.refusal]), [['again', true]]);
  });

test('a manager silent four times too: the seat above reads', async (t) => {
  const asked = [];
  let manager;
  // silent to the asker's checks, and the first seat to read is silent
  const { run, talk, seen } = walk(t, () => 'mute', 'It does it.', true,
    (shown) => {
      if (!shown.answer.includes('Read it in their place')) return false;
      manager ??= shown.ruler;
      asked.push(shown.ruler);
      return shown.ruler === manager;
    }, ['copywriter', 'graphic-designer']);
  for (let n = 0; n <= 14; n += 1) await run(n * 800);
  const above = asked.at(-1);
  assert.notEqual(above, manager, `only the manager was asked: ${asked}`);
  assert.equal(asked.filter((who) => who === manager).length, 4);
  assert.deepEqual(talk().turns.filter((x) => x.takes && !x.silent)
    .map((x) => [x.by, x.kind]), [[above, 'confirm']]);
  assert.ok(talk().acted, JSON.stringify(talk().turns));
  assert.equal(seen.made, 1, 'made once');
});
