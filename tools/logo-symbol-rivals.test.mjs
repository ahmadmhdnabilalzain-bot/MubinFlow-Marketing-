// A symbol is kept unlike the rivals' logos in the client's profile.
// Stand-in pictures and ports; nothing is paid.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { rivalPictures, withRivals } from './lib/logo-symbol-rivals.mjs';
import { makeSymbol } from './lib/logo-symbol-road.mjs';
import {
  shapePicture, standInGuide, standInIdea, standInSymbols,
} from './lib/logo-symbol-sample.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rivals-'));
const file = path.join(tmp, 'p.png');
fs.writeFileSync(file, shapePicture(3));
const doc = (name, more = {}) => ({ id: name, name, kind: 'file',
  ref: file, sha256: 'a'.repeat(64), at: '2026-12-20T00:00:00Z',
  order: '', service: 'logo-and-identity', ...more });
const dossier = (documents) => ({ client: 'cafe', version: 1,
  products: [], facts: [], approved: [], documents });
const records = (documents) => ({ put: async () => {},
  get: async (c) => (c === 'client-dossier' ? dossier(documents)
    : undefined) });
const symbols = () => standInSymbols(standInGuide(tmp));

test('only picture files named as a rival are read', async () => {
  const found = await rivalPictures(dossier([doc('rival-palm.png'),
    doc('menu.png'), doc('competitor list.pdf'),
    doc('competitor-old.png', { removedAt: '2026-12-21T00:00:00Z' })]));
  assert.deepEqual(found.map((f) => f.id), ['rival rival-palm.png']);
});

test('a symbol like a rival picture is refused', async () => {
  const profile = { client: 'cafe',
    records: records([doc('rival-palm.png')]) };
  const ports = await withRivals(symbols(), profile);
  const same = await makeSymbol(standInIdea(3), { sector: 'hospitality',
    ports });
  assert.equal(same.ok, false);
  assert.match(same.faults.join(), /looks like rival rival-palm\.png/);
  const other = await makeSymbol(standInIdea(1), { sector: 'hospitality',
    ports });
  assert.equal(other.ok, true, other.faults?.join());
});

test('a rival picture that cannot be read stops it', async () => {
  const gone = dossier([doc('rival.png', { ref: path.join(tmp, 'no.png') })]);
  await assert.rejects(rivalPictures(gone), /ENOENT/);
});
