// LEDGER 4zd: a comment is sorted before anything changes, the client's
// own goods are never refused, a buyer's no is bounded and stops nothing,
// what was paid for is not paid again, and a broken brief is kept.
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ideaFaults } from './lib/social-idea.mjs';
import { notOwn } from './lib/social-refused.mjs';
import { socialSeams } from './lib/social-approved-seams.mjs';
import { writeBrief } from './lib/social-order-text.mjs';
import { buyerReader } from './lib/social-buyer.mjs';
import { lifting, toTalk } from './lib/had-testkit.mjs';

const l = (say) => ({ say, source: 'test' });
const P = { buyer: l('A mother in Sharjah ordering a birthday cake'),
  today: [l('A supermarket cake')], cost: [l('It tastes of nothing')],
  difference: [l('Baked the same morning'), l('Your own design')] };
const campaign = { idea: 'Baked today', buyer: P.buyer.say,
  today: P.today[0].say, difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'kitchen' },
  scene: { who: 'the mother', moment: 'at the table', trouble: 'no cake' },
  things: [{ thing: 'cake', why: 'it is the gift' }],
  question: 'When was it baked?' };
const POST = { kind: 'post', platform: 'instagram', day: '2027-01-04',
  picture: 'A cake on a kitchen table', campaign,
  caption: { en: 'Baked the same morning.' } };
const NO = { myBusiness: true, clearInThree: true, coverShows: true,
  offerClear: false, wantsMore: false, stronger: true, memorable: true,
  drama: false, standIns: [], repeats: [], silly: [], offered: 'x',
  differs: 'y' };
const YES = { ...NO, offerClear: true, wantsMore: true };

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'buy-'));
function rig({ answer = YES, sort, write, pictures,
  // the manager's own words: a ruling that says the question back is none
  ruling = 'Publish no version until it names the price.' } = {}) {
  const base = tmp(), calls = { ideas: [], buyer: 0, revise: 0, mend: 0,
    rulings: 0 };
  const seams = socialSeams({ base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
    briefOf: async () => ({ languages: ['en'],
        business: 'Nona Cakes', sector: 'cakes',
      goals: 'orders', tone: 'warm', offer: 'cakes made to order',
      positioning: P }),
    agents: { write: write ?? (async () => [structuredClone(POST)]),
      seat: async () => SEAT_YES,
      repair: async (_b, p) => (calls.mend++, { ...p, caption: { en:
        `Baked the same morning. Order ${'today'.repeat(calls.mend)}.` } }),
      revise: async (_b, p, req) => (calls.revise++, structuredClone({ ...p,
        campaign: /IDEA/.test(req) ? { ...p.campaign, idea: 'Your own cake' }
          : p.campaign, caption: { en: 'Baked this morning.' } })) },
    buyer: async () => (calls.buyer++, answer), stranger: async () => null,
    // a buyer who does not understand is no matter of taste
    talkSeat: async (...a) => {
      const lift = a.map((x) => typeof x === 'string' && lifting(x, {}))
        .find(Boolean);
      if (lift) return lift;
      const asked = JSON.stringify(a).replaceAll('\\"', '"');
      const rules = /"stands"/.test(asked);
      if (rules) calls.rulings += 1;
      return toTalk(asked, rules ? ruling : 'The best version goes on.');
    },
    ideas: async (a) => { calls.ideas.push(a);
      const n = calls.ideas.length;
      a.onChoice?.({ idea: { line: `Line ${n}`,
        difference: P.difference[(n - 1) % 2].say } });
      return `IDEA ${n}`; },
    ...(sort ? { sorter: async () => sort } : {}),
    pictures: pictures ?? (async () => ({ bytes: Buffer.from('x'),
      standIn: true })), standIns: true });
  return { base, seams, calls };
}
const AT = '2026-12-28T08:00:00Z';
const made = async (seams, n = 1) => {
  const r = await seams.makeSet('c', 'o', n, AT);
  assert.equal(r.ok, true, r.message);
  return r.pieces;
};
const kept = (base) => JSON.parse(fs.readFileSync(path.join(base, 'pieces',
  'c', 'o', 'p1.json'), 'utf8'));

test('a mend keeps the idea and records no refusal', async () => {
  const r = rig({ sort: { ideaRefused: false } });
  const [p] = await made(r.seams);
  r.calls.ideas.length = 0;
  await r.seams.revise('c', 'o', { ...p, request: 'Fix the typo.' },
    'Fix the typo.');
  assert.equal(r.calls.ideas.length, 0);
  assert.equal(kept(r.base).campaign.idea, 'Baked today');
  assert.doesNotMatch(JSON.stringify(kept(r.base).campaign), /typo/);
});

