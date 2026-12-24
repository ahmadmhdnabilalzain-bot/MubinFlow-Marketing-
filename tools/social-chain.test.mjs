// No piece without its chain (LEDGER 5cm): each planted missing link is
// refused before a picture or film is paid for; a good chain passes. The
// judge is a stand-in here: these prove the block, not its reading.
import { directDoor } from './lib/social-genfilm-mend.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { researchFor } from './lib/social-research.mjs';
import { chainSeats } from './lib/social-chain-seats.mjs';
import { chainFaults, chainText, madeOf, readChain, shaOf }
  from './lib/piece-chain.mjs';
const { chainDoors } = await import('./lib/social-chain-steps.mjs');

const strategy = { positioning: { buyer: { who: 'a family furnishing',
  decides: 'both', wants: 'a room that fits', source: 'client' },
today: [{ say: 'measures twice and still returns', source: 'client' }],
cost: [], difference: [{ say: 'we measure at home', source: 'client' }],
proof: [], notYet: [] },
objective: 'they book a home measure',
pillars: [{ pillar: 'Fit', purpose: 'returns cost them a weekend',
  proofSources: ['not known'], formats: ['post'], topics: ['measure'],
  constraints: ['none'] }],
notMaking: [{ item: 'a table and a worker', reason: 'any firm' }] };
const plan = { pillar: 'Fit', buyer: 'a family', change: 'books a measure',
  form: 'post', whyForm: 'one sight' };
const scenario = { who: 'a mother', where: 'the hallway',
  happens: 'the sofa will not turn', turn: 'the measure at home',
  feel: 'relief', next: 'books a visit' };
const piece = { kind: 'post', caption: { en: 'Measured at home.' },
  picture: 'a sofa stuck in a narrow hallway' };
const good = () => {
  const { script, shown } = madeOf(piece);
  return { v: 1, piece: 'p1', strategy, plan, scenario, script, shown,
    judge: { follows: true, anyFirm: false,
      sha: shaOf(script, shown) } };
};

test('a good chain stands', () => {
  assert.deepEqual(chainFaults(good()), []);
  assert.match(chainText(good()), /claim: we measure at home/);
  assert.match(chainText(good()), /proof: not known/);
});

const planted = [
  ['no chain at all', () => null, /no filed chain/],
  ['no strategy', () => ({ ...good(), strategy: undefined }),
    /no strategy is filed/],
  ['a plan row with no pillar', () => ({ ...good(),
    plan: { ...plan, pillar: '' } }), /lacks "pillar"/],
  ['a pillar nobody filed', () => ({ ...good(),
    plan: { ...plan, pillar: 'Price' } }), /not a pillar/],
  ['no scenario', () => ({ ...good(), scenario: undefined }),
    /no scenario/],
  ['a scenario that does not follow', () => ({ ...good(), judge: {
    ...good().judge, follows: false, why: 'a picnic, not a measure' } }),
  /does not follow: a picnic/],
  ['a table and a worker, any furniture firm', () => ({ ...good(), judge: {
    ...good().judge, anyFirm: true, why: 'any furniture firm' } }),
  /any business of the trade/],
  ['other words than were judged', () => ({ ...good(),
    script: { caption: { en: 'Sale now.' } }, judge: good().judge }),
  /judged on other words/],
];
for (const [name, chain, want] of planted) {
  test(`planted: ${name} is refused`, () => {
    assert.match(chainFaults(chain()).join('; '), want);
  });
}

// the order's doors over a stand-in seat set
function doors(verdicts, revisions = [], asked = []) {
  const at = fs.mkdtempSync(path.join(os.tmpdir(), 'chain-'));
  fs.mkdirSync(path.join(at, 'chain'));
  fs.writeFileSync(path.join(at, 'chain', 'plan.json'),
    JSON.stringify({ key: 'k', value: [plan] }));
  const k = chainDoors({
    chain: { judge: async () => verdicts.shift(),
      scenario: async (x) => (asked.push(['scenario', x.reasons.length]),
        scenario),
      plan: async (x) => (asked.push(['row', x.reasons.length]),
        [{ ...plan, buyer: 'another buyer' }]) },
    dir: () => at, jobsRoot: at, jobOf: () => 'INT-social-t',
    door: async (_s, _r, _c, _o, fn) => fn(),
    briefOf: async () => ({}), catFor: async () => '',
    agents: { revise: async (_b, w, note) => {
      revisions.push(note);
      return { ...w, picture: `${w.picture}, narrow` };
    } } });
  return { k, at };
}
const links = { strategy, plan, scenario };
const no = { follows: true, anyFirm: true, why: 'a table and a worker' };
const yes = { follows: true, anyFirm: false, why: '' };

