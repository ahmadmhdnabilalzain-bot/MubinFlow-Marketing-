// am-28 and am-29: the family names and weights a concept's type names.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { familiesOfConcept, knownFamilies } from './lib/preview-preflight.mjs';
import { googleFamilyList } from './lib/preview-families.mjs';
import { weightsOf } from './lib/preview-google.mjs';

const LIST = ['Amiri', 'IBM Plex Sans Arabic', 'IBM Plex Sans',
  'Instrument Serif', 'Cormorant Garamond', 'Inter', 'Noto Sans Arabic',
  'Space Grotesk', 'Noto Kufi Arabic', 'IBM Plex Mono', 'DM Serif Display',
  'DM Serif', 'Markazi Text', 'Playfair Display', 'Playfair',
  'Noto Naskh Arabic'];
const of = (families) => familiesOfConcept({ type: { families } }, LIST);

test('am-28: the five real type lines give exactly their families', () => {
  assert.deepEqual(of('Arabic: Amiri display, IBM Plex Sans Arabic text; '
    + 'Latin: Instrument Serif display, IBM Plex Sans text'), ['Amiri',
    'IBM Plex Sans Arabic', 'Instrument Serif', 'IBM Plex Sans']);
  assert.deepEqual(of('Display: Cormorant Garamond light with italic '
    + 'accents, with Amiri for Arabic. Text: Inter with Noto Sans Arabic.'),
  ['Cormorant Garamond', 'Amiri', 'Inter', 'Noto Sans Arabic']);
  assert.deepEqual(of('Display: Space Grotesk with Noto Kufi Arabic. Text: '
    + 'Inter with IBM Plex Sans Arabic. Mono: IBM Plex Mono, Latin labels '
    + 'only.'), ['Space Grotesk', 'Noto Kufi Arabic', 'Inter',
    'IBM Plex Sans Arabic', 'IBM Plex Mono']);
  assert.deepEqual(of('Display: DM Serif Display with Markazi Text for '
    + 'Arabic.'), ['DM Serif Display', 'Markazi Text']);
  assert.deepEqual(of('Display: Playfair Display with Noto Naskh Arabic.'),
  ['Playfair Display', 'Noto Naskh Arabic']);
});

test('am-28: a failed family-list fetch is told, never ready', async () => {
  const cache = fs.mkdtempSync(path.join(os.tmpdir(), 'fam-'));
  const down = async () => ({ status: 503, body: Buffer.from('') });
  const k = await knownFamilies(cache, { fetchFont: down });
  assert.match(k.error, /family list could not be fetched/);
  assert.deepEqual(k.names, []);
  await assert.rejects(googleFamilyList(cache, down), /answer 503/);
});

test('am-28: the family list is fetched once and cached', async () => {
  const cache = fs.mkdtempSync(path.join(os.tmpdir(), 'fam-'));
  let n = 0;
  const ok = async () => { n += 1; return { status: 200, body: Buffer.from(
    `)]}'\n${JSON.stringify({ familyMetadataList: LIST.map((family) => (
      { family })) })}`) }; };
  assert.deepEqual(await googleFamilyList(cache, ok), LIST);
  assert.deepEqual(await googleFamilyList(cache, ok), LIST);
  assert.equal(n, 1);
});

test('am-29: a weight is only one the text names as a weight', () => {
  const w = (scale, families = '') => weightsOf({ type: { scale,
    families } });
  assert.deepEqual(w('Latin headline 96/100; Arabic lh 1.3'), [400, 700]);
  assert.deepEqual(w('', 'Display: Cormorant Garamond light with italic '
    + 'accents'), [300, 400, 700]);
  assert.deepEqual(w('headline weight 600'), [400, 600, 700]);
  assert.deepEqual(w('112/108, 300 weight'), [300, 400, 700]);
});
