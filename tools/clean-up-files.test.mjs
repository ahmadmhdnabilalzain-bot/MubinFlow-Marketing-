// The owner's clean-up (LEDGER 5dm, 5ee): nothing the list holds comes
// back, by path or by content, and no new file that nothing names stays.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALLOW, ROOT, inPieces, listed, reader, tracked, unnamed,
} from './unused-files.mjs';

import { LIST, plan, rows, staged } from './clean-up-apply.mjs';

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/** What of the list stands again; `same` may hold a listed content. */
function back(list, files, same) {
  const paths = new Set(list.map((r) => r.file));
  const ids = new Set(list.map((r) => r.id));
  const free = new Set(same);
  return files.filter((f) => paths.has(f.file)
    || (ids.has(f.id) && !free.has(f.file))).map((f) => f.file);
}

test('5ee: nothing the clean-up removed stands again', () => {
  const list = rows(read(LIST));
  assert.ok(list.length > 9000, `only ${list.length} rows read`);
  const same = listed(read('org/clean-up-same.json'));
  assert.deepEqual(back(list, staged(ROOT), same).slice(0, 20), []);
});

test('5ee: a planted return by path or by content is caught', () => {
  const list = rows('a/old.txt | why | searched | 1 | aaaa');
  const files = [{ file: 'a/old.txt', id: 'bbbb' },
    { file: 'b/renamed.txt', id: 'aaaa' }, { file: 'ok', id: 'aaaa' },
    { file: 'new', id: 'cccc' }];
  assert.deepEqual(back(list, files, ['ok']),
    ['a/old.txt', 'b/renamed.txt']);
});

test('5ee: no new file that nothing names', () => {
  const allow = new Set(listed(read(ALLOW)));
  const found = unnamed(tracked(ROOT), reader(ROOT))
    .filter((f) => !allow.has(f));
  assert.deepEqual(found.slice(0, 20), [], 'name it where it is used, '
    + 'or delete it');
});

test('5ee: a planted unnamed file is caught', () => {
  const pages = { 'tools/a.mjs': "read('docs/x/used.txt')",
    'docs/plan/note.md': 'see docs/x/only-a-note.txt' };
  const files = [...Object.keys(pages), 'docs/x/used.txt',
    'docs/x/only-a-note.txt'];
  const found = unnamed(files, (f) => pages[f] ?? '');
  assert.deepEqual(found,
    ['docs/plan/note.md', 'docs/x/only-a-note.txt']);
});

test('5ee: a long path is listed in pieces and read back whole', () => {
  const paths = ['a', `docs/${'word-'.repeat(40)}.md`];
  const text = inPieces(paths);
  assert.deepEqual(text.split('\n').filter((l) => l.length > 80), []);
  assert.deepEqual(listed(text), paths);
});

test('5ee: the command removes what is listed, never a changed file', () => {
  const list = rows(['a | w | s | 1 | aaaa', 'b | w | s | 1 | bbbb',
    'gone | w | s | 1 | cccc'].join('\n'));
  const files = [{ file: 'a', id: 'aaaa' }, { file: 'b', id: 'other' },
    { file: 'kept', id: 'aaaa' }];
  assert.deepEqual(plan(list, files), { remove: ['a'], changed: ['b'] });
});

test('5ee: a paper of the owner is kept even when it is listed', () => {
  const file = 'docs/owner/letters-to-vendors.md';
  const list = rows(`${file} | w | s | 1 | aaaa`);
  assert.deepEqual(plan(list, [{ file, id: 'aaaa' }]),
    { remove: [], changed: [] });
});
