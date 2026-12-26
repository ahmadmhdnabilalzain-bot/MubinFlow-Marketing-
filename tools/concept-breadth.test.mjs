// The breadth gates of the five concepts (LEDGER 4ku, 4lj, 4ll), each
// with a planted fault; the taste review (LEDGER 4kc) on the concept step;
// the blind bench (LEDGER 4lk); the page picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conceptLoopProblems, pagePictureProblems, CHAIN, CITED }
  from './lib/step-loop.mjs';
import { breadthProblems, overlap } from './lib/concept-breadth.mjs';
import { refusals } from './visual-flow.mjs';
import { loadLifecycle } from './lib/split.mjs';

const W = ['amber', 'birch', 'cedar', 'dune', 'ember', 'fjord', 'glade',
  'harbor'];
const design = (i, over = {}) => ({ id: `c${i}`, centralIdea: `idea ${W[i]}`,
  headline: `headline ${W[i]}`, message: `message ${W[i]}`,
  leadBelief: `belief ${W[i]}`, statement: `S${i % 3 + 1}`,
  lookAndFeel: `look ${W[i]}`, layout: [`top ${W[i]}`, 'middle', 'end'],
  type: { families: 'f', scale: 's' }, palette: [`AA00${i}0`, '112233'],
  heroTreatment: `hero ${W[i]}`, suite: { live: ['A', 'B'], coming: [],
    how: 'x' }, productAndWork: 'shown', motion: 'm',
  screenIds: [`screen ${W[i]}`], pagePicture: { target: 'full landing page',
    prompt: 'p' }, fit: 'fit', status: i < 5 ? 'approved' : 'rejected',
  rejectedWhy: 'no', ...over });
const eight = (over = () => ({})) => Array.from({ length: 8 },
  (_x, i) => design(i, over(i)));
const loop = (list) => ({ landingConcepts: list, conceptComments: [] });
const bad = (list, o = { job: 'client' }) => conceptLoopProblems(loop(list),
  o).join('\n');
const five = (over) => eight(over).slice(0, 5);

test('the clean set passes', () => {
  assert.deepEqual(conceptLoopProblems(loop(eight()), { job: 'client' }), []);
});

test('five different headlines: the rejected set is refused', () => {
  const same = eight(() => ({ headline: 'You approve every piece.' }));
  assert.match(bad(same),
    /concepts c0, c1: share the headline "you approve every piece"/);
});

test('a headline, message or belief reworded is still the same', () => {
  const list = five();
  list[1].headline = ' YOU approve  every piece! ';
  list[0].headline = 'You approve every piece.';
  assert.match(breadthProblems(list).join(),
    /concepts c0, c1: share the headline "you approve every piece"/);
  const near = five();
  near[2].message = 'Every piece waits for your approval today';
  near[3].message = 'every piece waits for your approval, today!';
  assert.match(breadthProblems(near).join(), /c2, c3: share the message/);
  const belief = five((i) => ({ leadBelief: i < 2 ? 'you decide first'
    : `belief ${W[i]}` }));
  assert.match(breadthProblems(belief).join(),
    /concepts c0, c1: share the lead belief "you decide first"/);
  assert.ok(overlap('one two three four five', 'six seven eight nine') < 0.8);
  assert.equal(overlap('same words here', 'same words here'), 1);
});

test('five concepts sharing one lead belief or one lead screen', () => {
  const b = five(() => ({ leadBelief: 'You approve every piece' }));
  assert.equal(breadthProblems(b).filter((p) => /lead belief/.test(p))
    .length, 10);
  const s = five(() => ({ screenIds: ['approval card'] }));
  const out = breadthProblems(s).filter((p) => /screen/.test(p));
  assert.equal(out.length, 1);
  assert.ok(out[0].includes('c0, c1, c2, c3, c4: share the screen '
    + '"approval card"; no screen is in more than 2'), out[0]);
});

test('no screen in more than two concepts', () => {
  const two = five((i) => ({ screenIds: i < 2 ? ['approval card']
    : [`screen ${W[i]}`] }));
  assert.deepEqual(breadthProblems(two), []);
  two[2].screenIds = ['Approval  Card', 'other'];
  assert.equal(breadthProblems(two).length, 1);
});

