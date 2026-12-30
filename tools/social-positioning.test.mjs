// 4zd: a piece starts from the buyer. An order with no positioning asks
// for it before a word is written; a campaign that lands no filed
// difference, a drama or a boast goes back; a buyer reads the whole
// piece before a picture is paid for.
import { standInBriefSeats }
  from './lib/social-video-brief-standin.mjs';
import { toTalk } from './lib/had-testkit.mjs';
import { SEAT_YES } from './lib/seat-yes.mjs';
import { rankHits } from './lib/social-claims.mjs';
import './lib/own-site-fixture.mjs';
import './lib/ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ideaFaults } from './lib/social-idea.mjs';
import { claimFaults, missingPositioning }
  from './lib/social-positioning.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { buyerFaults, buyerReader } from './lib/social-buyer.mjs';
import { guidesFor } from './lib/social-guides.mjs';
import { writeBrief } from './lib/social-order-text.mjs';
import { openOwnOrder, OWN } from './lib/social-own-order.mjs';
import { socialSeams } from './lib/social-approved-seams.mjs';
import { memoryRecords } from '../packages/worker-service/src/records.ts';

const l = (say) => ({ say, source: 'test' });
const P = { buyer: l('The owner of a UAE florist'),
  today: [l('Orders sit in a phone and a paper book')],
  cost: [l('A wedding date is missed')],
  difference: [l('One book for orders, stock and the driver')] };
const campaign = { idea: 'Two books, one bride', buyer: P.buyer.say,
  today: P.today[0].say, difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' },
  scene: { who: 'the owner', moment: 'Monday at the counter',
    trouble: 'the same order copied twice' },
  things: [{ thing: 'order book', why: 'she copies it' }],
  question: 'What do I copy twice?' };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pos-'));

test('a campaign that lands no filed difference goes back', () => {
  assert.deepEqual(ideaFaults(campaign, P), []);
  assert.match(ideaFaults({ ...campaign, difference: 'We care more' }, P)
    .join(), /not one of the filed differences/);
  const bare = ideaFaults({ ...campaign, buyer: '', today: ' ' }, P);
  assert.match(bare.join(), /campaign\.buyer[\s\S]*campaign\.today/);
});

test('drama is judged by the buyer, never by a word', () => {
  const crash = { ...campaign, scene: { ...campaign.scene,
    moment: 'a car in after an accident' } };
  assert.deepEqual(ideaFaults(crash, P), []);
  assert.match(buyerFaults({ drama: true }).join(), /fear or alarm/);
});

test('a boast or an app store claim goes back', () => {
  const w = { caption: { en: 'The only system you need. Get it on the '
    + 'App Store.' } };
  const got = claimFaults(w, { ...P, notYet: [l('Never say the customer '
    + 'app is on an app store')] });
  // the app store is a thing on the record; "the only" is noted (5br)
  assert.equal(got.length, 1);
  assert.match(rankHits(w.caption.en).join(), /the only/i);
  assert.deepEqual(claimFaults({ caption: { en: 'One book.' } }, P), []);
});

const FULL = { myBusiness: true, clearInThree: true, coverShows: true,
  offerClear: true, wantsMore: true, stronger: true, memorable: true,
  drama: false, standIns: [], repeats: [], silly: [], offered: 'one book',
  differs: 'one book' };
const reads = (...answers) => {
  const tasks = [];
  return { tasks, read: buyerReader(async (c) => { tasks.push(c.task);
    return { text: answers[Math.min(tasks.length, answers.length) - 1] };
  }) };
};
const POST = { picture: 'A counter', caption: { en: 'Copy it once' },
  campaign, design: { copy: { en: { headline: 'Twice?' } },
    slides: [{ en: { headline: 'Once' } }] } };

test('the buyer is told who they are and today, not the answer', async () => {
  const b = reads(JSON.stringify({ ...FULL, offerClear: false, differs: '',
    silly: ['a bride in tears'], wantsMore: false }));
  const a = await b.read({ positioning: P, w: POST });
  assert.match(b.tasks[0],
    /florist[\s\S]*paper book[\s\S]*Twice\?[\s\S]*Copy it/);
  assert.doesNotMatch(b.tasks[0], /One book for orders|Two books/);
  assert.match(buyerFaults(a).join('\n'),
    /not understood[\s\S]*differs[\s\S]*bride in tears[\s\S]*would not/i);
  assert.deepEqual(buyerFaults(FULL), []);
  assert.match(b.tasks[0], /than what you do now[\s\S]*remember/);
  assert.match(buyerFaults({ stronger: false, memorable: false }).join(),
    /better[\s\S]*remember/);
});

test('an answer out of shape is asked again, then is no pass', async () => {
  for (const bad of ['{}', 'I cannot say', JSON.stringify({ ...FULL,
    myBusiness: 'false' })]) {
    const b = reads(bad);
    const a = await b.read({ positioning: P, w: POST });
    assert.equal(b.tasks.length, 2);
    // no pass, and no fault either: the writer is not paid for silence
    assert.throws(() => buyerFaults(a), /no readable answer/);
  }
  const again = reads('{}', JSON.stringify(FULL));
  assert.deepEqual(buyerFaults(await again.read({ positioning: P,
    w: POST })), []);
});

