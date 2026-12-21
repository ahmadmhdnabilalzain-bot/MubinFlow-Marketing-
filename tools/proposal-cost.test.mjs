// A proposal is never sent before it is costed (ledger debt 4he): the
// scope-only draft starts first, the costed proposal needs the signed-off
// cost model, and the lifecycle has no cycle, conditional needs included.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import { checkLifecycle } from './lib/lifecycle.mjs';
import { walk, waitsFor } from './lib/lifecycle-walk.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const org = read('org/org.json');
const arts = read('org/artifacts.json').artifacts;
const loaded = loadLifecycle(root, org).data;
const life = loaded.artifacts;
const CAME = ['came-by-proposal'];

/** Everything an artifact waits for, directly and down the chain. */
function closure(id, conditions, seen = new Set()) {
  for (const a of waitsFor(life[id], conditions)) {
    if (!seen.has(a)) {
      seen.add(a);
      closure(a, conditions, seen);
    }
  }
  return seen;
}

test('the costed proposal needs a signed-off cost model', () => {
  const need = life.proposal.needs.find((n) => n.artifact === 'cost-model');
  assert.ok(need, 'proposal does not need cost-model');
  assert.equal(need.status, 'signed-off');
});

test('the proposal draft needs nothing and holds no release', () => {
  const d = life['proposal-draft'];
  assert.deepEqual(d.needs, []);
  assert.equal(d.release, false);
  assert.equal(d.clientApproval, 'none');
});

test('the client brief reads the draft, never the costed proposal', () => {
  const when = life['client-brief'].needsWhen;
  assert.deepEqual(when.map((n) => n.artifact), ['proposal-draft']);
  assert.equal(when[0].whenId, 'came-by-proposal');
});

test('nothing the cost model rests on waits for the costed proposal', () => {
  for (const held of [[], CAME]) {
    const below = closure('cost-model', held);
    assert.ok(!below.has('proposal'), `cost-model rests on proposal ${held}`);
    assert.ok(below.has('client-brief'));
  }
});

test('the walk starts the draft and the cost model before the proposal', () => {
  for (const held of [[], CAME]) {
    const { order, stuck } = walk(life, held);
    assert.deepEqual(stuck, [], `artifacts that never start: ${stuck}`);
    const at = (id) => order.indexOf(id);
    assert.ok(at('proposal-draft') >= 0 && at('proposal') >= 0);
    assert.ok(at('cost-model') < at('proposal'), 'proposal before cost-model');
    if (held.length > 0) {
      assert.ok(at('proposal-draft') < at('client-brief'));
    }
  }
});

test('the order of work lists the cost model before the proposal', () => {
  const o = loaded.order.onboarding;
  assert.ok(o.indexOf('cost-model') < o.indexOf('proposal'));
  assert.ok(o.indexOf('proposal-draft') < o.indexOf('cost-model'));
});

test('the real lifecycle has no cycle, in needs or needsWhen', () => {
  const bad = checkLifecycle(loaded, arts, org);
  assert.deepEqual(bad, []);
  for (const held of [[], CAME]) {
    assert.deepEqual(walk(life, held).stuck, []);
  }
});

test('pointing the brief back at the costed proposal makes the cycle', () => {
  const clone = JSON.parse(JSON.stringify(loaded));
  clone.artifacts['client-brief'].needsWhen[0].artifact = 'proposal';
  assert.ok(walk(clone.artifacts, CAME).stuck.includes('proposal'));
  assert.deepEqual(walk(clone.artifacts, []).stuck, []);
});

test('a cycle in needs is caught by the lifecycle check', () => {
  const clone = JSON.parse(JSON.stringify(loaded));
  clone.artifacts['cost-model'].needs.push(
    { artifact: 'proposal', status: 'signed-off' });
  const bad = checkLifecycle(clone, arts, org);
  assert.ok(bad.some((p) => /cycle/.test(p)), 'the cycle was not found');
});
