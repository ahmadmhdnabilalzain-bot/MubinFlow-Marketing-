// After "does not stand" the maker gets the manager's words whole AND the
// refused work. Every ruled road of the tools road is run under a planted
// ruling of 2,500 characters, and the prompt that reaches the maker's seat
// is read at the seat call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { planted, rows } from './lib/talk-rows.mjs';
import { ROADS, WAITING } from './lib/talk-returned-rows.mjs';
import { LONG } from './talk-probes/plant.mjs';

/** The text as a reader of the prompt has it, escapes undone. */
const plain = (s) => s.replace(/\\+n/g, ' ').replace(/\\+/g, '');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-returned-'));
const asked = rows().filter((id) => !WAITING[id]);

/** One road's prompts after the ruling, as its seats were sent them. */
async function road(id) {
  const file = path.join(dir, `${id}.jsonl`);
  process.env.TALK_PROMPTS = file;
  const run = planted(id, 'whole');
  delete process.env.TALK_PROMPTS;
  await run;
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n')
    .filter(Boolean).map((l) => JSON.parse(l)) : [];
}

const got = (async () => {
  const out = new Map();
  const queue = [...asked];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      out.set(id, await road(id));
    }
  }));
  return out;
})();

test('every road of the code is walked or waits for its branch', () => {
  assert.deepEqual(rows().filter((id) => !ROADS[id] && !WAITING[id]), []);
});

/** Why the maker's prompt of `id` misses something; '' where it does not. */
async function fault(id) {
  const { maker, work } = ROADS[id];
  const mine = (await got).get(id).map(plain).filter((p) => maker.test(p));
  if (!mine.length) return 'no prompt reached the maker\'s seat';
  const whole = mine.filter((p) => p.includes(LONG));
  if (!whole.length) return 'the ruling is not whole';
  const lost = work.filter((w) => !whole.some((p) => p.includes(plain(w))));
  return lost.length ? `the refused work is missing: ${lost.join(' | ')}`
    : '';
}

for (const id of asked.filter((x) => ROADS[x])) {
  test(`the maker of ${id} gets the ruling whole and the work`,
    { timeout: 900_000 }, async () => assert.equal(await fault(id), ''));
}
