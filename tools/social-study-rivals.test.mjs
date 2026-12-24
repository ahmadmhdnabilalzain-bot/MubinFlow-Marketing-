// The study step picks the rivals by the client's city (pickRivals), so
// it is not left to memory. A stand-in browser stops before any reading.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main } from './social-study.mjs';

const stop = async () => { throw new Error('stand-in: no browser'); };
const run = async (extra) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'study-'));
  await assert.rejects(main(['--ig', 'h', '--out', out, ...extra],
    undefined, stop), /stand-in/);
  return JSON.parse(fs.readFileSync(path.join(out, 'rivals.json'), 'utf8'));
};

test('a city with a list files its five accounts', async () => {
  const got = await run(['--category', 'legal-services', '--city',
    'Sharjah']);
  assert.equal(got.accounts.length, 5);
  assert.equal(got.city, 'Sharjah');
});

test('a city with no list hands the seat the search', async () => {
  const got = await run(['--category', 'restaurants-and-cafes', '--city',
    'Fujairah']);
  assert.equal(got.note, 'no entry for this city yet');
  assert.deepEqual(got.accounts, []);
  assert.match(got.task, /open five .* in Fujairah/);
  assert.match(got.task, /never invent/i);
});

test('a study with no sector or city is refused', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'study-'));
  await assert.rejects(main(['--ig', 'h', '--out', out], undefined, stop),
    /--category and --city/);
});
