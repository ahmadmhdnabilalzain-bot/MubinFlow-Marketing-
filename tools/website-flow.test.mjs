// The website order is a defined flow: each step has a producer, a
// sign-off and a record (LEDGER 4ke).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import {
  doneProblems, decider, startProblems, approvalProblems,
  conceptProblems, chosenProblems, conceptLoopProblems, chainProblems,
  citeProblems, openPoints, selfSignProblems, CHAIN, conceptReviewProblems,
  conceptFingerprint, pickProblems,
} from './lib/step-loop.mjs';
import { refusals as flowRefusals } from './visual-flow.mjs';
import {
  evidenceFile, passRow, passVisualRow,
} from './lib/floor-testkit.mjs';

// The gates of LEDGER 4kh, 4jz, 4kc hold in these orders and records, so
// each test shows the rule it is about (the gates have their own tests).
const GATED = { sector: 'food-drink', orderVersion: 1,
  businessRead: { file: 'b.md', version: 1,
  writtenBy: 'strategist', signedBy: 'creative-director' } };
const refusals = (order, rec, ...rest) => flowRefusals({ ...GATED, ...order },
  { orderFileVersion: 1, reviewFile: 'lab/w-claude-only/fixtures/review.md',
    ...rec },
  ...rest);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const org = read('org/org.json');
const arts = new Map(read('org/artifacts.json').artifacts
  .map((a) => [a.id, a]));
const record = read('org/step-record.json');
const agents = new Set(org.agents.map((a) => a.id));
const life = loadLifecycle(root, org).data.artifacts;
const service = read('org/services.json').services
  .find((s) => s.id === 'website');

test('the website service is available and holds every step', () => {
  assert.equal(service.available, true);
  for (const id of record.steps) {
    assert.ok(service.artifacts.includes(id), `${id} in the service`);
  }
});

test('every website artifact names a producer and a sign-off', () => {
  for (const id of service.artifacts) {
    const a = arts.get(id);
    assert.ok(agents.has(a.producer), `${id} producer`);
    assert.ok(agents.has(a.signOff), `${id} signOff`);
  }
});

test('the steps force the order: each needs the one before', () => {
  const needs = (id) => life[id].needs.map((n) => n.artifact);
  assert.deepEqual(needs('website-concept'),
    ['client-brief', 'council-record']);
  assert.deepEqual(life['website-concept'].cites.map((n) => n.artifact),
    ['marketing-strategy', 'brand-guidelines', 'website-brief']);
  assert.ok(needs('website-concept-pictures').includes('website-concept'));
  assert.ok(needs('website-copy').includes('website-concept'));
  assert.ok(needs('website-concept-pictures').includes('website-concept'));
  assert.ok(needs('website-visuals').includes('website-concept-pictures'));
  assert.ok(needs('website-design').includes('website-visuals'));
  assert.ok(needs('website-design').includes('website-copy'));
  assert.ok(needs('website-motion').includes('website-design'));
  assert.ok(needs('website-build').includes('website-motion-choice'));
  assert.ok(!needs('website-build').includes('website-motion'));
  assert.equal(life['website-build'].needsPaid, true);
  assert.ok(needs('website-motion').includes('website-motion-choice'));
  assert.equal(life['website-motion'].onlyWhen.whenId, 'motion-is-moving');
  assert.ok(needs('website-build').includes('website-copy'));
  assert.ok(needs('website-build').includes('website-visuals'));
  assert.ok(needs('website-launch').includes('website-build'));
  assert.ok(needs('website-launch').includes('qa-report'));
  assert.equal(life['website-launch'].clientApproval, 'always');
  for (const id of ['website-concept', 'website-copy']) {
    assert.equal(life[id].clientApproval, 'always', id);
  }
});

