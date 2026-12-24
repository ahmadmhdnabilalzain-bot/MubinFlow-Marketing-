// 4zd, the lead's review: an object that only stands for something is
// refused, a list of features stands once, the cover shows its line, and
// an accepted idea takes a review without new ideas or a new cover line.
import './lib/ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { listFaults, standInFaults } from './lib/social-piece-faults.mjs';
import { buyerFaults, buyerReader } from './lib/social-buyer.mjs';
import { socialSeams } from './lib/social-approved-seams.mjs';

test('a stand-in object is refused in the picture brief', () => {
  const brief = { languages: ['en'],
      business: 'K', sector: 'software for brokers' };
  const w = { picture: 'Three people and three identical folders',
    design: { slides: [{ picture: 'A puzzle piece on the desk' }] } };
  const got = standInFaults(w, brief).join();
  assert.match(got, /folders/);
  assert.match(got, /puzzle/);
  assert.match(standInFaults({ picture: 'A rope that stands for the link' },
    brief).join(), /stands for/);
  assert.deepEqual(standInFaults({ picture: 'A desk with a monitor' },
    brief), []);
  assert.deepEqual(standInFaults({ picture: 'Folders on a shelf' },
    { business: 'We print folders' }), []);
});

test('a list of the same features stands once in a piece', () => {
  const list = 'Orders, stock, drivers and accounts';
  const w = { design: { copy: { en: { headline: 'One', body: `${list}.` } },
    slides: [{ en: { headline: 'Two', body: 'Nothing typed twice.' } }] },
  caption: { en: 'One system: orders, stock and drivers together.' } };
  assert.match(listFaults(w).join(), /once/);
  w.caption.en = 'Typed once.';
  assert.deepEqual(listFaults(w), []);
});

test('the buyer is asked whether the cover shows its line', async () => {
  let task = '';
  const a = await buyerReader(async (c) => { task = c.task;
    return { text: JSON.stringify({ myBusiness: true, clearInThree: true,
      coverShows: false, offerClear: true, wantsMore: true, stronger: true,
      memorable: true, drama: false, standIns: ['a folder'], repeats: [],
      silly: [], offered: 'x', differs: 'y' }) }; })({
    positioning: { buyer: { say: 'A florist' }, today: [{ say: 't' }],
      cost: [{ say: 'c' }], difference: [{ say: 'd' }] },
    w: { picture: 'A counter' } });
  assert.match(task, /first picture[\s\S]*show what the cover line says/);
  assert.match(buyerFaults(a).join(), /does not show[\s\S]*folder/);
});

test('a review keeps the idea and cover line, and is what is drawn',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-'));
    const campaign = { idea: 'Typed three times' };
    const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
      picture: 'A counter', campaign, caption: { en: 'Type it once.' } };
    const seen = [];
    let ideas = 0, calls = 0;
    const seams = socialSeams({ base, platform: 'instagram',
      jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
      briefOf: async () => ({ languages: ['en'],
          business: 'K', sector: 'florist',
        goals: 'orders', tone: 'warm' }),
      agents: { write: async () => [post], seat: async () => ({ ok: true }),
        repair: async (_b, p) => p,
        revise: async (_b, p, why) => { calls++; seen.push(why); return p; } },
      ideas: async () => (ideas++, 'NEW'), stranger: async () => null,
      pictures: async () => ({ bytes: Buffer.from('x'), standIn: true }),
      standIns: true });
    const made = await seams.makeSet('c', 'o-6', 1, '2026-12-28T08:00:00Z');
    const p = { ...made.pieces[0], request: 'Shorter' };
    ideas = 0;
    await seams.draft('c', 'o-6', p, 'No folders');
    assert.equal(ideas, 0);
    assert.match(seen[0], /accepted[\s\S]*No folders/);
    calls = 0;
    await seams.revise('c', 'o-6', p, 'Shorter');
    assert.equal(calls, 0);
  });

