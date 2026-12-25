// A client's finished site is handed over: we never host or launch it, so
// once the files are delivered nothing waits on anyone (4qt, 4rz).
import assert from 'node:assert/strict';
import test from 'node:test';
import { stateOf } from './lib/website-state.mjs';

const client = (more) => ({ signed: ['website-build'], records: [],
  approved: { at: 't' }, intake: {}, orderId: 'D-1', ...more });

test('an approved client order is at the hand-over, then done', () => {
  const hosted = { hosting: { host: 'godaddy', domain: 'demo.example' } };
  for (const o of [client(), client(hosted)]) {
    const at = stateOf(o);
    assert.equal(at.step, 'hosting');
    assert.ok(!at.ahead.includes('launch'), at.ahead.join());
  }
  const done = stateOf(client({ ...hosted, delivered: { at: 't2' } }));
  assert.equal(done.step, 'done');
  assert.equal(done.done, true);
});

test('our own site still goes on to its launch', () => {
  const own = client({ ownSite: true, hosting: { host: 'cloudflare' } });
  assert.equal(stateOf(own).step, 'launch');
});

test('before payment, no launch lies ahead of a client either', () => {
  const at = stateOf({ orderId: 'D-1', brand: { kind: 'own' }, intake: {},
    signed: ['client-brief'], records: [] });
  assert.equal(at.step, 'brief-confirm');
  assert.ok(!at.ahead.includes('launch'), at.ahead.join());
});
