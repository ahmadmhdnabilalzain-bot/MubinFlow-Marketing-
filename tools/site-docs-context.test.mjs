// Every website writer call reads the one order context (4px), first,
// the same bytes for every call, with the facts and no text twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seatJson } from './lib/site-seat.mjs';
import { orderContext } from './lib/order-context.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'site-ctx-'));
const SAID = 'Keep only the live products on every page of the site.';
const order = () => ({ client: 'demo-bakery', records: [],
  amendments: [{ date: '2026-12-18', by: 'Owner', said: SAID, changes: [] }] });
const FACTS = { client: 'Demo Bakery', amendments: [SAID] };

const run = async (ctx, step, task) => seatJson(ctx, { step,
  system: 's', task, facts: FACTS });

test('each call opens with the order context and the facts', async () => {
  const sent = [];
  const ctx = { cacheDir: tmp(), order: order(), seat: async (s) => {
    sent.push(s.message);
    return '{}';
  } };
  await run(ctx, 'a-en', 'Write page A.');
  await run(ctx, 'b-en', 'Write page B.');
  const shared = sent[0].slice(0, sent[0].indexOf('Write page A.'));
  assert.ok(shared.startsWith(orderContext(ctx.order)));
  assert.match(shared, /\[FACTS[\s\S]*Demo Bakery/);
  assert.ok(sent[1].startsWith(shared), 'the same first part');
  assert.equal(sent[0].split(SAID).length, 2, 'no text twice');
});

test('a grown order history does not pay the call again', async () => {
  let calls = 0;
  const ctx = { cacheDir: tmp(), order: order(), seat: async () => {
    calls += 1;
    return '{}';
  } };
  await run(ctx, 'a-en', 'Write page A.');
  ctx.order.records.push({ artifact: 'website-copy', version: 1 });
  await run(ctx, 'a-en', 'Write page A.');
  assert.equal(calls, 1);
});
