// "Not due yet" is never a no. A ruled talk whose asker's check is still
// waiting: nothing is refused or bought, one row stays, and the clock
// finishes it. One row for each shape a caller of the check has, and
// every caller is named with its shape, and each shape named is run.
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
import { barTalk } from './lib/film-bar-talk.mjs';
import { askerCheck, checked } from './lib/talk-seat.mjs';
import { acted, sameWork } from './lib/talk-outcome.mjs';

const T0 = Date.parse('2027-01-01T09:00:00.000Z');
const iso = (min) => new Date(T0 + min * 60_000).toISOString();
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';
const ok = (m) => { assert.ok(m.ok, m.why); return m.talk; };

/** Ruled and confirmed by both ("does not stand", unless `stands`); the
 * asker's check of the ruled work was called once and that run died. */
function waiting(stands = false) {
  let t = marketingTalkForced(r.marketingTalkOpen({ id: 'o1:piece',
    client: 'demo', channel: 'consult', opener: ASKER, to: MAKER,
    question: 'Too cold.' }, iso(0)));
  t = ok(r.marketingTalkRule(t, t.ruler, 'Warm it.', iso(0), stands));
  for (const side of [ASKER, MAKER]) {
    t = ok(r.marketingTalkConfirm(t, side, 'I have it.', iso(0)));
  }
  return r.marketingTalkCalled(t, ASKER, 'yes', iso(0));
}

const word = (seen) => (t) => askerCheck(t, () => {
  seen.asked += 1;
  return '{"settled":true,"words":"Warm now."}';
}, { work: 'new' }, () => {});

/** The shapes: what a caller does round the check, as its road does. */
const SHAPES = {
  // throws a refusal on a falsy answer (make-talk)
  'new work': (seen) => onNewWork(() => seen.made, async (_o, t) => {
    seen.made += 1;
    if (!await word(seen)(t)) throw new Error('did not take the work');
    return 'made';
  }, { free: true }),
  // the check is the act's second half (cards, preview, study, media)
  checked: (seen) => checked(onNewWork(() => seen.made, async () => {
    seen.made += 1;
    return 'made';
  }, { free: true }), word(seen)),
  // a counted act of its own files a refusal (rules, interaction trial)
  counted: (seen) => Object.assign(async (_o, t) => {
    seen.made += 1;
    const yes = await word(seen)(t);
    if (!yes) seen.refused += 1;
    return yes ? acted({ event: 'New work came.' }) : sameWork('');
  }, { counted: true, free: true }),
};

const rows = (file) => [file, path.join(path.dirname(file), 'held.json')]
  .flatMap((f) => {
    if (!fs.existsSync(f)) return [];
    const got = JSON.parse(fs.readFileSync(f, 'utf8'));
    return (got.approvals ?? got).filter((x) => x.kind === 'held');
  });

// the property is the asker reading made work again, on whatever channel
for (const channel of ['film-bar', 'consult', 'study-sheet']) {
  test(`${channel}: made work is read after a ruling that let it stand`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: T0 + 11 * 60_000 });
      const seen = { asked: 0 };
      assert.equal(await word(seen)({ ...waiting(true), channel }), true);
      assert.equal(seen.asked, 1);
    });
}

/** One shape's road, not due at minute 1 and due at minute 11. */
async function roundShape(shape, t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'not-due-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"o1","approvals":[]}');
  const talks = [waiting()];
  atHome(talks, { rows: file, job: 'o1' });
  fromList(talks, talks[0]);
  const seen = { made: 0, asked: 0, refused: 0 };
  const run = (min) => settle(talks, { id: talks[0].id,
    channel: 'consult', opener: ASKER, answerer: MAKER,
    material: () => 'The piece.', about: 'Too cold.',
    again: async () => LATER, read: async () => LATER,
    act: shape(seen), save: () => {} }, () => iso(min));
  t.mock.timers.enable({ apis: ['Date'], now: T0 + 60_000 });
  const turns = talks[0].turns.length;
  await run(1);
  assert.deepEqual(seen, { made: 0, asked: 0, refused: 0 });
  assert.equal(talks[0].turns.length, turns, 'nothing filed as a no');
  assert.equal(rows(file).length, 1);
  assert.equal(rows(file)[0].clock, true);
  t.mock.timers.setTime(T0 + 11 * 60_000);
  await run(11);
  assert.deepEqual(seen, { made: 1, asked: 1, refused: 0 });
  assert.ok(talks[0].acted, 'the clock finishes it');
  assert.deepEqual(rows(file), []);
}