test('review roles follow the brief', () => {
  assert.deepEqual(arts.get('website-copy').reviewers,
    ['arabic-editor', 'gulf-reader']);
  assert.deepEqual(arts.get('website-build').reviewers.sort(),
    ['creative-director', 'cro-specialist', 'quality-reviewer',
      'seo-specialist']);
  assert.deepEqual(arts.get('website-visuals').reviewers,
    ['creative-director', 'quality-reviewer']);
  assert.deepEqual(arts.get('website-concept-pictures').reviewers,
    ['quality-reviewer', 'marketing-strategist']);
  assert.equal(arts.get('website-concept-pictures').producer,
    'generation-specialist');
  assert.deepEqual(arts.get('website-motion').reviewers,
    ['quality-reviewer', 'cro-specialist']);
  assert.equal(arts.get('website-copy').signOff, 'creative-director');
  assert.equal(arts.get('website-launch').signOff, 'operations-manager');
});

test('the step record has every field and its steps are real', () => {
  for (const f of ['artifact', 'role', 'kind', 'model', 'round', 'started',
    'finished', 'files', 'verdict', 'costUsd', 'findings']) {
    assert.ok(record.fields[f], `field ${f}`);
  }
  for (const id of record.steps) assert.ok(arts.has(id), id);
});

test('the Arabic rule is in the role notes and the playbook', () => {
  const notes = JSON.stringify(read('org/role-notes.json'));
  assert.match(notes, /Modern Standard Arabic/);
  const play = fs.readFileSync(
    path.join(root, 'skills/industry-playbooks/website-order.md'), 'utf8');
  assert.match(play, /Modern Standard Arabic/);
  assert.match(play, /no dialect/i);
});

// The loop (LEDGER 4kf): a worked exchange on website-copy.
const point = (o) => ({ id: 'P1', kind: 'blocking', status: 'open',
  raisedBy: 'arabic-editor', round: 1, ...o });
const rec = (points, v = 3) => ({ artifact: 'website-copy',
  role: 'copywriter', orderFileVersion: v, points });

test('the record defines the point and the loop', () => {
  for (const f of ['id', 'text', 'rule', 'kind', 'section', 'raisedBy',
    'round', 'status', 'answer', 'closedBy', 'closedHow']) {
    assert.ok(record.point[f], `point ${f}`);
  }
  assert.equal(record.loop.returnsBeforeSigner, 2);
  assert.match(record.loop.escalation, /4rd: the matrix seat/);
  assert.doesNotMatch(record.loop.escalation, /owner/);
});

test('a step with an open blocking point cannot be done', () => {
  assert.deepEqual(doneProblems(rec([point({})])),
    ['point P1: blocking and open']);
  assert.deepEqual(doneProblems(rec([point({ status: 'held' })])),
    ['point P1: blocking and held']);
});

test('a note never blocks; a closed point needs answer and reviewer', () => {
  assert.deepEqual(doneProblems(rec([point({ kind: 'note' })])), []);
  assert.equal(doneProblems(rec([point({ status: 'closed' })])).length, 1);
  assert.equal(doneProblems(rec([point({ status: 'closed',
    answer: 'Fixed', closedBy: 'copywriter' })])).length, 1);
  assert.deepEqual(doneProblems(rec([point({ status: 'closed',
    answer: 'Fixed the dialect word', closedBy: 'arabic-editor',
    closedHow: 'fixed' })])), []);
});

test('4rd: after two returns the seat above decides, never a person',
  () => {
    assert.equal(decider('website-copy', 0), 'creative-director');
    assert.equal(decider('website-copy', 1), 'creative-director');
    assert.equal(decider('website-copy', 2), 'managing-director');
    assert.equal(decider('website-copy', 9), 'managing-director');
    assert.equal(decider('budget-allocation', 2), 'managing-director');
  });

test('a record without the order file version cannot be done', () => {
  const ok = [point({ status: 'closed', answer: 'Fixed',
    closedBy: 'arabic-editor', closedHow: 'fixed' })];
  assert.deepEqual(doneProblems(rec(ok)), []);
  for (const v of [null, 0, '3', 1.5]) {
    assert.deepEqual(doneProblems(rec(ok, v)),
      ['orderFileVersion: the order file was not read']);
  }
});

test('the order file holds the sections the owner named', () => {
  const o = read('org/order-file.json');
  for (const k of ['client-brief', 'business-read', 'assessments',
    'research-dossier', 'competitor-watch', 'site-captures',
    'signed-steps']) assert.ok(o.sections.includes(k), k);
  for (const a of o.assessments) assert.ok(arts.has(a), a);
  assert.ok(record.fields.orderFileVersion);
});