test('a clear no to the idea asks for new ones and records it', async () => {
  const r = rig({ sort: { ideaRefused: true } });
  const [p] = await made(r.seams);
  r.calls.ideas.length = 0;
  await r.seams.revise('c', 'o', { ...p, request: 'Not this idea.' },
    'Not this idea.');
  assert.equal(r.calls.ideas.length, 1);
  assert.match(JSON.stringify(kept(r.base).campaign.refused),
    /Baked today[\s\S]*Not this idea/);
});

test('the client\'s own goods are never refused', () => {
  const brief = { languages: ['en'], business: 'Nona Cakes', sector: 'cakes',
    offer: 'cakes made to order' };
  assert.deepEqual(notOwn(['cake', 'birthday cakes', 'balloons'], brief),
    ['balloon']);
});

test('a buyer who says no is heard, then it is held with one row', async () => {
  const r = rig({ answer: NO });
  const got = await r.seams.makeSet('c', 'o', 1, AT);
  assert.equal(got.ok, false, 'the refused piece does not go on');
  assert.match(got.message, /is ruled "stands", not lifted/);
  assert.match(got.message, /a finding is defect/);
  assert.deepEqual(got.held.map((x) => x.talk), [got.held[0].matter]);
  assert.equal(r.calls.buyer, 3);
  assert.equal(r.calls.ideas.length, 2, 'the idea changes after two noes');
});

test('a ruling that says the question back is counted, then held', async () => {
  const r = rig({ answer: NO, ruling: 'The best version goes on.' });
  const got = await r.seams.makeSet('c', 'o', 1, AT);
  assert.equal(got.ok, false);
  assert.match(got.message,
    /managing-director was asked to rule and gave none/);
  assert.equal(got.held.length, 1);
  const bought = r.calls.rulings;
  assert.ok(bought > 0 && bought <= 2, `asked ${bought} times`);
  await r.seams.makeSet('c', 'o', 1, AT);
  assert.equal(r.calls.rulings, bought, 'a rerun buys no more rulings');
});

test('a retry after a stop pays for nothing already filed', async () => {
  let stop = true;
  const r = rig({ pictures: async () => {
    if (stop) { stop = false; throw new Error('the line dropped'); }
    return { bytes: Buffer.from('x'), standIn: true }; } });
  assert.equal((await r.seams.makeSet('c', 'o', 1, AT)).ok, false);
  const before = [r.calls.ideas.length, r.calls.buyer];
  await made(r.seams);
  assert.deepEqual([r.calls.ideas.length, r.calls.buyer], before);
});

test('each piece of a month gets its own idea', async () => {
  const r = rig({ write: async () => [structuredClone(POST),
    { ...structuredClone(POST), day: '2027-01-05' }] });
  await made(r.seams, 2);
  const [first, second] = r.calls.ideas;
  assert.equal(r.calls.ideas.length, 2);
  assert.ok(!first.used.length);
  assert.ok(second.used.includes(P.difference[0].say));
  assert.ok(second.taken.includes('Line 1'));
});

test('the client\'s wish for another strength wins the order', () => {
  const other = { ...campaign, difference: P.difference[1].say };
  assert.match(ideaFaults(other, P, { opening: true }).join(), /side point/);
  assert.deepEqual(ideaFaults(other, P, { opening: true,
    wanted: P.difference[1].say }), []);
  assert.match(ideaFaults(campaign, P, { wanted: P.difference[1].say })
    .join(), /Your own design/);
});

test('the buyer is whoever the profile says, not an office', async () => {
  let task = '';
  await buyerReader(async (c) => { task = c.task;
    return { text: JSON.stringify(YES) }; })({ positioning: { ...P,
    seen: 'on your phone while the children eat' }, w: POST });
  assert.match(task, /mother in Sharjah[\s\S]*children eat/);
  assert.doesNotMatch(task, /software|how I run it|at work|MY business/i);
});

test('a brief that cannot be read is kept aside, never lost', () => {
  const root = tmp(), dir = path.join(root, 'o', 'docs');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'client-brief.json'), '{broken');
  writeBrief(root, 'o', { business: 'Nona Cakes' }, '2026-12-22');
  assert.equal(fs.readFileSync(path.join(dir,
    'client-brief.corrupt-1.json'), 'utf8'), '{broken');
});

test('an order with no talk list on file is never delivered', async () => {
  const r = rig();
  const pieces = await made(r.seams);
  fs.rmSync(path.join(r.base, 'pieces', 'c', 'o', 'talks.json'));
  const sent = await r.seams.deliver('c', 'o', pieces);
  assert.equal(sent.ok, false);
  assert.match(sent.message, /no talks on the record/);
});
