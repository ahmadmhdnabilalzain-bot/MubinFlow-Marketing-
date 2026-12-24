// The Places lookup of the rival study: its expected cost is said before
// it goes, and every lookup the service answered is booked.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { rivalDoors } from './lib/social-rival-doors.mjs';
import { studyRivals } from './lib/social-city-rivals.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const study = async (note) => {
  const seen = [];
  const doors = rivalDoors({ jobsRoot: os.tmpdir(), job: 'INT-review',
    order: 'o1', brief: {}, model: 'm', root: ROOT });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-rival-'));
  await studyRivals({ dir, list: { categories: [] }, sector: 'bakery',
    city: 'Dubai', expect: doors.expect && ((n) => {
      seen.push('expect');
      doors.expect(n);
    }),
    find: async () => {
      seen.push('find');
      return { places: [], note };
    },
    book: async () => seen.push('book') });
  return seen;
};
const TERMS = 'Google Maps content is for this run only';

test('a lookup says its expected cost before it goes', async () => {
  const said = [];
  const write = process.stderr.write;
  process.stderr.write = (s) => said.push(String(s)) > 0;
  let seen;
  try {
    seen = await study(TERMS);
  } finally {
    process.stderr.write = write;
  }
  assert.deepEqual(seen, ['expect', 'find', 'book']);
  assert.match(said.join(''), /expected up to USD 0\.0350/);
});

test('a billed answer with every place left out is booked', async () => {
  const seen = await study(`${TERMS}; google maps: 3 places left out `
    + '(no rating)');
  assert.ok(seen.includes('book'), seen.join(','));
});

test('a refused call is not booked', async () => {
  const seen = await study(`${TERMS}; google maps: HTTP 403`);
  assert.ok(!seen.includes('book'), seen.join(','));
});