test('one layout order with one palette is one design twice (D)', () => {
  const g = five();
  g[3].layout = g[1].layout;
  g[3].palette = [...g[1].palette].reverse();
  assert.match(breadthProblems(g).join(), /concepts c1, c3: share the lay/);
  const layoutOnly = five();
  layoutOnly[3].layout = layoutOnly[1].layout;
  assert.deepEqual(breadthProblems(layoutOnly), []);
  const paletteOnly = five();
  paletteOnly[3].palette = paletteOnly[1].palette;
  assert.deepEqual(breadthProblems(paletteOnly), []);
});

test('the hero treatment must differ', () => {
  const h = five((i) => ({ heroTreatment: 'a glowing core in a dark room' }));
  assert.match(breadthProblems(h).join(), /share the hero treatment/);
});

test('the five carry at least three strategy statements', () => {
  const two = five((i) => ({ statement: `S${i % 2 + 1}` }));
  assert.deepEqual(breadthProblems(two), [
    'concepts: the five carry 2 strategy statements, at least 3']);
});

test('a concept with a piece of the design missing is refused', () => {
  const list = eight();
  list[4].layout = [];
  assert.match(bad(list), /concept c4: no layout; a concept is a whole page/);
});

// --- the page picture ---
const pic = (o = {}) => ({ concept: 'c0', target: 'full landing page',
  page: { width: 1440, height: 3600 }, ...o });

test('the concept picture is the whole landing page, not a hero', () => {
  assert.deepEqual(pagePictureProblems([pic()]), []);
  assert.match(pagePictureProblems([pic({ page: { width: 2400,
    height: 1350 } })])[0], /not a long page; a hero-only picture is refused/);
  assert.match(pagePictureProblems([pic({ target: 'hero scene' })])[0],
    /"hero scene", not the full landing page/);
  assert.equal(pagePictureProblems([pic({ page: undefined })]).length, 1);
});

// --- the order: no creative-direction before the concept (A) ---
const top = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const json = (f) => JSON.parse(fs.readFileSync(path.join(top, f), 'utf8'));
test('the lifecycle: the concept needs intake and council, not direction',
  () => {
    const life = loadLifecycle(top, json('org/org.json')).data.artifacts;
    const needs = life['website-concept'].needs.map((n) => n.artifact);
    assert.deepEqual(needs.sort(), ['client-brief', 'council-record']);
    const cites = life['website-concept'].cites.map((n) => n.artifact);
    assert.deepEqual(cites.sort(), ['brand-guidelines',
      'marketing-strategy', 'website-brief']);
    const site = json('org/services.json').services
      .find((x) => x.id === 'website');
    assert.ok(!site.artifacts.includes('creative-direction'));
    // Other services keep their own direction first (the change is scoped).
    const other = life['creative-direction'].needs.map((n) => n.artifact);
    assert.ok(other.includes('marketing-strategy'));
    assert.ok(life['website-concept-pictures'].needs.some((n) =>
      n.artifact === 'website-concept'));
  });

test('the concept is written from strategy and brand, no direction', () => {
  assert.ok(!CHAIN.includes('creative-direction'));
  assert.ok(!CITED.includes('creative-direction'));
  for (const k of ['client-brief', 'assessment-website',
    'product-screen-inventory']) assert.ok(CITED.includes(k), k);
  assert.deepEqual(CHAIN, ['client-brief', 'council-record']);
  assert.ok(!CITED.includes('creative-direction'));
});

test('an upgrade job with the website study unsigned is refused', () => {
  const r = (signed) => refusals({ ...order, signed, scenario: 'upgrade' },
    rec({ kind: 'make' }), undefined, ['client-brief', 'council-record',
      'assessment-website'], 'creative-director');
  assert.deepEqual(r(['client-brief', 'council-record']).filter((p) =>
    /assessment-website/.test(p)), [
    'website-concept: assessment-website is not signed off',
    'website-concept: the signed chain lacks assessment-website']);
  assert.deepEqual(r(['client-brief', 'council-record',
    'assessment-website']), []);
});

test('a new site needs no study, strategy, brand or direction', () => {
  const out = refusals({ ...order, signed: ['client-brief',
    'council-record'] }, rec({ kind: 'make' }), undefined,
  ['client-brief', 'council-record'], 'creative-director');
  assert.deepEqual(out, []);
});

