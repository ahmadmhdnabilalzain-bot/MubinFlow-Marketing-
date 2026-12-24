// The social order studies the client's rivals in their own city
// (LEDGER 4er): stand-in strategist and page reader, no paid call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { briefWithRivals, cityIn } from './lib/social-city-rivals.mjs';

const BRIEF = { business: 'Harbour Cafe', sector: 'restaurants-and-cafes' };
const names = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
const ask = async () => JSON.stringify(
  [{ url: 'https://a.example', study: 'breakfast first' }]);
const places = names.map((n) => ({ id: `place-${n}`, name: `Maps ${n}`,
  website: `https://${n}.example` }));

function rig(refused, texts = ['We are in Ras Al Khaimah']) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rivals-'));
  const asked = [];
  const o = { dir, list: { categories: [] }, ask,
    texts: async () => texts, askCity: async () => asked.push('city'),
    find: async () => ({ places, note: '' }),
    read: async (url) => {
      if (refused.some((n) => url.includes(`//${n}.`))) {
        throw new Error('robots.txt disallows this page');
      }
      return { title: `Cafe ${url[8]}`, markdown:
        'Ras Al Khaimah. Call 07 222 3333.' };
    } };
  return { o, asked, file: () => JSON.parse(fs.readFileSync(
    path.join(dir, 'rivals.json'), 'utf8')) };
}

test('five opened rivals of the city are filed and read', async () => {
  const r = rig(['b']);
  const got = await briefWithRivals(BRIEF, r.o);
  assert.equal(got.city, 'Ras Al Khaimah');
  assert.deepEqual(got.rivals.list.map((x) => x.name),
    ['a', 'c', 'd', 'e', 'f'].map((n) => `Cafe ${n}`));
  assert.equal(got.rivals.note, '');
  assert.equal(r.file().notOpened.length, 1);
  // what the search gave is kept as the place id alone
  assert.doesNotMatch(JSON.stringify(r.file()), /Maps |example/);
});

test('fewer than five is said, none is invented', async () => {
  const r = rig(['c', 'd', 'e', 'f', 'g']);
  const got = await briefWithRivals(BRIEF, r.o);
  assert.equal(got.rivals.list.length, 2);
  assert.match(got.rivals.note, /only 2 of 5/);
});

test('a page that does not name the city is no rival there', async () => {
  const r = rig([]);
  r.o.read = async () => ({ title: 'Chain', markdown: 'Our Dubai cafes' });
  const got = await briefWithRivals(BRIEF, r.o);
  assert.equal(got.rivals.list.length, 0);
  assert.match(r.file().notOpened[0].why, /does not name Ras Al Khaimah/);
});

test('a place with no website is kept to look at, not dropped', async () => {
  const r = rig([]);
  r.o.find = async () => ({ places: [...places.slice(0, 2),
    { id: 'place-z', name: 'Maps z', website: null }], note: '' });
  const got = await briefWithRivals(BRIEF, r.o);
  assert.match(got.rivals.note, /1 more have no website/);
  assert.equal(r.file().toLook[0].placeId, 'place-z');
  assert.doesNotMatch(JSON.stringify(r.file()), /Maps /);
});

test('an error page is not an opened page', async () => {
  const r = rig([]);
  r.o.read = async () => ({ status: 405, title: 'x',
    markdown: 'Ras Al Khaimah' });
  const got = await briefWithRivals(BRIEF, r.o);
  assert.equal(got.rivals.list.length, 0);
  assert.match(r.file().notOpened[0].why, /answered 405/);
});

test('a review about a place is a source, never a rival', async () => {
  const r = rig([]);
  r.o.read = async () => ({ status: 200, title: 'A cafe in town',
    markdown: 'Ras Al Khaimah. As a coffee lover myself, I was there. '
      + 'Call 07 222 3333.' });
  const got = await briefWithRivals(BRIEF, r.o);
  assert.equal(got.rivals.list.length, 0);
  assert.match(r.file().sources[0].why, /review/);
});

test('the lookup is booked once; a refused one is not', async () => {
  const r = rig([]);
  const booked = [];
  r.o.book = (n) => booked.push(n);
  await briefWithRivals(BRIEF, r.o);
  assert.deepEqual(booked, [1]);
  const s = rig([]);
  s.o.book = r.o.book;
  s.o.env = { HTTPS_PROXY: 'http://p' };
  s.o.find = async () => ({ places: [],
    note: 'google maps: refused (HTTP 401)' });
  const got = await briefWithRivals(BRIEF, s.o);
  assert.deepEqual(booked, [1]);
  assert.match(got.rivals.note, /NODE_USE_ENV_PROXY=1/);
});

test('no city: asked, and the order goes on as before', async () => {
  const r = rig([], ['We sell coffee']);
  assert.deepEqual(await briefWithRivals(BRIEF, r.o), BRIEF);
  assert.deepEqual(r.asked, ['city']);
});

test('no local search, or a refused one: said, nothing filed', async () => {
  const refused = async () => ({ places: [], note: 'google maps: HTTP 403' });
  for (const find of [undefined, refused]) {
    const r = rig([]);
    r.o.find = find;
    const got = await briefWithRivals(BRIEF, r.o);
    assert.match(got.rivals.note, /local search/);
    assert.throws(() => r.file(), /ENOENT/);
  }
});

test('an answered empty search is filed, and not made twice', async () => {
  const r = rig([]);
  let calls = 0;
  r.o.find = async () => {
    calls += 1;
    return { places: [], note: 'x' };
  };
  await briefWithRivals(BRIEF, r.o);
  const got = await briefWithRivals(BRIEF, r.o);
  assert.match(got.rivals.note, /local search gave no business/);
  assert.deepEqual(r.file().rivals, []);
  assert.equal(calls, 1);
});

test('a city is read in Arabic too, and two cities settle none', () => {
  assert.equal(cityIn('مقهانا في رأس الخيمة'), 'Ras Al Khaimah');
  assert.equal(cityIn('Dubai and Sharjah'), null);
});
