// A website picture has one maker at the tools' doors (5cv): the paid
// gateway, the website maker, the preview renderer and the asset plan.
// Stand-ins only; nothing is paid.
import './lib/gate-testkit.mjs';
// an order file for the sector bar's door (5af)
import './lib/order-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { assetPlan } from './lib/assets-plan.mjs';
import { makeImage } from './lib/preview-image.mjs';
import { gatedFetch, readUsage, withUsage } from './lib/usage.mjs';
import { websiteCallReason } from './lib/website-picture-rule.mjs';
import { makersFor } from './lib/website-makers.mjs';

const real = globalThis.fetch;
const rule = { cap: 'none', until: 'order-finished', by: 'Ahmad',
  said: 'No cap until the order is finished.', date: '2026-12-19' };
let root, dir, sent;
beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'one-maker-'));
  dir = path.join(root, 'internal', 'INT-one');
  fs.mkdirSync(dir, { recursive: true });
  sent = 0;
  globalThis.fetch = async () => {
    sent += 1;
    return new Response(JSON.stringify({ request_id: 'q' }),
      { status: 200, headers: { 'content-type': 'application/json' } });
  };
});
afterEach(() => { globalThis.fetch = real; });

const OTHERS = ['meta/muse-image-2/edit',
  'blackforestlabs/flux-3.1/edit-image'];
const paid = (service, model) => withUsage({ job: 'INT-one', step: 's',
  role: 'r', root, spend: rule, service }, () => gatedFetch(
  `https://queue.fal.run/${model}`, { method: 'POST',
    body: JSON.stringify({ image_url: 'https://x.test/a.png' }) }));

test('the gateway sends no website picture to another maker', async () => {
  for (const model of OTHERS) {
    await assert.rejects(paid('website', model), /Nano Banana 3 only/);
  }
  assert.equal(sent, 0);
  assert.equal(readUsage(dir).length, 0);
  // Nano Banana 3 gets past this rule, to the next gate on the road
  await assert.rejects(paid('website', 'google/nano-banana-3/edit'),
    /sector bar/);
  await paid('social-content', OTHERS[0]);
  assert.equal(sent, 1);
});

test('the gateway\'s rule reads pictures only, of websites only', () => {
  assert.equal(websiteCallReason('website',
    'fal-ai/happy-wan/image-to-video'), null);
  assert.equal(websiteCallReason('website', 'claude-opus-5-6'), null);
  assert.equal(websiteCallReason(['website', 'social'], OTHERS[0]), null);
  assert.ok(websiteCallReason(['website'], OTHERS[0]));
});

test('the website maker refuses a named other model', async () => {
  const make = makersFor({})['website-visuals'];
  for (const model of ['muse_image_2', 'flux_3_1']) {
    const r = await make({ model, order: { records: [] },
      step: 'website-visuals', file: '/nowhere/order.json' });
    assert.equal(r.ok, false);
    assert.match(r.message, /Nano Banana 3 only/);
  }
});

test('the preview renderer and the asset plan refuse one', async () => {
  await assert.rejects(makeImage({ model: 'flux_3_1', prompt: 'x',
    refs: [] }, { run: async () => { throw new Error('paid'); } }),
  /Nano Banana 3 only/);
  const none = { copy: false, photos: true, logo: false };
  assert.throws(() => assetPlan(none, 'muse_image_2'),
    /Nano Banana 3 only/);
  assert.equal(assetPlan(none, 'nano_banana_3')[0].model,
    'nano_banana_3');
});