/** The film bar after a ruling that let the work stand, the maker having
 * changed the film all the same: `go()` runs its road. */
function filmBar(talk) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'not-due-bar-'));
  fs.writeFileSync(path.join(dir, 'order.json'),
    '{"jobNumber":"o1","approvals":[]}');
  const seen = { asked: 0 };
  const record = { film: 'a'.repeat(64), aspects: {},
    recut: { ruled: 'Changed: sound' },
    talks: [talk] };
  const go = () => barTalk({ record, dir, id: 'f1', job: 'o1', shots: [],
    bar: { aspects: [] }, out: path.join(dir, 'film.mp4'),
    fault: () => '', save: async () => {}, held: (why) => new Error(why),
    d: { barSay: async () => {
      seen.asked += 1;
      return '{"settled":true,"words":"Warm now."}';
    } } });
  return { go, seen, record };
}

/** The caller outside a move: the film bar's own check. */
async function ownRoad(t) {
  const { go, seen, record } = filmBar(waiting(true));
  t.mock.timers.enable({ apis: ['Date'], now: T0 + 60_000 });
  const turns = record.talks[0].turns.length;
  assert.match((await go()).hold.message, /not due yet/i);
  assert.equal(seen.asked, 0);
  assert.equal(record.talks[0].turns.length, turns, 'nothing filed as a no');
  t.mock.timers.setTime(T0 + 11 * 60_000);
  assert.deepEqual(await go(), {});
  assert.equal(seen.asked, 1);
  assert.equal(record.held, undefined, 'the clock finishes it');
}

test('film bar: the film changed after a "stands" ruling is judged',
  async (t) => {
    // the judge's yes to the ruling was answered: nothing is waited out
    const talk = r.marketingTalkCallEnded(waiting(true), ASKER, 'answered');
    const { go, seen } = filmBar(talk);
    t.mock.timers.enable({ apis: ['Date'], now: T0 + 60_000 });
    assert.deepEqual(await go(), {});
    assert.equal(seen.asked, 1);
  });

const ROADS = { own: ownRoad, ...Object.fromEntries(Object.entries(SHAPES)
  .map(([name, shape]) => [name, (t) => roundShape(shape, t)])) };

test('the check itself says not due aloud, never a falsy answer',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: T0 + 60_000 });
    const seen = { asked: 0 };
    await assert.rejects(word(seen)(waiting()), { name: 'NotDue' });
    assert.equal(seen.asked, 0);
  });

/** Every caller, by the road that covers it. `own`: it runs outside a
 * talk's move and holds by itself. */
const CALLERS = {
  'approval-talks': 'checked', 'brief-arabic-talk': 'checked',
  'card-preview-talk': 'checked', 'cards-drop-talk': 'checked',
  'cards-talk': 'checked', 'chat-talk': 'new work',
  'concept-bar-talk': 'checked', 'concept-edit-talk': 'checked',
  'copy-review-talk': 'checked', 'film-bar-talk': 'own',
  'gen-loop-talk': 'checked', 'interaction-ruling': 'checked',
  'interaction-trial': 'checked', 'lettering-pick': 'checked',
  'made-talk': 'checked', 'make-talk': 'new work',
  'media-take': 'checked', 'own-module-step': 'checked',
  'pair-talk': 'checked', 'preview-talk': 'checked',
  'rule-talks': 'checked', 'site-legal-talk': 'checked',
  'site-ruled': 'checked', 'social-film-talk': 'new work',
  'social-ideas-first': 'new work', 'study-talk': 'checked',
  'talk-maker': 'checked', 'talk-rework': 'checked',
};

// a new caller is named here with its shape, and a shape with no road to
// run fails
for (const name of new Set(Object.values(CALLERS))) {
  test(`${name}: a check not due refuses and buys nothing`, async (t) => {
    const dir = path.join(import.meta.dirname, 'lib');
    const found = fs.readdirSync(dir).filter((f) => f.endsWith('.mjs')
      && f !== 'talk-seat.mjs'
      && /\baskerCheck\(/.test(fs.readFileSync(path.join(dir, f), 'utf8')))
      .map((f) => f.slice(0, -4)).sort();
    assert.deepEqual(found, Object.keys(CALLERS).sort());
    assert.equal(typeof ROADS[name], 'function', `${name} has no road`);
    await ROADS[name](t);
  });
}
