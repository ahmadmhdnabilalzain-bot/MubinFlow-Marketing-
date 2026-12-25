// What the owner said is never deleted (LEDGER 5dm, 5do): the
// screenshots of the owner's products and the study of the 53 websites,
// plus the folders held until the owner is asked. The list is
// org/kept-by-owner.json. The planted deletions must be caught.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const LIST = read('org/kept-by-owner.json');
const BAR = read('org/sector-bar.json');

const paths = (group) => Object.entries(group)
  .flatMap(([dir, names]) => names.map((n) => `${dir}/${n}`));
const size = (f) => fs.existsSync(f) ? fs.statSync(f).size : 0;
const count = (dir) => !fs.existsSync(dir) ? 0
  : fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => !e.isDirectory()).length;

/** One line per kept thing that is missing, empty or thinned. */
function faults(root, list) {
  const files = [...paths(list.screens), ...paths(list.study)];
  const gone = files.filter((f) => !size(path.join(root, f)))
    .map((f) => `${f}: missing or empty`);
  const thin = Object.entries(list.folders)
    .filter(([d, n]) => count(path.join(root, d)) < n)
    .map(([d, n]) => `${d}: fewer than ${n} files`);
  return [...gone, ...thin];
}

test('5dm: every kept file and folder stands', () => {
  assert.deepEqual(faults(ROOT, LIST), []);
});

test('5dm: the list itself is not thinned', () => {
  const study = new Set(paths(LIST.study));
  const sites = BAR.sectors.flatMap((s) => s.references);
  assert.ok(paths(LIST.screens).length >= 186);
  assert.ok(sites.length >= 53);
  const need = ['org/sector-bar.json', 'docs/handover/2026-12-23-study.md',
    ...BAR.sectors.map((s) => s.guide), ...sites.map((r) => r.study)];
  assert.deepEqual(need.filter((f) => !study.has(f)), []);
  assert.deepEqual(Object.keys(LIST.folders).sort(),
    ['jobs/mubinflow-ae-site', 'lab/w-site-mubinflow']);
});

test('5dm: a planted deletion, emptying or thinning is caught', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-'));
  const put = (f, text) => {
    fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true });
    fs.writeFileSync(path.join(tmp, f), text);
  };
  const list = { screens: { s: ['a.png', 'b.png'] },
    study: { t: ['c.md'] }, folders: { j: 2 } };
  for (const f of ['s/a.png', 's/b.png', 't/c.md', 'j/1', 'j/deep/2']) {
    put(f, 'x');
  }
  assert.deepEqual(faults(tmp, list), []);
  fs.rmSync(path.join(tmp, 's/a.png'));
  put('t/c.md', '');
  fs.rmSync(path.join(tmp, 'j/1'));
  assert.deepEqual(faults(tmp, list), ['s/a.png: missing or empty',
    't/c.md: missing or empty', 'j: fewer than 2 files']);
  fs.rmSync(tmp, { recursive: true, force: true });
});