test('a reel\'s script is read too', async () => {
  const b = reads(JSON.stringify(FULL));
  await b.read({ positioning: P, w: { kind: 'reel', picture: 'A counter',
    caption: { en: 'Copy it once' }, adScript: { hook: 'Twice again?' } } });
  assert.match(b.tasks[0], /Twice again\?/);
});

test('what the buyer found wrong reaches the writer before a picture',
  async () => {
    const base = tmp(), why = [], order = [];
    const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
      picture: 'A counter in morning light', campaign,
      caption: { en: 'Copy an order once.' } };
    let reads = 0;
    const seams = socialSeams({ base, platform: 'instagram',
      jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
      briefOf: async () => ({ languages: ['en'],
          business: 'K', sector: 'florist',
        goals: 'orders', tone: 'warm', positioning: P }),
      agents: { ...standInBriefSeats,
        write: async () => [post], seat: async () => SEAT_YES,
        repair: async (_b, p, r) => { why.push(...r); order.push('repair');
          return { ...p, caption: { en: 'Copy no order twice.' } }; } },
      stranger: async () => null,
      buyer: async () => (reads++ ? { wantsMore: true }
        : { silly: ['a bride in tears'] }),
      pictures: async () => { order.push('picture');
        return { bytes: Buffer.from('x'), standIn: true }; },
      standIns: true, talkSeat: async (task) => toTalk(task, 'Taken.') });
    const r = await seams.makeSet('c', 'o-1', 1, '2026-12-28T08:00:00Z');
    assert.equal(r.ok, true, r.message);
    assert.match(why.join(), /bride in tears/);
    assert.deepEqual(order, ['repair', 'picture']);
  });

test('the writer is told to start from the buyer', () => {
  const g = guidesFor(['a carousel (kind carousel)'],
    { languages: ['en'] });
  assert.match(g, /Start from the buyer/);
  assert.match(g, /positioning\.difference/);
  assert.match(g, /no emergencies, accidents/);
});

test('our order takes up a brief that changed, nothing by hand',
  async () => {
    const records = memoryRecords(), key = `${OWN.client}/${OWN.order}`;
    await openOwnOrder(records, ['en']);
    const f = await records.get('social-facts', key);
    const { positioning: _p, ...old } = f.brief;
    await records.put('social-facts', key, { ...f, brief: old });
    await openOwnOrder(records, ['en']);
    const { brief } = await records.get('social-facts', key);
    assert.deepEqual(missingPositioning(brief.positioning), []);
    assert.ok(brief.claimRules.some((x) => /app store/.test(x)));
    assert.doesNotMatch(JSON.stringify(brief.positioning), /\d+ broker/);
  });

test('a changed brief is the next version, the last one kept', () => {
  const root = tmp(), file = path.join(root, 'o', 'docs',
    'client-brief.json');
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  writeBrief(root, 'o', { business: 'B' }, '2026-12-01');
  writeBrief(root, 'o', { business: 'B' }, '2026-12-02');
  assert.equal(read().envelope.version, 1);
  writeBrief(root, 'o', { business: 'B', positioning: P }, '2026-12-03');
  assert.equal(read().envelope.version, 2);
  assert.ok(read().body.positioning);
  assert.ok(fs.existsSync(file.replace('.json', '.v1.json')));
});

const three = { ideas: [1, 2, 3, 4].map((n) => ({ line: `Line ${n}`,
  scene: `Scene ${n}`, contrast: 'two books, one',
  difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' } })) };
const door = (_s, _r, fn) => fn();

test('the buyer chooses among the ideas before one is written',
  async () => {
    const asked = [];
    const choose = ideaChooser(async (c) => { asked.push(c.task);
      return { text: JSON.stringify(asked.length === 1 ? three
        : { pick: 2, why: 'true', mend: 'shorter',
          words: 'I take the second.' }) }; });
    const got = await choose({ brief: { positioning: P }, door,
      request: 'too silly', passed: 'The old call' });
    assert.match(got, /among 4[\s\S]*Line 2/);
    assert.match(got, /shorter/);
    assert.match(asked[0], /too silly[\s\S]*The old call/);
    assert.doesNotMatch(asked[1], /One book for orders/);
  });

test('a buyer who takes none gets new ideas with the reason', async () => {
  for (const none of [0, 'none']) {
    const asked = [];
    const choose = ideaChooser(async (c) => { asked.push(c.task);
      return { text: JSON.stringify(c.task.includes('<ideas>')
        ? { pick: asked.length > 2 ? 3 : none, why: 'all stale',
            words: 'My choice, as said.' }
        : three) }; });
    const got = await choose({ brief: { positioning: P }, door });
    assert.match(got, /Line 3/);
    assert.match(asked[2], /took none[\s\S]*all stale/);
  }
});

test('too few ideas stop nothing', async () => {
  const one = ideaChooser(async (c) => ({ text: JSON.stringify(
    c.task.includes('<ideas>') ? { pick: 1, words: 'I take the first.' }
      : { ideas: [three.ideas[0]] }) }));
  assert.match(await one({ brief: { positioning: P }, door }), /Line 1/);
  const no = ideaChooser(async () => ({ text: 'no' }));
  assert.equal(await no({ brief: { positioning: P }, door }), '');
});