// The picture steps (LEDGER 4kp, 4kq, 4ku): the order is enforced.
const PICTURE = ['website-concept-pictures', 'website-visuals',
  'website-design', 'website-motion'];

test('the steps run concepts, pictures, motion, then the build', () => {
  const at = (id) => record.steps.indexOf(id);
  assert.ok(at('website-concept') < at('website-concept-pictures'));
  assert.ok(at('website-concept-pictures') < at('website-visuals'));
  assert.ok(at('website-visuals') < at('website-design'));
  assert.ok(at('website-design') < at('website-motion'));
  assert.ok(at('website-motion') < at('website-build'));
});

test('the creative director signs every picture step, the client none', () => {
  for (const id of PICTURE) {
    assert.equal(arts.get(id).signOff, 'creative-director', id);
    assert.equal(life[id].clientApproval, 'none', id);
    assert.equal(life[id].release, false, id);
  }
});

const DONE = { role: 'creative-director', kind: 'sign-off',
  orderFileVersion: 2, points: [] };
const concepts = (n) => Array.from({ length: n }, (_x, i) => ({
  id: `c${i}`, centralIdea: `idea ${i}`, headline: `headline ${i}`,
  layout: [`a${i}`, `b${i}`, `c${i}`], palette: [`AA00${i}0`, `BB00${i}0`] }));
const body = (bar = 'premium', rank = 1, heroPassed = true) => ({
  ranking: [{ concept: 'c0', rank, bar }],
  choice: { winner: 'c0', approvedBy: 'creative-director',
    heroCheck: { file: 'sector-technology.md', passed: heroPassed } } });

test('no set before a chosen concept picture', () => {
  const needs = life['website-visuals'].needs.map((n) => n.artifact);
  assert.deepEqual(startProblems('website-visuals', ['brand-guidelines'],
    needs), ['website-visuals: website-concept-pictures is not signed off']);
  assert.deepEqual(startProblems('website-visuals',
    ['brand-guidelines', 'website-concept-pictures'], needs), []);
  assert.deepEqual(chosenProblems(body()), []);
  assert.equal(chosenProblems(body('not premium')).length, 1);
  assert.equal(chosenProblems(body('premium', 2)).length, 1);
  assert.match(chosenProblems(body('premium', 1, false))[0],
    /has not passed the hero judgement/);
});

test('no motion before an approved set', () => {
  const needs = life['website-motion'].needs.map((n) => n.artifact);
  assert.deepEqual(startProblems('website-motion', [], needs),
    ['website-motion: website-design is not signed off',
      'website-motion: website-motion-choice is not signed off']);
});

test('no approval by anyone but the creative director', () => {
  for (const id of PICTURE) {
    assert.deepEqual(approvalProblems({ ...DONE, artifact: id }), []);
    assert.equal(approvalProblems({ ...DONE, artifact: id,
      role: 'web-developer' }).length, 1);
    assert.equal(approvalProblems({ ...DONE, artifact: id,
      decidedBy: 'owner' }).length, 1);
    assert.equal(approvalProblems({ ...DONE, artifact: id,
      role: 'client' }).length, 1);
  }
  assert.deepEqual(approvalProblems({ artifact: 'website-copy',
    role: 'client', kind: 'sign-off', typed: 'yes' }), []);
  assert.equal(approvalProblems({ artifact: 'website-copy',
    role: 'client', kind: 'sign-off' }).length, 1);
  assert.deepEqual(approvalProblems({ artifact: 'website-copy',
    role: 'managing-director', kind: 'sign-off', decidedBy:
    'managing-director' }), []);
});

test('fewer than five concepts, or shared ones, are refused', () => {
  assert.deepEqual(conceptProblems(concepts(5)), []);
  for (const n of [0, 3, 4, 6]) {
    assert.equal(conceptProblems(concepts(n))[0],
      `concepts: ${n}, a landing page has 5`);
  }
  const twin = concepts(5);
  twin[3].headline = ' Headline 0 ';
  assert.deepEqual(conceptProblems(twin), ['concept c3: headline is shared']);
});

