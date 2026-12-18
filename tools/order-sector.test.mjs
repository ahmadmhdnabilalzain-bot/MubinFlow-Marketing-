// LEDGER 4oq: the order carries the client's business sector, from the
// signed intake; the flow gates and owner-show judge by it instead of
// failing closed. Each rule fails when it is broken: an intake without
// a sector, an unknown sector, an order that drops it, a gate that
// ignores it, an owner-show that does not take it.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';
import { signedIntakeProblems } from './lib/intake-gate.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';
import { init } from './lib/visual-flow-init.mjs';
import { floorSignProblems } from './lib/floor-gate.mjs';
import { referencesFor } from './lib/reference-index.mjs';
import { referencesOf } from './lib/visual-floor.mjs';
import { ownerSector, ownerWant } from './owner-show.mjs';

register();
const c = await import('../packages/contract/src/index.ts');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(fs.readFileSync(path.join(root,
  'org/visual-evidence.json'), 'utf8'));
const floor = JSON.parse(fs.readFileSync(path.join(root,
  'org/reference-floor.json'), 'utf8'));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'order-sector-'));

test('a signed intake needs a known sector', () => {
  assert.deepEqual(signedIntakeProblems(signedIntake()), []);
  const none = signedIntake();
  delete none.sector;
  assert.match(signedIntakeProblems(none).join(), /no sector/);
  assert.match(signedIntakeProblems(signedIntake({ sector: 'dentistry' }))
    .join(), /unknown sector dentistry/);
  assert.match(signedIntakeProblems(signedIntake({ sector: 'general' }))
    .join(), /general is not a sector/);
});

test('the contract accepts the sector on a signed intake, no other', () => {
  assert.ok(c.MarketingSector.safeParse('health').success);
  assert.ok(!c.MarketingSector.safeParse('general').success);
  assert.ok(!c.MarketingSector.safeParse('Dental Clinic').success);
  assert.ok(c.MarketingSector.safeParse('falconry-supplies').success);
  assert.equal(c.marketingSectorIsNew('falconry-supplies'), true);
  assert.equal(c.marketingSectorIsNew('health'), false);
});

const open = (change, opts = {}) => {
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify(signedIntake(change)));
  const file = path.join(dir, `order-${Math.random()}.json`);
  init(file, { intake, ...opts });
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : null;
};

test('the order records the intake\'s sector', () => {
  assert.equal(open({ sector: 'health' }).sector, 'health');
  const before = process.exitCode;
  assert.equal(open({ sector: 'dentistry' }), null);
  process.exitCode = before;
});

const kind = 'concept';
const verdict = (ids, sector) => ({ kind, subject: 'c1', version: 'v1',
  outcome: 'pass', at: '2026-12-31T09:00:00.000Z', cd: { pass: true },
  references: ids.map((id) => ({ id })),
  notSeen: referencesOf(kind, sector).filter((id) => !ids.includes(id)),
  ours: Object.fromEntries(['imagery', 'type', 'colour', 'layout', 'motion',
    'navigation', 'interaction', 'speed', 'phone'].map((p) => [p, 5])),
  aspects: Object.fromEntries(floor.aspects[kind].map((a) => [a, { ours: 5,
    refs: Object.fromEntries(ids.map((id) => [id, 5])) }])) });
const mine = referencesFor({ kind, sector: 'health' }, raw).ids;
const body = { shortlist: ['c1'] };
const order = (sector, ids) => ({ sector, visualFloor: [verdict(ids, sector)],
  floor: [{ kind: 'pictures', subject: 'c1', outcome: 'pass',
    at: '2026-12-31T09:00:00.000Z' }] });

test('the sign-off judges by the order\'s sector', () => {
  assert.ok(mine.length < referencesFor({ kind }, raw).ids.length);
  assert.deepEqual(floorSignProblems(order('health', mine), body), []);
  const whole = referencesFor({ kind }, raw).ids;
  assert.deepEqual(floorSignProblems(order(undefined, whole), body), []);
  assert.match(floorSignProblems({ ...order('health', mine),
    sector: undefined }, body).join(), /not judged beside/);
  assert.match(floorSignProblems(order('health', mine.slice(1)), body)
    .join(), /not judged beside/);
});

test('owner-show carries the sector into the floor rule', () => {
  const pic = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
  const v = { kind: 'page', subject: 's1' };
  assert.equal(ownerWant(v, pic, 'health').sector, 'health');
  assert.equal(ownerWant(v, pic, undefined).sector, undefined);
  assert.equal(ownerSector(undefined, { sector: 'law' }), 'law');
  assert.equal(ownerSector('health', { sector: 'law' }), 'health');
});