// --- the taste review (LEDGER 4kc) on the concept step ---
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GOOD = 'lab/w-claude-only/fixtures/review.md';
const order = { approvals: [{ kind: 'approval', artifact:
  'website-concept', seat: 'managing-director' }],
  signed: CHAIN, orderVersion: 1, job: 'client',
  // LEDGER 4re: concept steps are asked on a paid order
  orderId: 'o-1', payments: [{ order: 'o-1', paid: true }],
  sector: 'food-drink',
  businessRead: { file: 'b.md', version: 1, writtenBy: 'strategist',
    signedBy: 'creative-director' } };
const rec = (o) => ({ artifact: 'website-concept', role: 'creative-director',
  kind: 'make', orderFileVersion: 1, points: [], talks: [], ...o });
const judged = (r, doc) => refusals(order, rec(r), doc, [],
  'creative-director').filter((p) => /judgement/.test(p));

test('the concept step runs the review gate (planted: no review)', () => {
  assert.deepEqual(judged({ kind: 'sign-off', reviewFile: GOOD }), []);
  const none = 'website-concept: the judgement has no media-review file';
  assert.deepEqual(judged({ kind: 'sign-off' }), [none]);
  assert.deepEqual(judged({ verdict: 'approved' }), [none]);
  assert.deepEqual(judged({}), []);
  const awaiting = { body: { conceptReview: { job: 'agency-only' } } };
  assert.deepEqual(judged({}, awaiting), [none]);
});

test('a missing or other-model review file does not stand', () => {
  assert.match(judged({ kind: 'sign-off', reviewFile: 'nope.md' })[0],
    /nope.md does not exist/);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-'));
  const badFile = path.join(tmp, 'review.md');
  fs.writeFileSync(badFile, 'Model: some-other-model\nCost: USD 0.01\n');
  assert.match(judged({ kind: 'sign-off',
    reviewFile: path.relative(root, badFile) })[0],
  /is not a claude-opus-5-6 review with its cost/);
});

test('an approval by a role other than the director needs it too', () => {
  assert.equal(judged({ role: 'copywriter', kind: 'sign-off' }).length, 1);
});

// --- the whole record through the flow tool ---
const doc = (over = {}) => ({ body: { landingConcepts: eight(),
  conceptComments: [], sourcesRead: CITED.map((source) => ({ source })),
  conceptReview: { job: 'client', shownToClient: false }, ...over } });
// the maker never signs its own concept: the managing director does
const flow = (d, r = {}) => refusals(order, rec({ kind: 'sign-off',
  role: 'managing-director', reviewFile: GOOD, ...r }), d, [],
'creative-director');

test('the clean set is signed through the flow tool', () => {
  assert.deepEqual(flow(doc()), []);
});

test('a stored round with none approved is not refused as a make', () => {
  const none = doc({ landingConcepts: eight(() => ({ status: 'rejected' })) });
  assert.deepEqual(refusals(order, rec({ reviewFile: GOOD }), none, [],
    'creative-director'), []);
  assert.match(flow(none).join(), /0 approved, 5 needed/);
});

test('our own site\'s made concept needs the bench, and a whole five', () => {
  const own = { ...order, job: 'agency-only' };
  const d = doc({ conceptReview: { job: 'agency-only' } });
  const out = refusals(own, rec({ reviewFile: GOOD }), d, [],
    'creative-director').join('\n');
  assert.match(out, /the blind bench is not recorded/);
  assert.doesNotMatch(out, /no owner go/);
  const four = doc({ landingConcepts: eight((i) => (i === 4
    ? { status: 'rejected' } : {})), conceptReview:
    { job: 'agency-only' } });
  assert.match(refusals(own, rec({ reviewFile: GOOD }), four, [],
    'creative-director').join(), /4 approved, 5 needed/);
});

test('a hero-scene concept (picture only) is not a design (4lj)', () => {
  const scene = (i) => ({ id: `c${i}`, centralIdea: `idea ${W[i]}`,
    device: `device ${W[i]}`, composition: `comp ${W[i]}`,
    world: `world ${W[i]}`, prompt: `a hero picture ${W[i]}`,
    status: i < 5 ? 'approved' : 'rejected', rejectedWhy: 'no' });
  const out = bad(Array.from({ length: 8 }, (_x, i) => scene(i)));
  for (const k of ['lookAndFeel', 'layout', 'palette', 'pagePicture']) {
    assert.match(out, new RegExp(`concept c0: no ${k}; a concept is a whole`
      + ' page design'), k);
  }
  assert.equal(bad(eight()), '');
});
