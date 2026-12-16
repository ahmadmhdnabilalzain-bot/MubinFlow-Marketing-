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
  conceptProblems, chosenProblems,
} from './lib/step-loop.mjs';
import { refusals } from './visual-flow.mjs';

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
  assert.ok(needs('website-concept').includes('website-brief'));
  assert.ok(needs('website-copy').includes('website-concept'));
  assert.ok(needs('website-concept-pictures').includes('website-concept'));
  assert.ok(needs('website-visuals').includes('website-concept-pictures'));
  assert.ok(needs('website-motion').includes('website-visuals'));
  assert.ok(needs('website-build').includes('website-motion'));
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
    ['generation-specialist', 'quality-reviewer']);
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
  assert.deepEqual(record.loop.escalation,
    ['signer', 'signer-lead', 'owner']);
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

test('after two returns the signer, then the lead, then the owner', () => {
  assert.equal(decider(1), null);
  assert.equal(decider(2), 'signer');
  assert.equal(decider(3), 'signer-lead');
  assert.equal(decider(4), 'owner');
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
  'website-motion'];

test('the steps run concepts, pictures, motion, then the build', () => {
  const at = (id) => record.steps.indexOf(id);
  assert.ok(at('website-concept') < at('website-concept-pictures'));
  assert.ok(at('website-concept-pictures') < at('website-visuals'));
  assert.ok(at('website-visuals') < at('website-motion'));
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
  id: `c${i}`, centralIdea: `idea ${i}`, device: `device ${i}`,
  world: `world ${i}` }));
const body = (bar = 'premium', rank = 1) => ({
  ranking: [{ concept: 'c0', rank, bar }],
  choice: { winner: 'c0', approvedBy: 'creative-director' } });

test('no set before a chosen concept picture', () => {
  const needs = life['website-visuals'].needs.map((n) => n.artifact);
  assert.deepEqual(startProblems('website-visuals', ['brand-guidelines'],
    needs), ['website-visuals: website-concept-pictures is not signed off']);
  assert.deepEqual(startProblems('website-visuals',
    ['brand-guidelines', 'website-concept-pictures'], needs), []);
  assert.deepEqual(chosenProblems(body()), []);
  assert.equal(chosenProblems(body('not premium')).length, 1);
  assert.equal(chosenProblems(body('premium', 2)).length, 1);
});

test('no motion before an approved set', () => {
  const needs = life['website-motion'].needs.map((n) => n.artifact);
  assert.deepEqual(startProblems('website-motion', [], needs),
    ['website-motion: website-visuals is not signed off']);
});

test('no approval by anyone but the creative director', () => {
  for (const id of PICTURE) {
    assert.deepEqual(approvalProblems({ ...DONE, artifact: id }), []);
    assert.equal(approvalProblems({ ...DONE, artifact: id,
      role: 'web-developer' }).length, 1);
    assert.equal(approvalProblems({ ...DONE, artifact: id,
      decidedBy: 'owner' }).length, 1);
    assert.equal(approvalProblems({ ...DONE, artifact: id,
      role: 'client' }).length, 2);
  }
  assert.deepEqual(approvalProblems({ artifact: 'website-copy',
    role: 'client', kind: 'sign-off' }), []);
});

test('fewer than five concepts, or shared ones, are refused', () => {
  assert.deepEqual(conceptProblems(concepts(5)), []);
  for (const n of [0, 3, 4, 6]) {
    assert.equal(conceptProblems(concepts(n))[0],
      `concepts: ${n}, a landing page has 5`);
  }
  const twin = concepts(5);
  twin[3].device = ' Device 0 ';
  assert.deepEqual(conceptProblems(twin), ['concept c3: device is shared']);
});

test('the flow tool refuses a step out of sequence', () => {
  const order = { signed: ['brand-guidelines', 'website-concept'] };
  const set = { artifact: 'website-visuals', role: 'generation-specialist',
    kind: 'make' };
  assert.deepEqual(refusals(order, set, undefined,
    ['website-concept-pictures', 'brand-guidelines']),
  ['website-visuals: website-concept-pictures is not signed off']);
  const sign = { ...DONE, artifact: 'website-concept-pictures' };
  const doc = { body: { concepts: concepts(5), ...body() } };
  assert.deepEqual(refusals(order, sign, doc, ['website-concept']), []);
  const four = { body: { concepts: concepts(4), ...body() } };
  assert.equal(refusals(order, sign, four, ['website-concept']).length, 1);
});
