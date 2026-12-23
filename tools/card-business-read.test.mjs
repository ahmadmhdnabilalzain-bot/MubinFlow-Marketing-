// A card order has no concept council, so no earlier step makes its
// business read: the first step that needs it makes it (LEDGER 4jz,
// 4yg). Stand-in flow, nothing is called.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makePre } from './lib/website-order-port.mjs';

const SITE = ['website-brief', 'measurement-plan', 'arabic-brand-sheet',
  'website-copy'];

/** A flow whose `make business-read` files the read, and a card order. */
function cardOrder(change = {}) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'br-')),
    'order.json');
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const write = (o) => fs.writeFileSync(file, JSON.stringify(o));
  write({ ownerPick: { card: 'card-s-1' }, signed: SITE, ...change });
  const made = [];
  const flow = { main: async (argv) => {
    made.push(argv.slice(2, 3)[0]);
    write({ ...read(), businessRead: { file: 'read.md', version: 1,
      writtenBy: 'marketing-strategist', signedBy: 'account-manager' } });
  } };
  return { file, flow, made };
}

test('the pictures step makes the missing read, once', async () => {
  const { file, flow, made } = cardOrder();
  assert.equal(await makePre(flow, file, 'website-visuals', 'INT-x'), null);
  assert.equal(await makePre(flow, file, 'website-visuals', 'INT-x'), null);
  assert.deepEqual(made, ['business-read']);
});

test('a refused read stops the step', async () => {
  const { file } = cardOrder();
  const refused = { main: async () => { process.exitCode = 1; } };
  const out = await makePre(refused, file, 'website-visuals', 'INT-x');
  assert.deepEqual(out, { ok: false, code: 'failed',
    message: 'business-read was refused by the flow' });
});
