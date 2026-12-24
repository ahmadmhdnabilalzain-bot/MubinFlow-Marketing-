import { stateOf } from './lib/website-state.mjs';
// W-WIRE-SITE: the small rules the website order's wiring stands on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { takeClientActs } from './lib/pick-lock.mjs';
import { motionJoined, makersFor } from './lib/website-makers.mjs';
import { conceptOf } from './lib/website-makers.mjs';
import { nextStep } from './lib/brand-source.mjs';
import { main } from './visual-flow.mjs';

const tmp = (o) => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ww-')),
    'order.json');
  fs.writeFileSync(f, JSON.stringify(o));
  return f;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

test('WL-10: approval and a named host reach the order file', () => {
  const f = tmp({ signed: ['website-build'] });
  assert.equal(takeClientActs(f, { approval: { approvedBy: { name: 'N' },
    at: '2026-12-21T10:00:00Z', version: 1 }, hosting: { host: 'cpanel',
    registrar: 'r', dnsHolder: 'host' } }), true);
  assert.equal(read(f).approved.by, 'N');
  assert.equal(read(f).hosting.host, 'cpanel');
});

test('WL-10: "no host yet" leaves the order at the hosting step', () => {
  const f = tmp({ signed: ['website-build'] });
  takeClientActs(f, { approval: { approvedBy: { name: 'N' }, at: 'x',
    version: 1 }, hosting: { host: 'none-yet' } });
  assert.equal(read(f).hosting, undefined);
  assert.equal(takeClientActs(f, { approval: null, hosting: null }),
    false);
});

test('WL-7: a motion maker is joined only when one is supplied', () => {
  assert.equal(motionJoined(makersFor({})), false);
  assert.equal(motionJoined(makersFor({ 'website-motion':
    async () => ({}) })), true);
});

test('WL-5: the maker reads the client\'s pick as `pick`', () => {
  const order = { picks: [{ pick: 'c3' }], records: [{
    artifact: 'website-concept', files: ['x'] }] };
  const read2 = () => ({ body: { landingConcepts: [{ id: 'c1' },
    { id: 'c3' }] } });
  assert.equal(conceptOf(order, read2).id, 'c3');
});

test('WL-7: a static choice skips the motion step', () => {
  const base = { brand: { kind: 'existing', logo: 'l' }, signed: [
    'website-concept', 'website-concept-pictures', 'website-visuals',
    'website-design'], records: [{ artifact: 'council-record' }, {
    artifact: 'website-concept', files: [] }, { artifact: 'concept-preview',
    files: [] }] };
  const none = nextStep(base, true, () => null);
  assert.equal(none.step, 'website-motion');
  const still = nextStep({ ...base, motion: { motion: 'live-3d' } }, true,
    () => null);
  assert.equal(still.step, 'website-build');
});

test('WL-8: a held pick, motion or build is refused, never thrown',
  async () => {
    const f = tmp({ signed: [], picks: [], records: [] });
    const rec = tmp({ kind: 'judge', pick: 'c1' });
    const lines = [];
    const log = console.log;
    console.log = (...a) => lines.push(a.join(' '));
    try {
      for (const cmd of ['pick', 'motion', 'build']) {
        process.exitCode = 0;
        await main([cmd, f, rec]);
        assert.equal(process.exitCode, 1, cmd);
      }
    } finally { console.log = log; process.exitCode = 0; }
    assert.ok(lines.some((l) => /^REFUSED /.test(l)), lines.join('|'));
  });

test('5bb: an order that stored "static" is asked to choose again', () => {
  const signed = ['website-concept', 'website-concept-pictures',
    'website-visuals', 'website-design', 'website-motion-choice'];
  const order = { brand: { kind: 'existing' }, job: 'client', signed,
    motion: { motion: 'static' }, picks: [{ pick: 'c1' }],
    payments: [{ order: 'o1', paid: true }], orderId: 'o1',
    records: [{ artifact: 'council-record' },
      { artifact: 'concept-preview' }, { artifact: 'website-concept' },
      { artifact: 'website-concept-pictures' }] };
  assert.equal(stateOf(order).step, 'website-motion-choice');
});
