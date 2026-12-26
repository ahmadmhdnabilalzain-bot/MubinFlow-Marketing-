// LEDGER 5bc: real attempts, each the forbidden thing into the real
// tool. No paid request is sent.
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { ts, answered } from './lib/owner-noes-kit.mjs';
import { premake } from './lib/pre-make.mjs';
import { servicesProblems, wiringProblems }
  from './lib/no-email-marketing.mjs';
import { payHolds, CONCEPT_STEPS } from './lib/pay-first.mjs';
import { assertJudgingOpen } from './lib/judging-hold.mjs';
import { droppedServiceUses, productFiles }
  from './lib/owner-noes-services.mjs';
import { whatsappProblems } from './lib/no-whatsapp-marketing.mjs';
import { runtimeProblems } from './lib/claude-only.mjs';
import { loadFiles } from './lib/no-email-marketing.mjs';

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

test('no 5ap: Remotion in a client site or in our own packages', async () => {
  const a = await ts('packages/site-workspace/src/allowlist.ts');
  for (const name of ['remotion', '@remotion/player', 'lenis']) {
    assert.throws(() => a.checkPackage({ name, version: '4.0.0' }),
      /never used/);
  }
  const manifests = execFileSync('git', ['ls-files', '*package.json'],
    { encoding: 'utf8' }).split('\n').filter(Boolean);
  const names = (re, files) => files.filter((f) =>
    re.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(names(/"(@remotion\/|remotion")/, manifests), []);
  // Lenis: the workspace's packages and apps
  assert.deepEqual(names(/"lenis"/,
    manifests.filter((f) => /^(packages|apps)\//.test(f))), []);
  const code = execFileSync('git', ['ls-files', 'packages/*.ts'],
    { encoding: 'utf8' }).split('\n').filter((f) => f && fs.existsSync(f));
  assert.deepEqual(code.filter((f) => /(from|import\()\s*["']lenis["']/
    .test(fs.readFileSync(f, 'utf8'))), []);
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
  assert.ok(d.shutOut(
    `https://elements.env${'ato'}.com/graphic-templates`));
});

test('no 4ho: a step that sends WhatsApp marketing', () => {
  assert.equal(whatsappProblems({ 'apps/web/src/blast.ts':
    'await whatsapp.sendTemplate(cap, client, account, input);' }).length, 1);
  assert.deepEqual(whatsappProblems(loadFiles()), []);
});

test('no 4yr: a seat on a 5.5 model', () => {
  for (const m of ['claude-sonnet-5-5', 'claude-opus-5-5']) {
    assert.match(runtimeProblems({ models: { copywriter: m } }).join(),
      /5\.5 takes no new run/);
  }
});

test('no 4ti: a connection to Figma or ChatGPT', () => {
  assert.equal(droppedServiceUses({
    'packages/a/src/x.ts': "fetch('https://api.figma.com/v1/files')",
    'packages/b/src/y.ts': "import OpenAI from 'openai';",
  }).length, 2);
});

test('no 4qs: a part payment marks the order paid', async () => {
  const { marketingEventEffect } = await ts(
    'packages/engine/src/marketing/billing-rules.ts');
  assert.equal(marketingEventEffect({ kind: 'charge.succeeded',
    stored: 'pending', provider: 'succeeded', sameAmount: false }).effect,
  'mismatch');
});

const REMOVED = ['email-and-messaging', 'email-marketing', 'conversion',
  'whatsapp-marketing', 'influencer', 'ugc', 'photography', 'videography',
  'out-of-home', 'app-marketing', 'clv', 'mix-model', 'proposal'];

test('no 5di: a removed id is no service, price set or not', async () => {
  const price = await ts('packages/engine/src/marketing/proposal-price.ts');
  const product = await ts('packages/contract/src/marketing-product.ts');
  for (const id of REMOVED) {
    assert.ok(!product.MarketingServiceId.safeParse(id).success, id);
    for (const practice of [false, true]) {
      const a = price.marketingFixedPriceFils(id, practice);
      assert.equal(answered(`price ${id}`, a.code), 'not-a-service');
    }
    assert.equal(price.marketingCheckFixedLine(id, 100).code,
      'not-a-service');
  }
  // a real item with no price yet is told apart
  assert.equal(price.marketingFixedPriceFils('website').code, 'no-price');
});
