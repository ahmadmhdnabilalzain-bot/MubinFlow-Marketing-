// The website order is a defined flow: each step has a producer, a
// sign-off and a record (LEDGER 4ke).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';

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
  assert.ok(needs('website-visuals').includes('website-concept'));
  assert.ok(needs('website-build').includes('website-copy'));
  assert.ok(needs('website-build').includes('website-visuals'));
  assert.ok(needs('website-launch').includes('website-build'));
  assert.ok(needs('website-launch').includes('qa-report'));
  assert.equal(life['website-launch'].clientApproval, 'always');
});

test('review roles follow the brief', () => {
  assert.deepEqual(arts.get('website-copy').reviewers,
    ['arabic-editor', 'gulf-reader']);
  assert.deepEqual(arts.get('website-build').reviewers.sort(),
    ['creative-director', 'cro-specialist', 'quality-reviewer',
      'seo-specialist']);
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
