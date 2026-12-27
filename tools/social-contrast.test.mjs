// 4zd: the opening piece stands on the main contrast and opens on the
// buyer at work; what the client refused does not come back; a buyer who
// does not see their business sends it back to the ideas.
import { toTalk } from './lib/had-testkit.mjs';
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/own-site-fixture.mjs';
import './lib/ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ideaFaults } from './lib/social-idea.mjs';
import { refusedFaults } from './lib/social-refused.mjs';
import { backToIdeas, buyerFaults, buyerReader }
  from './lib/social-buyer.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { passOver, refusedOf }
  from './lib/social-order-seams.mjs';
import { socialSeams } from './lib/social-approved-seams.mjs';
import { SETS } from './lib/social-own-products.mjs';
import { claimFaults } from './lib/social-positioning.mjs';

const l = (say) => ({ say, source: 'test' });
const P = { buyer: l('The owner of a UAE florist'),
  today: [l('Orders, stock and drivers sit in three books')],
  cost: [l('A wedding date is missed')],
  difference: [l('One system for the whole shop'),
    l('Customers get their own app')] };
const idea = (n, over = {}) => ({ line: `Line ${n}`, scene: `Scene ${n}`,
  contrast: 'three books, one', difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' }, ...over });
const campaign = { idea: 'Typed three times', buyer: P.buyer.say,
  today: P.today[0].say, difference: P.difference[0].say,
  opens: { who: 'team', at: 'workplace' },
  scene: { who: 'the owner', moment: 'at the counter', trouble: 'copying' },
  things: [{ thing: 'order book', why: 'she copies it' }],
  question: 'What do I copy twice?' };

test('the opening piece stands on the first difference alone', () => {
  const side = { ...campaign, difference: P.difference[1].say };
  assert.deepEqual(ideaFaults(campaign, P, { opening: true }), []);
  assert.match(ideaFaults(side, P, { opening: true }).join(),
    /side point[\s\S]*One system for the whole shop/);
  assert.deepEqual(ideaFaults(side, P, { used: [campaign.difference] }),
    []);
  assert.match(ideaFaults(campaign, P, { used: [campaign.difference] })
    .join(), /an earlier piece/);
});

test('the cover is the buyer or their team at work, unless asked', () => {
  const out = { ...campaign, opens: { who: 'customer', at: 'garage' } };
  assert.match(ideaFaults(out, P, { opening: true }).join(),
    /cover must show the buyer/);
  assert.deepEqual(ideaFaults(out, P, { opening: true,
    asked: 'Open on our customer at the shop' }), []);
});

test('a refused thing never comes back, picture and words too', () => {
  const w = { picture: 'A man holds a car key', campaign: { things: [] } };
  assert.match(refusedFaults(['key'], w).join(), /key.*picture/);
  assert.deepEqual(refusedFaults(['key'], { picture: 'A keyboard' }), []);
  assert.match(refusedFaults(['key'], { caption: { en: 'Your keys.' } })
    .join(), /words/);
});

const FULL = { myBusiness: true, clearInThree: true, coverShows: true,
  offerClear: true, wantsMore: true, stronger: true, memorable: true,
  drama: false, standIns: [], repeats: [], silly: [], offered: 'x',
  differs: 'y' };

test('the buyer is asked first whether it is their business', async () => {
  let task = '';
  const a = await buyerReader(async (c) => { task = c.task; return {
    text: JSON.stringify({ ...FULL, myBusiness: false, clearInThree: false,
      repeats: ['x'] }) }; })({
    positioning: P, refused: ['The old call'], w: { picture: 'A counter' } });
  assert.match(task, /about ME[\s\S]*three seconds[\s\S]*The old call/);
  assert.equal(backToIdeas(a), true);
  assert.equal(backToIdeas({ myBusiness: true, clearInThree: true }), false);
  assert.match(buyerFaults(a).join(),
    /see themselves[\s\S]*three seconds[\s\S]*refused/);
});

test('four ideas on the main contrast; side points are sent back',
  async () => {
    const asked = [];
    const side = idea(9, { difference: P.difference[1].say });
    const choose = ideaChooser(async (c) => { asked.push(c.task);
      const n = asked.length;
      return { text: JSON.stringify(n === 1 ? { ideas: [idea(1), side] }
        : n === 2 ? { ideas: [2, 3, 4].map((x) => idea(x)) }
          : { pick: 4, words: 'I take the fourth.' }) }; });
    let kept;
    const got = await choose({ brief: { positioning: P }, opening: true,
      door: (_s, _r, fn) => fn(), onChoice: (x) => { kept = x; } });
    assert.match(asked[1], /side point/);
    assert.match(got, /Line 4/);
    assert.equal(kept.ideas.length, 4);
    assert.doesNotMatch(asked[2], /Line 9/);
  });

test('a buyer who does not see their business sends it to the ideas',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'con-'));
    const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
      picture: 'A counter', campaign, caption: { en: 'Type it once.' } };
    const calls = [];
    let reads = 0;
    const seams = socialSeams({ base, platform: 'instagram',
      jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
      briefOf: async () => ({ languages: ['en'],
          business: 'K', sector: 'florist',
        goals: 'orders', tone: 'warm', positioning: P }),
      agents: { write: async () => [post], seat: async () => SEAT_YES,
        repair: async (_b, p) => { calls.push('repair'); return p; },
        revise: async (_b, p, why) => { calls.push(why);
          return { ...p, caption: { en: 'Typed once, done.' } }; } },
      stranger: async () => null,
      buyer: async () => (reads++ ? null : { myBusiness: false }),
      // with no reading of the new version the director says it takes it
      talkSeat: async () => '{"settled":true,"words":"I take it."}',
      ideas: async (a) => (a.passed ? 'CHOSEN ANEW' : 'CHOSEN'),
      pictures: async () => ({ bytes: Buffer.from('x'), standIn: true }),
      standIns: true, talkSeat: async (task) => toTalk(task, 'Taken.') });
    const r = await seams.makeSet('c', 'o-1', 1, '2026-12-28T08:00:00Z');
    assert.equal(r.ok, true, r.message);
    assert.equal(calls.length, 1);
    assert.match(calls[0], /CHOSEN ANEW/);
  });