const FULL = [...CHAIN, 'brand-guidelines', 'website-concept'];
const CITED_ALL = ['client-brief', 'assessment-website',
  'product-screen-inventory'].map((source) => ({ source }));

test('the flow tool refuses a step out of sequence', () => {
  const order = { sector: 'food-drink',
    signed: [...CHAIN, 'brand-guidelines'] };
  const set = { artifact: 'website-visuals', role: 'generation-specialist',
    kind: 'make' };
  assert.deepEqual(refusals(order, set, undefined,
    ['website-concept-pictures', 'brand-guidelines']),
  ['website-visuals: website-concept-pictures is not signed off',
    'website-visuals: no pick is recorded; the pick chooses the design '
    + 'every later step builds']);
  const sign = { ...DONE, artifact: 'website-concept-pictures' };
  const doc = { body: { concepts: concepts(5), ...body() } };
  evidenceFile(fs.mkdtempSync(path.join(os.tmpdir(), 'wf-')), ['concept']);
  const ok = { signed: FULL, approvals: [{ kind: 'approval', artifact:
    'website-concept-pictures', seat: 'creative-director' }],
    floor: [passRow('pictures', 'c0')],
    visualFloor: [passVisualRow('concept', 'c0')] };
  assert.deepEqual(refusals(ok, sign, doc, ['website-concept'],
    'generation-specialist'), []);
  const four = { body: { concepts: concepts(4), ...body() } };
  assert.equal(refusals(ok, sign, four, ['website-concept'],
    'generation-specialist').length, 1);
});

test('a sign-off by the producer of the same artifact is refused', () => {
  for (const id of PICTURE) {
    const maker = arts.get(id).producer;
    assert.notEqual(maker, arts.get(id).signOff, `${id} maker and signer`);
    assert.equal(selfSignProblems({ artifact: id, kind: 'sign-off',
      role: maker }, maker).length, 1);
    assert.deepEqual(selfSignProblems({ artifact: id, kind: 'sign-off',
      role: 'creative-director' }, maker), []);
  }
  const order = { sector: 'food-drink', signed: FULL };
  const rec = { ...DONE, artifact: 'website-concept-pictures',
    role: 'generation-specialist' };
  const doc = { body: { concepts: concepts(5), ...body() } };
  assert.ok(refusals(order, rec, doc, ['website-concept'],
    'generation-specialist').some((p) => /does not sign it/.test(p)));
});

test('no concept and no picture without the signed chain, ours too', () => {
  for (const step of ['website-concept', ...PICTURE]) {
    assert.equal(chainProblems(step, []).length, CHAIN.length);
    assert.deepEqual(chainProblems(step, CHAIN), []);
  }
  const rec = { artifact: 'website-concept', role: 'creative-director',
    kind: 'make' };
  const bad = refusals({ signed: CHAIN.slice(0, 1) }, rec, undefined, [],
    'creative-director');
  assert.deepEqual(bad, ['website-concept: the signed chain lacks '
    + 'council-record']);
  assert.deepEqual(chainProblems('website-concept', CHAIN, 'upgrade'),
    ['website-concept: the signed chain lacks assessment-website']);
});

const W = ['amber', 'birch', 'cedar', 'dune', 'ember', 'fjord', 'glade',
  'harbor'];
const written = (n, over = {}) => Array.from({ length: n }, (_x, i) => ({
  id: `w${i}`, centralIdea: `idea ${W[i]}`, headline: `headline ${W[i]}`,
  message: `message ${W[i]}`, leadBelief: `belief ${W[i]}`, statement:
    `S${i % 4 + 1}`, lookAndFeel: `look ${W[i]}`,
    layout: [`a${W[i]}`, `b${W[i]}`,
    'c'], type: { families: 'f', scale: 's' }, palette: [`AA00${i}0`,
    '112233'], heroTreatment: `hero ${W[i]}`, suite: { live: ['A', 'B'],
    coming: [], how: 'a band each' }, productAndWork: 'shown', motion:
    'm', screenIds: [`screen ${W[i]}`], pagePicture: { target:
    'full landing page', prompt: `page ${W[i]}` }, fit: 'fit',
  status: i < 5 ? 'approved' : 'rejected', rejectedWhy: 'no fit',
  ...over }));