test('a repair under review carries the review, not the old scene',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-'));
    const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
      picture: 'A counter', caption: { en: 'Type it once.' },
      campaign: { idea: 'Three people with paper' },
      design: { copy: { en: { headline: 'Typed once.' } } } };
    let why = [];
    const seams = socialSeams({ base, platform: 'instagram',
      jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
      briefOf: async () => ({ languages: ['en'],
          business: 'K', sector: 'florist',
        goals: 'orders', tone: 'warm' }),
      agents: { write: async () => [post], seat: async () => ({ ok: true }),
        repair: async (_b, p, r) => { why = r; return p; },
        revise: async () => ({ ...post, picture: 'Three printouts' }) },
      stranger: async () => null,
      pictures: async () => ({ bytes: Buffer.from('x'), standIn: true }),
      standIns: true });
    const made = await seams.makeSet('c', 'o-7', 1, '2026-12-28T08:00:00Z');
    const at = path.join(base, 'pieces', 'c', 'o-7', 'p1.json');
    fs.writeFileSync(at, JSON.stringify({ ...JSON.parse(fs.readFileSync(at,
      'utf8')), design: post.design }));
    const got = await seams.draft('c', 'o-7', made.pieces[0],
      'Show one screen');
    assert.equal(got.design.copy.en.headline, 'Typed once.');
    assert.match(why.join(), /Show one screen/);
    assert.match(why.join(), /stand-in/);
    assert.match(why.join(), /Typed once\./);
    assert.doesNotMatch(why.join(), /Three people with paper/);
  });

test('paper standing for a record is a stand-in too', () => {
  assert.match(standInFaults({ picture: 'Each holds a copy of the client '
    + 'file' }, {}).join(), /client file/);
  assert.match(standInFaults({ picture: 'Three printouts in a row' }, {})
    .join(), /printouts/);
});

test('shared words are no repeated list', () => {
  const f = (body) => ({ en: { body } });
  assert.deepEqual(listFaults({ design: { copy: f('A client, a policy and '
    + 'a premium'), slides: [f('Your client keeps the policy and pays the '
    + 'premium')] } }), []);
});

test('a mend of named slides leaves every other word as it was',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-'));
    const s = (h) => ({ en: { headline: h } });
    const design = (a, b, c) => ({ copy: s(a), slides: [s(b), s(c)] });
    const post = { kind: 'post', platform: 'instagram', day: '2027-01-04',
      picture: 'A counter', caption: { en: 'Old caption.' },
      campaign: { idea: 'x' } };
    const seams = socialSeams({ base, platform: 'instagram',
      jobsRoot: path.join(base, 'jobs'), job: (o) => `INT-social-${o}`,
      briefOf: async () => ({ languages: ['en'],
          business: 'K', sector: 'florist',
        goals: 'orders', tone: 'warm' }),
      agents: { write: async () => [post], seat: async () => ({ ok: true }),
        repair: async (_b, p) => p,
        revise: async () => ({ ...post, caption: { en: 'New caption.' },
          design: design('New ay', 'New bee', 'New cee') }) },
      stranger: async () => null,
      pictures: async () => ({ bytes: Buffer.from('x'), standIn: true }),
      standIns: true });
    const made = await seams.makeSet('c', 'o-9', 1, '2026-12-28T08:00:00Z');
    const at = path.join(base, 'pieces', 'c', 'o-9', 'p1.json');
    fs.writeFileSync(at, JSON.stringify({ ...JSON.parse(fs.readFileSync(at,
      'utf8')), design: design('One', 'Two', 'Three') }));
    const w = await seams.draft('c', 'o-9', made.pieces[0], 'Mend it',
      false, '', [3]);
    assert.deepEqual([w.design.copy, ...w.design.slides].map(
      (f) => f.en.headline), ['One', 'Two', 'New cee']);
    assert.equal(w.caption.en, 'Old caption.');
  });
