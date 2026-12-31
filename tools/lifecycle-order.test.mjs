// Order and approval gates of the lifecycle that owner rules fix
// (LEDGER 4y, 4ib, 4jq, 4jr, 4kp, 4kq). Code holds only the order and
// who approves, never what an agent writes (4le).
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
const life = loadLifecycle(root, org).data.artifacts;
const steps = read('org/step-record.json').steps;
const shape = (id) => read(`skills/document-shapes/${id}.json`).headings
  .map((h) => h.key);

/** Every artifact that must be signed off before `id` can start. */
function closure(id, seen = new Set()) {
  for (const n of life[id]?.needs ?? []) {
    if (!seen.has(n.artifact)) {
      seen.add(n.artifact);
      closure(n.artifact, seen);
    }
  }
  return seen;
}

test('4y: a video deliverable always needs the client, no standing waiver',
  () => {
    const v = life['video-deliverable'];
    assert.equal(v.clientApproval, 'always');
    assert.equal(v.waivedBy, undefined);
    assert.equal(v.release, true);
    assert.equal(v.releasedBy, 'client');
  });

test('4y: only a document with a waivedBy list may be unless-standing', () => {
  for (const [id, row] of Object.entries(life)) {
    assert.equal(row.clientApproval === 'unless-standing',
      Array.isArray(row.waivedBy), id);
  }
});

test('4ib: the launch needs the build, the check, the usage report, and the '
  + 'client approval by a person', () => {
  const l = life['website-launch'];
  assert.equal(l.clientApproval, 'always');
  assert.equal(l.release, true);
  assert.equal(l.releasedBy, 'client');
  const needs = l.needs.map((n) => n.artifact);
  for (const n of ['website-build', 'qa-report', 'usage-report']) {
    assert.ok(needs.includes(n), `launch needs ${n}`);
  }
  assert.equal(arts.get('website-launch').signOff, 'operations-manager');
});

test('4kp: concept, then prompt and picture, then the set, then motion, '
  + 'then the build', () => {
  const at = (id) => steps.indexOf(id);
  const chain = ['council-record', 'website-concept',
    'website-concept-pictures', 'website-visuals', 'website-design',
    'website-motion', 'website-build'];
  chain.forEach((id, i) => {
    assert.ok(at(id) >= 0, `${id} is a step`);
    if (i) assert.ok(at(chain[i - 1]) < at(id), `${chain[i - 1]} < ${id}`);
  });
  // Motion is conditional (4lo): the build needs the design and the
  // client's choice, and the motion only when the choice is moving.
  const hard = chain.filter((id) => id !== 'website-motion');
  for (let i = 1; i < hard.length; i += 1) {
    assert.ok(closure(hard[i]).has(hard[i - 1]),
      `${hard[i]} cannot start before ${hard[i - 1]} is signed off`);
  }
  assert.ok(closure('website-motion').has('website-design'));
});

test('4kp: every step needs only steps that come earlier in the record', () => {
  for (const id of steps) {
    for (const n of (life[id]?.needs ?? []).map((x) => x.artifact)) {
      if (steps.includes(n)) {
        assert.ok(steps.indexOf(n) < steps.indexOf(id), `${n} before ${id}`);
      }
    }
  }
});

test('4kp: the picture step holds the concepts, the prompt review and the '
  + 'pictures; the set holds a plan and a prompt review', () => {
  const p = shape('website-concept-pictures');
  for (const k of ['concepts', 'promptReview', 'pictures', 'choice']) {
    assert.ok(p.includes(k), `concept pictures: ${k}`);
  }
  const v = shape('website-visuals');
  for (const k of ['plan', 'assets', 'promptReview']) {
    assert.ok(v.includes(k), `visuals: ${k}`);
  }
});

test('4kq: animation concepts come after the pictures and the creative '
  + 'director approves them, not the owner or the client', () => {
  assert.ok(closure('website-motion').has('website-design'));
  assert.ok(closure('website-motion').has('website-visuals'));
  assert.equal(arts.get('website-motion').signOff, 'creative-director');
  assert.equal(life['website-motion'].clientApproval, 'none');
  assert.equal(life['website-motion'].release, false);
  const m = shape('website-motion');
  const at = (k) => m.indexOf(k);
  for (const k of ['concepts', 'previews', 'checks', 'choice', 'apply']) {
    assert.ok(at(k) >= 0, `motion: ${k}`);
  }
  assert.ok(at('concepts') < at('previews') && at('previews') < at('checks')
    && at('checks') < at('choice') && at('choice') < at('apply'));
  assert.ok(closure('website-build').has('website-motion-choice'));
  assert.ok(life['website-build'].needsWhen.some((n) =>
    n.artifact === 'website-motion' && n.whenId === 'motion-is-moving'));
});

test('4jq, 4jr: the picture mock-ups are made, and the client picks one, '
  + 'before the build', () => {
  const before = closure('website-build');
  for (const id of ['website-brief', 'website-concept',
    'website-concept-pictures', 'website-visuals']) {
    assert.ok(before.has(id), `build needs ${id}`);
  }
  assert.ok(shape('website-concept-pictures').includes('clientPick'));
  assert.equal(arts.get('website-concept-pictures').producer,
    'generation-specialist');
});

test('4kp: the page is designed around the approved pictures, by the '
  + 'creative director\'s sign-off, the client has none', () => {
  const d = life['website-design'];
  const needs = d.needs.map((n) => n.artifact);
  for (const n of ['website-visuals', 'website-copy']) {
    assert.ok(needs.includes(n), `design needs ${n}`);
  }
  assert.equal(arts.get('website-design').signOff, 'creative-director');
  assert.equal(d.clientApproval, 'none');
  assert.equal(d.release, false);
  assert.ok(shape('website-design').includes('pages'));
  assert.ok(closure('website-build').has('website-design'));
});

test('4jq: the build needs the website\'s words the client approved', () => {
  const need = (a) => life['website-build'].needs
    .find((x) => x.artifact === a);
  assert.equal(need('website-copy')?.clientApproved, true);
  assert.equal(life['website-copy'].clientApproval, 'always');
  assert.equal(life['website-copy'].releasedBy, 'client');
  // the website brief is our own plan: our seat signs it
  assert.equal(need('website-brief')?.status, 'signed-off');
  assert.equal(life['website-brief'].clientApproval, 'none');
});