test('our product files the separate systems as the main contrast', () => {
  const p = SETS['Insurance Brokers'].positioning;
  assert.match(p.today[0].say, /quotation system[\s\S]*not linked/);
  assert.match(p.difference[0].say, /One complete system/);
  assert.match(p.difference[1].say, /their own separate app/);
});

test('a phone-call idea once refused does not come back', () => {
  const passed = ['The call every broker dreads (the client: "silly")'];
  const w = { picture: 'A desk', campaign: { scene: {
    moment: 'a client calling about cover' } } };
  assert.match(refusedFaults([], w, passed).join(), /incoming call/);
  assert.deepEqual(refusedFaults([], w, ['Three books, one bride']), []);
  assert.deepEqual(refusedFaults([], { picture: 'A desk phone',
    campaign: {} }, passed), []);
});

test('an idea that is a tour of screens is turned away', async () => {
  const tour = idea(1, { scene: 'slide 2 a real screen, 3 a screen, 4 a '
    + 'screen of invoices' });
  const asked = [];
  await ideaChooser(async (c) => { asked.push(c.task);
    return { text: JSON.stringify({ ideas: [tour], pick: 1,
      words: 'I take it.' }) }; })({
    brief: { positioning: P }, door: (_s, _r, fn) => fn() });
  assert.match(asked[1], /Turned away[\s\S]*tour of screens/);
});

test('a repair is told to keep the chosen idea', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'con-'));
  const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
    picture: 'A counter', campaign, caption: { en: 'Type it once.' } };
  let why = [], reads = 0;
  const seams = socialSeams({ base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'florist',
      goals: 'orders', tone: 'warm', positioning: P }),
    agents: { write: async () => [post], seat: async () => SEAT_YES,
      repair: async (_b, p, r) => { why = r; return p; } },
    stranger: async () => null,
    buyer: async () => (reads++ ? null : { memorable: false }),
    ideas: async () => 'CHOSEN IDEA',
    pictures: async () => ({ bytes: Buffer.from('x'), standIn: true }),
    standIns: true, talkSeat: async (task) => toTalk(task, 'Taken.') });
  await seams.makeSet('c', 'o-3', 1, '2026-12-28T08:00:00Z');
  assert.match(why.join(), /Keep this idea[\s\S]*CHOSEN IDEA/);
});

