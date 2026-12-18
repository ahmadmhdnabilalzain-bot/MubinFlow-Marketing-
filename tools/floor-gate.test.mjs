// The floor gate in the coded flow (LEDGER 4mg, 4lc): nothing is shown
// to the client or the owner before it passed, and each rule fails when
// it is broken.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import {
  floorSendProblems, floorShownProblems, floorSignProblems,
} from './lib/floor-gate.mjs';
import {
  evidenceFile, passRow, passVisualRow, verdictFile, visualVerdictFile,
} from './lib/floor-testkit.mjs';
import { pictureVersion } from './lib/visual-floor.mjs';
import { refusals } from './visual-flow.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';

register();
const c = await import('../packages/contract/src/index.ts');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-gate-'));
const order = path.join(dir, 'order.json');
const PIC = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
const intake = path.join(dir, 'intake.json');
fs.writeFileSync(intake, JSON.stringify(signedIntake()));
evidenceFile(dir, ['concept']);
const flow = (...a) => spawnSync('node', ['--import', 'tsx', tool, ...a],
  { encoding: 'utf8', cwd: root });
const fail = (subject, round = 1) => ({ kind: 'pictures', subject, round,
  outcome: round < 3 ? 'back' : 'held' });
const body = { ranking: [{ concept: 'c0', rank: 1, bar: 'premium' },
  { concept: 'c1', rank: 2, bar: 'premium' }] };
const sign = { artifact: 'website-concept-pictures', kind: 'sign-off',
  role: 'creative-director', orderFileVersion: 1, points: [] };

test('the flow\'s rule is the contract\'s rule', () => {
  const cases = [[], [passRow('pictures', 'c0')], [fail('c0')],
    [passRow('page', 'c0')], [fail('c0'), passRow('pictures', 'c0')]];
  for (const floor of cases) {
    for (const subjects of [['c0'], ['c0', 'c1'], []]) {
      assert.deepEqual(floorShownProblems({ floor }, 'pictures', subjects,
        'shown'), c.marketingFloorShownProblems(floor, 'pictures',
        subjects, 'shown'));
    }
  }
});

test('the set is not signed off before its pictures passed', () => {
  assert.equal(floorSignProblems({}, body).length, 4);
  assert.equal(floorSignProblems({ floor: [fail('c0'), passRow('pictures',
    'c1')], visualFloor: [passVisualRow('concept', 'c0'),
    passVisualRow('concept', 'c1')] }, body).length, 1);
  assert.deepEqual(floorSignProblems({ floor: [passRow('pictures', 'c0'),
    passRow('pictures', 'c1')], visualFloor: [passVisualRow('concept',
    'c0'), passVisualRow('concept', 'c1')] }, body), []);
});

test('the sign-off in the flow carries the floor gate', () => {
  const o = { signed: ['brand-guidelines'], records: [] };
  const bad = refusals(o, sign, { body }, [], 'generation-specialist');
  assert.equal(bad.filter((p) => /floor gate/.test(p)).length, 2);
  assert.equal(bad.filter((p) => /floor of the whole list/.test(p))
    .length, 2);
});

test('only what the shortlist lets through needs a verdict', () => {
  const b = { ...body, shortlist: ['c1'] };
  assert.deepEqual(floorSignProblems({ floor: [passRow('pictures', 'c1')],
    visualFloor: [passVisualRow('concept', 'c1')] }, b), []);
});

test('no picture reaches the client or the owner without a verdict', () => {
  const none = { floor: [] };
  const at = { concept: 'c0', picture: PIC };
  assert.equal(floorSendProblems(none, { to: 'client', ...at })
    .length, 2);
  assert.equal(floorSendProblems(none, { to: 'owner', ...at })
    .length, 2);
  assert.equal(floorSendProblems(none, { to: 'agency', ownSite: true,
    ...at }).length, 2);
  assert.equal(floorSendProblems(none, { to: 'client' }).length, 1);
  assert.equal(floorSendProblems({ floor: [fail('c0')] }, { to: 'client',
    ...at }).length, 2);
  const whole = [passVisualRow('concept', 'c0', pictureVersion(PIC))];
  assert.deepEqual(floorSendProblems({ floor: [passRow('pictures', 'c0')],
    visualFloor: whole }, { to: 'client', ...at }), []);
  assert.deepEqual(floorSendProblems(none, { to: 'agency',
    concept: 'c0' }), []);
});

test('the send command refuses before the floor, even a preview', () => {
  flow('init', order, '--signed', 'brand-guidelines', '--intake', intake);
  const r = flow('send', order, PIC, '--job', 'C-0042-J007', '--concept',
    'c0');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /REFUSED floor gate: c0 has no passing floor/);
  assert.match(r.stdout, /REFUSED floor of the whole list: concept c0/);
});

test('the floor command files a verdict of a picture on the order', () => {
  const f = verdictFile(dir, 'v1.json', { kind: 'pictures',
    subject: 'c0', round: 1, ours: 4 });
  const r = flow('floor', order, f);
  assert.match(r.stdout, /RECORDED floor pictures c0 round 1: back \(/);
  const o = JSON.parse(fs.readFileSync(order, 'utf8'));
  assert.equal(o.floor.length, 1);
  assert.equal(o.floor[0].outcome, 'back');
});

test('rounds run one by one, from the one that went back', () => {
  const skip = verdictFile(dir, 'v3.json', { kind: 'pictures',
    subject: 'c1', round: 2, ours: 8 });
  assert.match(flow('floor', order, skip).stdout, /rounds run one by one/);
  const next = verdictFile(dir, 'v2.json', { kind: 'pictures',
    subject: 'c0', round: 2, ours: 8 });
  assert.match(flow('floor', order, next).stdout,
    /RECORDED floor pictures c0 round 2: pass/);
});

test('a verdict that lies about its scores is refused', () => {
  const f = verdictFile(dir, 'lie.json', { kind: 'pictures',
    subject: 'c2', round: 1, ours: 4 });
  const v = JSON.parse(fs.readFileSync(f, 'utf8'));
  fs.writeFileSync(f, JSON.stringify({ ...v, outcome: 'pass' }));
  const r = flow('floor', order, f);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /REFUSED floor gate: the outcome does not follow/);
});

test('once passed, the picture goes to the client', () => {
  const v = visualVerdictFile(dir, 'whole.json', { kind: 'concept',
    subject: 'c0', version: pictureVersion(PIC), ours: 9 });
  assert.match(flow('visual-floor', order, v).stdout,
    /RECORDED visual floor concept c0 .*: pass/);
  const r = flow('send', order, PIC, '--job', 'C-0042-J007', '--concept',
    'c0');
  assert.doesNotMatch(r.stdout, /floor gate/);
});