const loop = (list, extra = {}) => ({ landingConcepts: list,
  conceptComments: [], business: { software: false }, ...extra });

test('eight written, five approved, none with a comment open', () => {
  assert.deepEqual(conceptLoopProblems(loop(written(8))), []);
  assert.deepEqual(conceptLoopProblems(loop(written(7))),
    ['concepts: 7 written, at least 8']);
  const four = written(8);
  four[4].status = 'rejected';
  assert.deepEqual(conceptLoopProblems(loop(four)),
    ['concepts: 4 approved, 5 needed']);
  const open = loop(written(8), { conceptComments: [{ concept: 'w1',
    status: 'open' }] });
  assert.deepEqual(conceptLoopProblems(open),
    ['concept w1: a comment is unanswered']);
});

test('a stored round may hold fewer than five approved (E)', () => {
  const none = written(8, { status: 'rejected' });
  assert.deepEqual(conceptLoopProblems(loop(none), { whole: false }), []);
  assert.deepEqual(conceptLoopProblems(loop(written(3)), { whole: false }),
    []);
  assert.equal(conceptLoopProblems(loop(none), { whole: true })[0],
    'concepts: 0 approved, 5 needed');
  const twin = written(8);
  twin[1].headline = twin[0].headline;
  assert.match(conceptLoopProblems(loop(twin), { whole: false })[0],
    /share the headline/);
});

test('fit is needed; no sector check, no product floor (LEDGER 4ll)', () => {
  const list = written(8);
  list[1].fit = 'not fit';
  assert.deepEqual(conceptLoopProblems(loop(list)),
    ['concept w1: approved but not fit']);
  const bare = written(8, { screenIds: [] });
  assert.deepEqual(conceptLoopProblems(loop(bare)), []);
  const glass = written(8);
  glass[0].heroTreatment = 'Glass orbs and floating cards, a monolith';
  assert.deepEqual(conceptLoopProblems(loop(glass)), []);
});

test('a concept is a whole page design: each piece is required', () => {
  for (const k of ['lookAndFeel', 'layout', 'type', 'palette',
    'heroTreatment', 'suite', 'productAndWork', 'motion', 'pagePicture']) {
    const list = written(8);
    delete list[0][k];
    assert.match(conceptLoopProblems(loop(list)).join(), new RegExp(
      `concept w0: no ${k}; a concept is a whole page design`), k);
  }
  const hero = written(8);
  hero[0].pagePicture.target = 'hero scene';
  assert.match(conceptLoopProblems(loop(hero))[0], /full landing page/);
});

test('the idea stage checks the fixed facts only', () => {
  const list = written(8);
  list[0].headline = 'Certified in Riyadh, with AI';
  const bad = conceptLoopProblems(loop(list)).join('\n');
  assert.match(bad, /names "riyadh"; UAE only/);
  assert.match(bad, /makes a claim \("Certified"\)/);
  assert.match(bad, /has "AI" in page copy/);
});

test('our own site shows the suite as the site has it', () => {
  const live = ['Marketing', 'Insurance Brokers'];
  const coming = ['Projects Management', 'Legal', 'F&B', 'Event Management',
    'Facilities Management', 'Factories'];
  const good = written(8, { suite: { live, coming, how: 'a wall' } });
  assert.deepEqual(conceptLoopProblems(loop(good), { job: 'agency-only' }),
    []);
  const one = written(8, { suite: { live: ['Marketing'], coming,
    how: 'x' } });
  assert.match(conceptLoopProblems(loop(one), { job: 'agency-only' })[0],
    /1 of 2 live products; the suite is shown whole/);
  const swap = written(8, { suite: { live: [...live, 'Legal'], coming,
    how: 'x' } });
  assert.match(conceptLoopProblems(loop(swap),
    { job: 'agency-only' }).join(), /Legal is coming, listed as live/);
  const fake = written(8, { suite: { live, coming: [...coming, 'Payroll'],
    how: 'x' } });
  assert.match(conceptLoopProblems(loop(fake),
    { job: 'agency-only' }).join(), /"Payroll" is not a MubinFlow product/);
  const single = written(8, { suite: { live: ['A'], coming: [], how: 'x' } });
  assert.match(conceptLoopProblems(loop(single), { job: 'client' })[0],
    /covers a single product/);
});

