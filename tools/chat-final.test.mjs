// A reply that keeps changing under its checks is held after two more
// rounds, with a row; one that settles is let through.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { lastChecks } from './lib/chat-final.mjs';

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'chat-final-'));
const book = (at) => ({ dir: at, tag: 'demo', order: 'demo-order',
  save: async () => {}, talks: [{ id: 'demo/reply', channel: 'chat-reply',
    asker: 'account-manager', to: 'client-onboarding', question: 'x',
    state: 'confirmed', turns: [] }] });

test('two rounds of mends settle and pass', async () => {
  let words = 0;
  const b = book(dir());
  await lastChecks({ text: () => words, book: b, ctx: {},
    checks: [async () => { if (words < 2) words += 1; }] });
  assert.equal(words, 2);
});

test('a third mend holds the reply with a row', async () => {
  let words = 0;
  const b = book(dir());
  await assert.rejects(lastChecks({ text: () => words, book: b, ctx: {},
    checks: [async () => { words += 1; }] }), /nothing is sent/);
  assert.equal(words, 3);
  assert.equal(b.talks[0].turns.at(-1).stays, true);
  assert.ok(fs.existsSync(path.join(b.dir, 'held.json')));
});
