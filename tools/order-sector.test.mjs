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
import {
  referencesFor, sectorReadyProblems, sectorsNow,
} from './lib/reference-index.mjs';
import { referencesOf } from './lib/visual-floor.mjs';
import { refusals } from './visual-flow.mjs';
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
  assert.match(signedIntakeProblems(signedIntake({ sectorWords: ' ' }))
    .join(), /no sectorWords/);
  assert.deepEqual(signedIntakeProblems(signedIntake({
    sector: 'falconry-supplies', sectorNew: true })), []);
  assert.match(signedIntakeProblems(signedIntake({ sector: 'health',
    sectorNew: true })).join(), /sectorNew on a sector we hold/);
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

const add = () => {
  const f = path.join(dir, `add-${Math.random()}.json`);
  fs.copyFileSync(path.join(root, 'org/sector-additions.json'), f);
  return f;
};

test('a client outside our list gets a new sector, never a refusal', () => {
  const f = add();
  process.env.MF_SECTOR_ADDITIONS = f;
  try {
    const words = 'We sell falconry supplies.';
    const o = open({ sector: 'falconry-supplies', sectorNew: true,
      sectorWords: words });
    assert.equal(o.sector, 'falconry-supplies');
    assert.equal(o.sectorNew, true);
    assert.equal(o.sectorWords, words);
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    assert.deepEqual(j.sectors[0].needs, ['guidelines', 'references']);
    assert.ok(sectorsNow().includes('falconry-supplies'));
    assert.match(sectorReadyProblems(o).join(), /new;.*gathered before /);
    j.sectors[0].needs = [];
    fs.writeFileSync(f, JSON.stringify(j));
    assert.deepEqual(sectorReadyProblems(o), []);
  } finally { delete process.env.MF_SECTOR_ADDITIONS; }
});

test('an order with no sector cannot move on; one we hold can', () => {
  assert.match(sectorReadyProblems({}).join(), /cannot move on/);
  assert.match(sectorReadyProblems({ sector: 'general' }).join(),
    /general is not a sector/);
  assert.deepEqual(sectorReadyProblems({ sector: 'health' }), []);
});

test('no step starts on an order without a sector', () => {
  const rec = { artifact: 'website-visuals', role: 'generation-specialist',
    kind: 'make' };
  const bare = refusals({ signed: [] }, rec, undefined, []);
  assert.ok(bare.some((b) => /order: no sector.*cannot move on/.test(b)));
  const held = refusals({ signed: [], sector: 'health' }, rec, undefined,
    []);
  assert.ok(!held.some((b) => /order: /.test(b)));
});
