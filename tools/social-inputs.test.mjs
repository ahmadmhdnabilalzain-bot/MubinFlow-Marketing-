// What the writer of our own order is given: facts with their sources,
// and no instruction that belongs to the website.
import './lib/own-site-fixture.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const code = `import './tools/lib/ts-load.mjs';
const { openOwnOrder, OWN } = await import('./tools/lib/social-own-order.mjs');
const m = new Map();
const records = { get: async (k, id) => m.get(k + id),
  put: async (k, id, v) => { m.set(k + id, v); },
  list: async () => [] };
await openOwnOrder(records, ['en']);
const key = OWN.client + '/' + OWN.order;
console.log(JSON.stringify({ brief: m.get('social-facts' + key).brief,
  brand: m.get('social-brand' + key) }));`;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  '--input-type=module', '-e', code], { cwd: root, encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout) : null;

test('the order opened', () => { assert.equal(r.status, 0, r.stderr); });

test('audience, pain, offer and proof each carry their source', () => {
  const f = got.brief.facts;
  for (const k of ['audience', 'pain', 'offers', 'proof']) {
    assert.ok(f[k].length, k);
    assert.ok(f[k].every((x) => x.say && x.source), k);
  }
  assert.match(f.offers.map((x) => x.say).join(),
    /Insurance Brokers covers everything an insurance brokerage needs/);
  assert.ok(f.proof.some((x) => /real screen/.test(x.say)));
  // the old site's copy (other sectors, coming soon) is not a source
  assert.doesNotMatch(JSON.stringify(f), /source\.js|AI specialists/);
});

test('no website instruction reaches a social prompt', () => {
  const all = JSON.stringify(got.brief);
  assert.doesNotMatch(all, /footer|privacy|domain|contact form/i);
  assert.doesNotMatch(all, /Amendment/);
});

test('the design brand holds our wordmark and labelled screens', () => {
  assert.match(got.brand.wordmark.onDark, /<svg/);
  assert.ok(got.brand.screens.length > 0);
  // an Arabic label goes with an Arabic twin, never without one
  assert.ok(got.brand.screens.every((s) => s.label.en
    && Boolean(s.label.ar) === Boolean(s.fileAr)));
});