test('a change keeps its words, and taken up again asks no model',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'con-'));
    const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
      picture: 'A counter', campaign, caption: { en: 'Type it once.' } };
    let calls = 0;
    const seams = socialSeams({ base, platform: 'instagram',
      jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
      briefOf: async () => ({ languages: ['en'],
          business: 'K', sector: 'florist',
        goals: 'orders', tone: 'warm', positioning: P }),
      agents: { write: async () => [post], seat: async () => SEAT_YES,
        repair: async (_b, p) => { calls++; return p; },
        revise: async (_b, p) => { calls++; return p; } },
      ideas: async () => { calls++; return 'CHOSEN'; },
      pictures: async () => ({ bytes: Buffer.from('x'), standIn: true }),
      standIns: true, talkSeat: async (task) => toTalk(task, 'Taken.') });
    const made = await seams.makeSet('c', 'o-4', 1, '2026-12-28T08:00:00Z');
    const [p] = made.pieces;
    calls = 0;
    await seams.revise('c', 'o-4', p, 'Say it shorter');
    const kept = JSON.parse(fs.readFileSync(path.join(base, 'pieces', 'c',
      'o-4', 'p1.json'), 'utf8'));
    assert.equal(kept.answers, '0 Say it shorter');
    assert.ok(calls > 0);
    calls = 0;
    await seams.revise('c', 'o-4', p, 'Say it shorter');
    assert.equal(calls, 0);
  });

test('a draft nobody saw is never recorded as the client\'s refusal', () => {
  const old = { campaign: { idea: 'A note under the mug', refused: ['A'] } };
  const w = { campaign: { idea: 'Three books' } };
  passOver(w, old, 'Shorter', false);
  assert.deepEqual(w.campaign.refused, ['A']);
  assert.deepEqual(w.campaign.passedOver, ['A note under the mug']);
});

test('the words kept after the last repair are read by the buyer too',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'con-'));
    const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
      picture: 'A counter', campaign, caption: { en: 'Type it once.' } };
    let reads = 0;
    const seams = socialSeams({ base, platform: 'instagram',
      jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
      briefOf: async () => ({ languages: ['en'],
          business: 'K', sector: 'florist',
        goals: 'orders', tone: 'warm', positioning: P }),
      agents: { write: async () => [post], seat: async () => SEAT_YES,
        repair: async (_b, p) => ({ ...p, caption: {
          en: `${p.caption.en} More.` } }), revise: async (_b, p) => p },
      stranger: async () => null,
      buyer: async () => (reads++, { memorable: false }),
      pictures: async () => ({ bytes: Buffer.from('x'), standIn: true }),
      standIns: true, talkSeat: async (task) => toTalk(task, 'Taken.') });
    await seams.makeSet('c', 'o-5', 1, '2026-12-28T08:00:00Z');
    assert.ok(reads >= 3);
  });

test('the buyer is shown what the product is documented to do', async () => {
  let task = '';
  await buyerReader(async (c) => { task = c.task; return { text: '{}' }; })({
    positioning: P, w: { picture: 'A counter' },
    facts: [{ say: 'Statements are matched to payslips', source: 'd' }] });
  assert.match(task, /matched to payslips/);
});

test('our own drafts are no refusal of the client', () => {
  const said = 'too silly';
  const refused = [`The call (the client: "${said}")`,
    `A draft nobody saw (the client: "${said}")`,
    'Another one (the client: "no keys")'];
  assert.deepEqual(refusedOf([{ refused }, { refused: [refused[1]] }]),
    [refused[0], refused[2]]);
});

test('the idea chooser is not told an unseen draft is over', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'con-'));
  const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
    picture: 'A counter', campaign, caption: { en: 'Type it once.' } };
  const passed = [];
  const seams = socialSeams({ base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'florist',
      goals: 'orders', tone: 'warm', positioning: P }),
    agents: { write: async () => [post], seat: async () => SEAT_YES,
      repair: async (_b, p) => p, revise: async (_b, p) => p },
    ideas: async (a) => (passed.push(a.passed), ''), stranger: async () => null,
    pictures: async () => ({ bytes: Buffer.from('x'), standIn: true }),
    standIns: true, talkSeat: async (task) => toTalk(task, 'Taken.') });
  const made = await seams.makeSet('c', 'o-8', 1, '2026-12-28T08:00:00Z');
  const p = { ...made.pieces[0], request: 'Shorter' };
  await seams.draft('c', 'o-8', p);
  passed.length = 0;
  await seams.draft('c', 'o-8', p);
  assert.doesNotMatch(String(passed[0]), /Typed three times/);
});

test('their own app: never a portal, never an app store', () => {
  const p = SETS['Insurance Brokers'].positioning;
  const w = (en) => ({ caption: { en } });
  assert.match(claimFaults(w('Clients use a portal.'), p).join(),
    /their own app/);
  assert.deepEqual(claimFaults(w('Clients get their own app.'), p), []);
});