test('the concept cites each signed input, the screens too', () => {
  const src = (...s) => ({ sourcesRead: s.map((source) => ({ source })) });
  const signed = ['client-brief', 'assessment-website',
    'product-screen-inventory'];
  assert.deepEqual(citeProblems(src(...signed), signed), []);
  assert.equal(citeProblems(src(), signed).length, 3);
  assert.deepEqual(citeProblems(src('client-brief', 'assessment-website'),
    signed), ['website-concept: it does not cite '
    + 'product-screen-inventory']);
  assert.deepEqual(citeProblems(src(), ['client-brief']),
    ['website-concept: it does not cite client-brief']);
});

test('a point of the creative director left unanswered blocks the next', () => {
  const point = (o) => ({ id: 'P1', raisedBy: 'creative-director',
    status: 'open', ...o });
  const recs = [{ artifact: 'website-concept', points: [point({})] }];
  assert.deepEqual(openPoints(recs), ['website-concept: point P1 of the '
    + 'creative director is unanswered']);
  const next = { artifact: 'website-concept-pictures', role:
    'generation-specialist', kind: 'make' };
  assert.ok(refusals({ signed: [...FULL], records: recs }, next, undefined,
    [], 'generation-specialist').some((p) => /unanswered/.test(p)));
  const fixed = [{ artifact: 'website-concept', points: [point({
    status: 'closed', answer: 'Done' })] }];
  assert.deepEqual(openPoints(fixed), []);
  assert.deepEqual(openPoints([{ artifact: 'x', points: [point({
    raisedBy: 'quality-reviewer' })] }]), []);
});

const five = () => written(8).slice(0, 5).map((c) => ({ ...c,
  status: 'approved' }));
const goOf = (list, over = {}) => ({ set: list.map((c) => c.id),
  fingerprint: conceptFingerprint(list), by: { role: 'owner' }, ...over });
const own = (list, go) => ({ landingConcepts: list, conceptReview: {
  job: 'agency-only', ...(go ? { ownerGo: go } : {}) } });
const clientJob = (shown = false) => ({ landingConcepts: five(),
  conceptReview: { job: 'client', shownToClient: shown } });

test('our own site: no picture call before the owner\'s go', () => {
  const list = five();
  assert.deepEqual(conceptReviewProblems(own(list), 'agency-only'),
    ['website-concept: no owner go on the five concepts']);
  assert.deepEqual(conceptReviewProblems(own(list, goOf(list)),
    'agency-only'), []);
});

test('our own site: a go on another set or after a change is refused', () => {
  const list = five();
  const other = conceptReviewProblems(own(list, goOf(list, { set: ['w0',
    'w1', 'w2', 'w3', 'zz'] })), 'agency-only');
  assert.match(other[0], /set other than the five/);
  const go = goOf(list);
  const changed = list.map((c, i) => (i === 0 ? { ...c,
    headline: 'a new headline' } : c));
  assert.match(conceptReviewProblems(own(changed, go),
    'agency-only')[0], /changed after the go/);
  assert.match(conceptReviewProblems(own(list, goOf(list, { by: {
    role: 'client' } })), 'agency-only')[0], /given by the owner/);
});

test('a client job shows no concept to the client', () => {
  assert.deepEqual(conceptReviewProblems(clientJob(), 'client'), []);
  assert.deepEqual(conceptReviewProblems(clientJob(true), 'client'),
    ['website-concept: a client job shows no concept to the client']);
  assert.match(conceptReviewProblems(clientJob(), 'agency-only')[0],
    /reviewed as client, the job is agency-only/);
});

test('a client selection needs a client job and the five pictures', () => {
  const pick = { pick: 'a', order: ['a', 'b', 'c', 'd', 'e'],
    by: { role: 'client' } };
  assert.deepEqual(pickProblems(pick, 'client', 5), []);
  assert.match(pickProblems(pick, 'client', 3)[0], /five pictures do not/);
  assert.match(pickProblems(pick, 'agency-only', 5)[0],
    /owner picks/);
  assert.match(pickProblems({ ...pick, pick: 'b' }, 'client', 5)[0],
    /pick first/);
  assert.match(pickProblems(pick, 'client', 5, ['b', 'c'])[0],
    /not on the creative director/);
});

