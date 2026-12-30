// What the owner said goes is gone (LEDGER 5dm, 5do): no file in a named
// folder, no file with a deleted picture, film or log's content under any
// name, and no named word, unless org/gone-by-owner.json lists the file
// with its reason. GONE_ROOT=<checkout> counts another tree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = process.env.GONE_ROOT || HERE;
const read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const LIST = read('org/gone-by-owner.json');

const git = (args) => {
  const r = spawnSync('git', ['-C', ROOT, ...args],
    { encoding: 'utf8', maxBuffer: 1e9 });
  if (r.status > 1 || r.error) throw r.error ?? new Error(r.stderr);
  return r.stdout.split('\0').filter(Boolean);
};
const tracked = () => git(['ls-files', '-s', '-z']).map((l) => {
  const [meta, file] = l.split('\t');
  return { id: meta.split(' ')[1].slice(0, 16), file };
});
const wordFiles = (word) =>
  git(['grep', '-I', '-i', '-F', '-l', '-z', '-e', word]);

/** One line per trace of a named thing: path, content or word. */
export function faults(thing, files, find, always) {
  // a long path is listed in pieces
  const listed = Object.values(thing.kept).flat(1)
    .map((f) => [f].flat().join(''));
  const free = new Set([...always, ...listed]);
  const ids = new Set(thing.ids.join(' ').split(' ').filter(Boolean));
  const out = [];
  for (const { id, file } of files) {
    if (free.has(file)) continue;
    if (thing.paths.some((p) => file.startsWith(p))) {
      out.push(`path: ${file}`);
    } else if (ids.has(id)) out.push(`content: ${file}`);
  }
  for (const word of thing.words) {
    for (const file of find(word)) {
      if (!free.has(file)) out.push(`word ${word}: ${file}`);
    }
  }
  return out;
}

const FILES = tracked();
for (const thing of LIST.things) {
  // "pending" names the join that removes a thing: it shows, not fails
  const opts = { todo: thing.pending };
  test(`5do: nothing left of ${thing.name}`, opts, (t) => {
    const found = faults(thing, FILES, wordFiles, LIST.always);
    t.diagnostic(`${thing.name}: ${found.length} traces`);
    assert.deepEqual(found.slice(0, 20), []);
  });
}

test('5do: a planted folder, copy and word are each caught', () => {
  const thing = { paths: ['old/'], ids: ['aaaa bbbb'], words: ['Teahouse'],
    kept: { 'a reason': [['old/', 'held.txt'], 'notes.md'] } };
  const files = [{ id: 'cccc', file: 'old/new.txt' },
    { id: 'aaaa', file: 'other/renamed.png' },
    { id: 'aaaa', file: 'old/held.txt' }, { id: 'dddd', file: 'ok.md' }];
  const find = () => ['story.md', 'notes.md', 'ledger.md'];
  assert.deepEqual(faults(thing, files, find, ['ledger.md']), [
    'path: old/new.txt', 'content: other/renamed.png',
    'word Teahouse: story.md']);
});
