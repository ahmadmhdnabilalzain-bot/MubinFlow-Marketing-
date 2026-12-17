// HorizonX study part d2 (editors and tools pages, index i % 3 == 2 of
// lab/w-hx-d2/urls.txt): every URL has a row, every row a holder or a
// gap, every held file exists, no rival media is committed.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));

export const share = () => fs.readFileSync(path.join(root,
  'lab/w-hx-d2/urls.txt'), 'utf8').split('\n').filter(Boolean)
  .filter((_, i) => i % 3 === 2);

/** Problems found in rows against the share; [] when sound. */
export function checkRows(rows, urls, exists = (f) => fs.existsSync(
  path.join(root, f))) {
  const bad = [];
  const seen = new Map(rows.map((r) => [r.url, r]));
  for (const u of urls) if (!seen.has(u)) bad.push(`no row: ${u}`);
  for (const r of rows) {
    if (!urls.includes(r.url)) bad.push(`not in share: ${r.url}`);
    if (!r.ours?.length && !r.gap) bad.push(`no holder, no gap: ${r.url}`);
    for (const f of r.ours || []) {
      if (!exists(f)) bad.push(`missing file ${f}: ${r.url}`);
    }
    if (!r.capture?.notSeen && !r.capture?.files?.length) {
      bad.push(`no capture, no reason: ${r.url}`);
    }
  }
  return bad;
}

const rows = () => read('org/horizonx-catalogue/d2.json');
const has = (bad, s) => assert.ok(bad.some((b) => b.startsWith(s)),
  `${s} in ${bad}`);

test('d2: the share is one third of the sorted list', () => {
  const all = fs.readFileSync(path.join(root, 'lab/w-hx-d2/urls.txt'),
    'utf8').split('\n').filter(Boolean);
  assert.deepEqual(all, [...all].sort());
  assert.equal(share().length, Math.floor(all.length / 3)
    + (all.length % 3 === 2 ? 1 : 0));
});
test('d2: every url of the share has a sound row', () => {
  assert.deepEqual(checkRows(rows(), share()), []);
});
test('d2: a missing row, a bare row or a ghost file fails', () => {
  const urls = share();
  const r = structuredClone(rows());
  has(checkRows(r.slice(1), urls), 'no row');
  const c = structuredClone(r);
  c[0].ours = [];
  delete c[0].gap;
  has(checkRows(c, urls), 'no holder, no gap');
  const d = structuredClone(r);
  d[0].ours = ['packages/no-such/file.ts'];
  has(checkRows(d, urls), 'missing file');
  const e = structuredClone(r);
  e[0].capture = {};
  has(checkRows(e, urls), 'no capture, no reason');
  has(checkRows([...r, { ...r[0], url: 'https://x.test/' }], urls),
    'not in share');
});
test('d2: no rival picture or recording is tracked', () => {
  const files = execFileSync('git', ['ls-files', 'lab/w-hx-d2'],
    { cwd: root }).toString().split('\n');
  assert.deepEqual(files.filter((f) => /\.(png|webm|jpe?g|mp4)$/.test(f)),
    []);
});