test('the owner may give the go on concepts, never approve pictures', () => {
  const sign = { ...DONE, artifact: 'website-concept' };
  const list = written(8);
  const doc = { body: { landingConcepts: list, conceptComments: [],
    business: { software: false }, sourcesRead: CITED_ALL,
    conceptReview: { job: 'client', shownToClient: false } } };
  assert.deepEqual(refusals({ signed: CHAIN, job: 'client' }, sign, doc,
    ['website-brief'], 'creative-director').filter((p) =>
    /owner or the client/.test(p)), []);
  const pics = { ...DONE, artifact: 'website-concept-pictures',
    decidedBy: 'owner' };
  assert.ok(refusals({ signed: FULL, job: 'client' }, pics, { body: {
    concepts: concepts(5), ...body() } }, ['website-concept'],
  'generation-specialist').some((p) =>
    /owner or the client is not an approver/.test(p)));
  const own5 = { signed: FULL, job: 'agency-only', ownerGo: false };
  assert.ok(refusals(own5, { artifact: 'website-concept-pictures',
    role: 'generation-specialist', kind: 'make' }, undefined,
  ['website-concept'], 'generation-specialist').some((p) =>
    /before the owner's go/.test(p)));
});

// --- U01 (LEDGER 4mx): the job folder, client zero, who gives the go ---
import os from 'node:os';
import { jobDir } from './lib/usage.mjs';
import { capProblem } from './lib/council-gate.mjs';

test('a website job with no job folder is refused (4ke)', () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
  // a capped (Google) seat: Claude seats are not capped (LEDGER 4nd)
  const worst = { usd: 1, unknown: [],
    seats: [{ id: 'gemini', usd: 1, asks: {} }] };
  assert.equal(jobDir(jobs, 'C-9999-J001'), null);
  assert.deepEqual(capProblem(worst, null),
    ['the job holds no cap (order-file/cap.json)']);
  const own = jobDir(jobs, 'INT-council');
  assert.ok(own.startsWith(path.join(jobs, 'internal')));
  fs.mkdirSync(path.join(jobs, 'clients/C-9999/jobs/J-1'), { recursive: true });
  assert.equal(jobDir(jobs, 'C-9999-J001'), null, 'a folder of another job');
});

test('no concept without the signed chain, for each kind of job (4ky)', () => {
  const rec = { artifact: 'website-concept', role: 'creative-director',
    kind: 'make' };
  for (const job of ['client', 'agency-only']) {
    const none = refusals({ job, signed: [] }, rec, undefined, [],
      'creative-director');
    assert.match(none[0], /signed chain lacks client-brief/, job);
    assert.deepEqual(refusals({ job, signed: CHAIN }, rec, undefined, [],
      'creative-director').filter((p) => /signed chain/.test(p)), [], job);
  }
});

test('the go on our own concepts is the owner\'s alone (4ld)', () => {
  const list = five();
  for (const role of ['client', 'creative-director', 'account-manager',
    'managing-director']) {
    const go = goOf(list, { by: { role } });
    assert.match(conceptReviewProblems(own(list, go), 'agency-only')[0],
      /given by the owner/, role);
  }
  const pick = { pick: 'a', order: ['a', 'b', 'c', 'd', 'e'],
    by: { role: 'client' } };
  assert.match(pickProblems(pick, 'agency-only', 5)[0], /owner picks/);
  assert.match(pickProblems({ ...pick, by: { role: 'owner' } }, 'client',
    5)[0], /client picks/);
});

test('the concept does not wait for creative direction (4ll)', () => {
  const needs = (a) => (life[a].needs ?? []).map((n) => n.artifact);
  assert.ok(!needs('website-concept').includes('creative-direction'));
  assert.deepEqual(needs('website-concept').sort(),
    ['client-brief', 'council-record']);
  const all = Object.keys(life).filter((a) => needs(a)
    .includes('website-concept'));
  assert.ok(all.length > 0);
  assert.ok(!needs('creative-direction').includes('website-concept'));
});
