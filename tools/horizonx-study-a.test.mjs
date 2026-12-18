// Part a of the HorizonX study: every sound URL and every non-sound
// URL of the first half of the sorted /explore list (up to
// low-dwarf-upset-04-voice) has a row; every row holds a real file of
// ours or a gap, is measured, and has a full page capture or a reason.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { kindOf, rowFor } from '../lab/w-hx-a/build-catalogue.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8');
const rows = () => JSON.parse(read('org/horizonx-catalogue/a.json'));
const listed = () => ['sitemap-sounds', 'nonsound-list'].flatMap(
  (f) => read(`lab/w-hx-a/${f}.txt`).split('\n').filter(Boolean)
    .map((u) => new URL(u).pathname));

const pageKind = (r) => ['category page', 'index'].includes(r.kind);
const measured = (r) => r.family === 'sound'
  ? r.heard?.seconds || r.heard?.unreadable
  : r.heard?.images > 0 || pageKind(r);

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
    if (r.family !== 'sound' && !r.capture?.page && !r.capture?.notSeen) {
      out.push(`no page capture or reason: ${r.url}`);
    }
    if (!r.capture?.notSeen && !measured(r)) {
      out.push(`not measured or captured: ${r.url}`);
    }
    if (!r.capture?.notSeen && !r.capture?.audio && !r.capture?.images
      && !pageKind(r)) {
      out.push(`no capture or reason: ${r.url}`);
    }
  }
  return out;
}

test('the study has 5599 URLs, all with rows', () => {
  const urls = listed();
  assert.equal(urls.length, 5599);
  assert.deepEqual(problems(rows(), urls), []);
});

test('a missing row, bad holder or empty capture is found', () => {
  const rs = rows().filter((r) => r.family === 'sound').slice(0, 3);
  assert.equal(problems(rs, [rs[0].url, '/explore/zzz']).length, 1);
  const { ours, ...bare } = rs[0];
  assert.equal(problems([bare], [bare.url]).length, 1);
  assert.equal(problems([{ ...rs[0], ours: ['nope/x.ts'] }],
    [rs[0].url]).length, 1);
  const none = { ...rs[0], capture: {} };
  assert.equal(problems([none], [none.url]).length, 1);
});

test('an unmeasured row is found, an unreadable preview is kept', () => {
  const base = rows().find((x) => x.family === 'sound');
  const r = { ...base, heard: { unreadable: true, seconds: 0.05 } };
  assert.deepEqual(problems([r], [r.url]), []);
  assert.equal(problems([{ ...r, heard: null }], [r.url]).length, 1);
});

test('a non-sound row needs pictures or clips, or is an index', () => {
  const r = rows().find((x) => x.family === 'shader');
  assert.ok(r.heard.images > 0);
  assert.deepEqual(problems([r], [r.url]), []);
  const bad = { ...r, heard: { clips: [], images: 0 } };
  assert.equal(problems([bad], [r.url]).length, 1);
  const idx = rows().find((x) => x.kind === 'category page');
  assert.deepEqual(problems([idx], [idx.url]), []);
});

test('kinds follow the slug', () => {
  assert.equal(kindOf('low-dwarf-laugh-01-voice'), 'voice');
  assert.equal(kindOf('8-bit-jingle-01'), 'music');
  assert.equal(kindOf('birds-ambience-loop'), 'ambience');
  assert.equal(rowFor({ url: 'https://horizonx.so/explore/x-voice',
    notSeen: 'HTTP 403' }).gap.unit, 'w-hx-a retry');
});