test('a piece is refused at the picture door with no filed chain',
  async () => {
    const { k } = doors([]);
    await assert.rejects(k.assertChain('c', 'o', 'p1', piece),
      /no filed chain/);
  });

test('a sent-back piece is rewritten with the reason, then passes',
  async () => {
    const notes = [];
    const { k, at } = doors([no, yes], notes);
    const w = await k.chained('c', 'o', 'p1', links, piece, async (x) => x);
    assert.match(notes[0], /any business of the trade/);
    assert.equal(readChain(at, 'p1').judge.anyFirm, false);
    await k.assertChain('c', 'o', 'p1', w);
  });

test('a new scenario, then a new plan row, then it ends', async () => {
  const asked = [];
  const { k, at } = doors(Array.from({ length: 8 }, () => no), [], asked);
  await assert.rejects(k.chained('c', 'o', 'p1', links, piece,
    async (x) => x), /refused before any picture/);
  assert.deepEqual(asked, [['scenario', 3], ['row', 5], ['scenario', 5],
    ['row', 7], ['scenario', 7]]);
  const saved = JSON.parse(fs.readFileSync(path.join(at, 'chain',
    'plan.json')));
  assert.equal(saved.value[0].buyer, 'another buyer');
});

test('the restarted piece passes and is filed with its new links',
  async () => {
    const asked = [];
    const { k, at } = doors([no, no, no, yes], [], asked);
    await k.chained('c', 'o', 'p1', links, piece, async (x) => x);
    assert.deepEqual(asked, [['scenario', 3]]);
    assert.equal(readChain(at, 'p1').judge.anyFirm, false);
  });

test('changed words are judged again at the picture door', async () => {
  const { k } = doors([yes, no]);
  await k.chained('c', 'o', 'p1', links, piece, async (x) => x);
  await assert.rejects(k.assertChain('c', 'o', 'p1',
    { ...piece, picture: 'a table and a worker' }),
  /refused before any picture or film/);
});

test('the film director reads the whole chain, not the words', async () => {
  const seen = [];
  const ask = async ({ task }) => (seen.push(task),
    { text: '{"why":"ok"}' });
  await directDoor({ ask, model: 'm', chain: 'STRATEGY: x' })({ shot: 1,
    scene: 's', model: 'a', faults: ['f'], models: ['a', 'b'] });
  assert.ok(seen[0].startsWith('STRATEGY: x\n\nYou direct'));
});

test('the strategist is handed rivals, sector page and calendar', () => {
  const r = researchFor({ sector: 'food-drink' });
  assert.ok(r.studies.rivals.study.howWeDoBetter);
  assert.ok(r.studies.sector.length > 1000);
  assert.ok(r.calendar.includes('Ramadan'));
  assert.ok(r.missing.some((m) => m.includes('own site and posts')));
});

test('a sector with no study is named as missing, never filled', () => {
  const r = researchFor({ sector: 'logistics' });
  assert.equal(r.studies.rivals, undefined);
  assert.ok(r.missing.some((m) => m.includes('local rivals')));
});

test('every study sector maps to pages that exist', () => {
  const all = JSON.parse(fs.readFileSync('org/floor-guidelines.json',
    'utf8')).sectors.map((s) => s.sector);
  for (const sector of all) {
    assert.ok(researchFor({ sector }).studies.sector, sector);
  }
});

test('a rivals study read but not answered sends the strategy back',
  async () => {
    const said = { objective: 'o', pillars: [{ pillar: 'p', purpose: 'u',
      proofSources: ['b'], formats: ['post'], topics: ['t'],
      constraints: ['c'] }], notMaking: [{ item: 'i', reason: 'r' }],
    plain: { en: 'x' } };
    const ask = async () => ({ text: JSON.stringify(said) });
    await assert.rejects(chainSeats(ask).strategy({ brief: {},
      languages: ['en'], studies: { rivals: {} } }), /rivals all show/);
  });

test('the judge reads every slide of a carousel', () => {
  const w = { kind: 'carousel', caption: { en: 'c' }, design: {
    copy: { en: { headline: 'cover' } },
    slides: [{ en: { headline: 'second slide' }, picture: 'a sofa seam' }] } };
  const { script, shown } = madeOf(w);
  assert.equal(script.slides[0].en.headline, 'second slide');
  assert.equal(shown.slides[0].picture, 'a sofa seam');
});
