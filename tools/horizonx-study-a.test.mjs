// Part a of the HorizonX study: every URL in sitemap-products-sounds
// has a row; every row holds a real file of ours or a gap.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { kindOf, rowFor } from '../lab/w-hx-a/build-catalogue.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8');
const rows = () => JSON.parse(read('org/horizonx-catalogue/a.json'));
const listed = () => read('lab/w-hx-a/explore-a.txt').split('\n')
  .filter(Boolean).map((u) => new URL(u).pathname);

export function problems(rs, urls, exists = fs.existsSync) {
  const out = [];
  const have = new Set(rs.map((r) => r.url));
  for (const u of urls) if (!have.has(u)) out.push(`no row: ${u}`);
  for (const r of rs) {
    if (!r.ours && !r.gap) out.push(`neither ours nor gap: ${r.url}`);
    for (const f of r.ours ?? []) {
      if (!exists(new URL(`../${f}`, import.meta.url))) {
        out.push(`missing file ${f}`);
      }
    }
    if (!r.capture?.notSeen && !r.heard?.seconds && !r.heard?.unreadable) {
      out.push(`not measured: ${r.url}`);
    }
    if (!r.capture?.notSeen && !r.capture?.audio) {
      out.push(`no capture or reason: ${r.url}`);
    }
  }
  return out;
}

test('the sounds sitemap has 4853 URLs, all with rows', () => {
  const urls = listed();
  assert.equal(urls.length, 4853);
  assert.deepEqual(problems(rows(), urls), []);
});

test('a missing row, bad holder or empty capture is found', () => {
  const rs = rows().slice(0, 3);
  assert.equal(problems(rs, [rs[0].url, '/explore/zzz']).length, 1);
  const { ours, ...bare } = rs[0];
  assert.equal(problems([bare], [bare.url]).length, 1);
  assert.equal(problems([{ ...rs[0], ours: ['nope/x.ts'] }],
    [rs[0].url]).length, 1);
  const none = { ...rs[0], capture: {} };
  assert.equal(problems([none], [none.url]).length, 1);
});

test('an unmeasured row is found, an unreadable preview is kept', () => {
  const r = rows().find((x) => x.heard?.unreadable);
  assert.ok(r, 'unreadable previews are recorded');
  assert.deepEqual(problems([r], [r.url]), []);
  assert.equal(problems([{ ...r, heard: null }], [r.url]).length, 1);
});

test('kinds follow the slug', () => {
  assert.equal(kindOf('low-dwarf-laugh-01-voice'), 'voice');
  assert.equal(kindOf('8-bit-jingle-01'), 'music');
  assert.equal(kindOf('birds-ambience-loop'), 'ambience');
  assert.equal(rowFor({ url: 'https://horizonx.so/explore/x-voice',
    notSeen: 'HTTP 403' }).gap.unit, 'w-hx-a retry');
});
