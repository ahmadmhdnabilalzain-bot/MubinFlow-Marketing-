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
const ask = async (a) => (a.system.startsWith('Name')
  ? JSON.stringify(names.map((n) => ({ name: n,
    url: `https://${n}.example` })))
  : JSON.stringify([{ url: 'https://a.example', study: 'breakfast first' }]));

function rig(refused, texts = ['We are in Ras Al Khaimah']) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rivals-'));
  const asked = [];
  const o = { dir, list: { categories: [] }, ask,
    texts: async () => texts, askCity: async () => asked.push('city'),
    read: async (url) => {
      if (refused.some((n) => url.includes(`//${n}.`))) {
        throw new Error('robots.txt disallows this page');
      }
      return { title: url, markdown: 'menu, Ras Al Khaimah' };
    } };
  return { o, asked, file: () => JSON.parse(fs.readFileSync(
    path.join(dir, 'rivals.json'), 'utf8')) };
}

test('five opened rivals of the city are filed and read', async () => {
  const r = rig(['b']);
  const got = await briefWithRivals(BRIEF, r.o);
  assert.equal(got.city, 'Ras Al Khaimah');
  assert.deepEqual(got.rivals.list.map((x) => x.name),
    ['a', 'c', 'd', 'e', 'f']);
  assert.equal(got.rivals.note, '');
  assert.equal(r.file().notOpened.length, 1);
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

test('no city: asked, and the order goes on as before', async () => {
  const r = rig([], ['We sell coffee']);
  assert.deepEqual(await briefWithRivals(BRIEF, r.o), BRIEF);
  assert.deepEqual(r.asked, ['city']);
});

test('a city is read in Arabic too, and two cities settle none', () => {
  assert.equal(cityIn('مقهانا في رأس الخيمة'), 'Ras Al Khaimah');
  assert.equal(cityIn('Dubai and Sharjah'), null);
});
