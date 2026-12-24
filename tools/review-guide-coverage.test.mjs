// Review of LEDGER 5aw's coverage check: ways a bad record still passed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { allowedModels, faults, loadPending, loadRecords, ROOT }
  from './lib/guide-coverage.mjs';

const records = loadRecords(ROOT);
const run = (fn) => {
  const a = { root: ROOT, today: new Date('2026-12-24'),
    models: allowedModels(), pending: loadPending(ROOT),
    records: structuredClone(records) };
  fn(a);
  return faults(a).join('\n');
};
const wan = (a) => a.records.find((r) => r.model === 'happy_wan');

test('an empty record is not a coverage record', () => {
  const out = run((a) => Object.assign(wan(a),
    { listed: [], pages: [], guide: [] }));
  assert.match(out, /happy_wan: no page listed/);
  assert.match(out, /happy_wan: no guide file/);
});

test('every endpoint page of the road we call must be listed', () => {
  const gone = 'fal:alibaba/happy-wan/edit-video/llms.txt';
  const out = run((a) => {
    wan(a).listed = wan(a).listed.filter((u) => u !== gone);
    wan(a).pages = wan(a).pages.filter((p) => p.url !== gone);
  });
  assert.match(out, /happy-wan\/edit-video: endpoint page not listed/);
});

test('a read day in the future never counts as fresh', () => {
  const out = run((a) => { wan(a).pages[0].read = '2027-12-23'; });
  assert.match(out, /read 2027-12-23, a day not yet come/);
});

test('a page split over two files keeps its oldest reading', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-'));
  const dir = path.join(root, 'org', 'guide-coverage', 'x');
  fs.mkdirSync(dir, { recursive: true });
  const page = (read, sha256) => ({ pages: [{ url: 'u', read, sha256,
    advice: [] }] });
  const put = (name, v) => fs.writeFileSync(path.join(dir, name),
    JSON.stringify(v));
  put('index.json', { model: 'x', listed: ['u'], guide: [] });
  put('a.json', page('2026-12-23', 'a'.repeat(64)));
  put('b.json', page('2026-01-01', ''));
  const [{ pages: [got] }] = loadRecords(root);
  fs.rmSync(root, { recursive: true });
  assert.equal(got.read, '2026-01-01');
  assert.equal(got.sha256, '');
});
