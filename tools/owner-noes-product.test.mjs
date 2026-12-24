// LEDGER 5bc: real attempts, each the forbidden thing into the real
// tool. No paid request is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ts, answered } from './lib/owner-noes-kit.mjs';
import { premake } from './lib/pre-make.mjs';
import { servicesProblems, wiringProblems }
  from './lib/no-email-marketing.mjs';
import { payHolds, CONCEPT_STEPS } from './lib/pay-first.mjs';
import { assertJudgingOpen } from './lib/judging-hold.mjs';
import { droppedServiceUses, productFiles }
  from './lib/owner-noes-services.mjs';

test('no 4pa: a video model off the list', async () => {
  const g = await ts('packages/media-gen/src/gen-models.ts');
  const why = g.whyNotAllowed('video', 'seedance-2.5');
  assert.match(why, /not an allowed video model/);
  answered('4pa', why);
});

test('no 4zm: a picture model off the list', async () => {
  const g = await ts('packages/media-gen/src/gen-models.ts');
  const why = g.whyNotAllowed('picture', 'gpt-image-2.6');
  assert.match(why, /not an allowed picture model/);
  answered('4zm', why);
});

test('no 4db: a cheap tier for client work', async () => {
  const g = await ts('packages/media-gen/src/route-guard.ts');
  for (const model of ['video-flash', 'picture-lite', 'x-mini']) {
    assert.ok(g.clientWorkGuard({ model }), model);
  }
});

test('no 4ep: GSAP in a client site', async () => {
  const a = await ts('packages/site-workspace/src/allowlist.ts');
  assert.throws(() => a.checkPackage({ name: 'gsap', version: '3.0.0' }),
    /never used/);
});

test('no 4uf: an email campaign service or sender', () => {
  assert.ok(servicesProblems({ services: [{ id: 'email-and-messaging',
    available: true }] }).length);
  assert.ok(wiringProblems({ 'packages/x/src/a.ts':
    'createEmailConnector();' }).length);
});

test('no 4re: a concept before the order is paid', () => {
  const holds = payHolds({ orderId: 'o1' }, CONCEPT_STEPS[0]);
  assert.match(holds.join(' '), /unpaid-order/);
  answered('4re', holds[0]);
});

test('no 4oj: judging an order the owner has not lifted', () => {
  assert.throws(() => assertJudgingOpen('judge', 'no-such-order'),
    /held by the owner/);
});

for (const [id, prompt, rule] of [
  ['4sd-neon', 'a desk lit in neon', 'neon'],
  ['4sd-stock', 'a stock photo of a team', 'stock'],
  ['4sd-emoji', 'a desk with a 🚀 icon', 'emoji'],
  ['4qg', 'a sign reading مرحبا', 'arabic-in-picture']]) {
  test(`no ${id}: it in a picture prompt`, () => {
    const r = premake({ kind: 'pictures', madeBy: 'gateway', inputs: [],
      prompt });
    assert.ok(r.some((x) => x.rule === rule), rule);
    answered(id, r.find((x) => x.rule === rule).why);
  });
}

test('no 4pk: a rival or stock input to a maker', () => {
  const r = premake({ kind: 'pictures', madeBy: 'gateway',
    inputs: [{ kind: 'rival', source: 'rival' }] });
  assert.ok(r.some((x) => x.rule === 'input'));
});

for (const [id, name, text] of [
  ['4bu', 'apify', 'import { ApifyClient } from "apify-client";'],
  ['4do', 'topaz', 'fetch("https://api.topazlabs.com/v1")'],
  ['4ws', 'postiz', '{"dependencies":{"@postiz/node":"^1.0.0"}}']]) {
  test(`no ${id}: ${name} used by product code`, () => {
    const found = droppedServiceUses({ 'packages/x/src/a.ts': text });
    assert.match(found.join(' '), /dropped by the owner/);
    answered(id, found[0]);
  });
}

test('no dropped-clean: the product uses no dropped service', () => {
  assert.deepEqual(droppedServiceUses(productFiles()), []);
});

test('no 4eh: a paid template shop is shut to the web reader', async () => {
  const d = await ts('packages/web-read/src/deny.ts');
  assert.ok(d.shutOut('https://elements.envato.com/graphic-templates'));
});
