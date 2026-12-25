// The app's talks: a seat that gives no usable word is asked twice for
// real, then the order holds with one row for the Account Manager, and a
// rerun buys nothing (LEDGER 4k).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { lookSeats } from './lib/app-look/review.mjs';
import { newOrder } from './lib/app-look/order.mjs';
import { contextOf } from './lib/app-look/seat.mjs';
import { HOLDS, mendTalk } from './lib/talk-seats.mjs';

const FOUND = ['The logo is cut off', 'Arabic runs the wrong way'];
const SHORT = '1. The logo still loses its edge.';
const BOTH = `${SHORT}\n2. The Arabic still reads backwards.`;

function world(noes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-held-'));
  const file = path.join(dir, 'order.json');
  newOrder(file);
  const asked = [];
  const ask = async ({ task, model }) => {
    let text = 'I mended both.';
    if (task.includes(HOLDS)) {
      asked.push(task);
      text = noes.shift() ?? SHORT;
    } else if (task.includes('"settled"')) {
      text = JSON.stringify({ settled: true, words: 'Both are mended.' });
    }
    return { text, costUsd: 0, model };
  };
  const ctx = contextOf(file, JSON.parse(fs.readFileSync(file)), { ask });
  const talks = [];
  let looks = 0;
  const run = () => mendTalk(talks, { id: 'J1/x', channel: 'app-look',
    opener: 'creative-director', answerer: 'graphic-designer',
    points: FOUND, look: async () => (looks++ ? [] : FOUND),
    remake: async () => ({}), up: lookSeats(ctx, async () => [
      { name: 'page.png', bytes: Buffer.from('x') }]) });
  const rows = () => {
    const f = path.join(dir, 'people', 'held.json');
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : [];
  };
  return { run, asked, talks, rows };
}

test('a short no is asked again for real, not replayed', async () => {
  const w = world([SHORT, BOTH]);
  await w.run();
  assert.equal(w.asked.length, 2);
  assert.ok(w.talks[0].turns.some((t) => t.text === BOTH));
  assert.deepEqual(w.rows(), []);
});

test('two short answers hold the order for the Account Manager',
  async () => {
    const w = world([SHORT, SHORT]);
    const e = await w.run().catch((x) => x);
    assert.equal(e.held?.to, 'account-manager', e.message);
    assert.equal(w.asked.length, 2);
    assert.equal(w.rows().length, 1);
    assert.match(w.rows()[0].why, /every point/);
    const again = await w.run().catch((x) => x);
    assert.equal(again.held?.to, 'account-manager', again.message);
    assert.equal(w.asked.length, 2, 'a rerun bought another answer');
    assert.equal(w.rows().length, 1);
  });
