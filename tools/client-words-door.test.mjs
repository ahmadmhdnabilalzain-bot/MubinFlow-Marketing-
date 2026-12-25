// The client's own words and the examples they like reach a seat through
// the one model door (LEDGER 5dp, 5dv), on a real metered call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { plantBrief } from './lib/brief-fixture.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';
import { gatedCommand, withUsage, writeCap } from './lib/usage.mjs';
import { orderAsk } from './lib/order-context.mjs';

const SITE = 'https://liked.example/';
const LIKE = 'the calm way it shows one loaf at a time';
const SAID = 'we open at five and the first tray is gone by six';
const CHANGE = 'please call the shop a bakehouse';

function orderOn(over = {}) {
  const root = tempDir('words-');
  const dir = path.join(root, 'internal', 'INT-w');
  fs.mkdirSync(dir, { recursive: true });
  plantBrief(root, 'o-words', { amendments: [{ date: '2026-12-01',
    said: CHANGE, by: 'client', changes: [] }] });
  const intake = path.join(root, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: {}, transcript:
    `**Client:** ${SAID}`, ...over.intake }));
  const file = path.join(root, 'order.json');
  const order = { ...JSON.parse(fs.readFileSync(file, 'utf8')),
    intake: { file: intake, kind: 'chat' }, ...over.order };
  fs.writeFileSync(file, JSON.stringify(order));
  writeCap(dir, 1);
  return { root, file };
}

/** All a seat of `role` is handed on one call of the order. */
async function handed({ root, file }, role) {
  let got = '';
  const run = (r) => gatedCommand({ provider: 'anthropic',
    model: 'claude-sonnet-5-6', estimateUsd: 0.01 }, async (k) => {
    got = `${k.text}\n${r.task}`;
    return { costUsd: 0.001, units: {}, requestId: 'r', text: 'ok' };
  });
  await withUsage({ job: 'INT-w', step: 'write', role, root,
    order: 'o-words', service: 'website' }, () =>
    orderAsk(run, file)({ task: 'Write the line.' }));
  return got;
}

const BENCH = [{ id: 'b1', url: SITE, like: LIKE, dir: null }];

for (const role of ['copywriter', 'web-developer', 'creative-director']) {
  test(`${role} is handed the client's own words and changes`, async () => {
    const got = await handed(orderOn(), role);
    assert.ok(got.includes(SAID), 'what the client said');
    assert.ok(got.includes(CHANGE), 'what the client changed');
  });

  test(`${role} is handed the examples the client likes`, async () => {
    for (const where of [{ order: { benchmarks: BENCH } },
      { intake: { benchmarks: [{ url: SITE, like: LIKE }] } }]) {
      const got = await handed(orderOn(where), role);
      assert.ok(got.includes(SITE) && got.includes(LIKE), 'the example');
      assert.match(got, /never copy/i);
    }
  });
}

test('an order with no example says nothing of examples', async () => {
  assert.doesNotMatch(await handed(orderOn(), 'copywriter'),
    /examples the client/i);
});
