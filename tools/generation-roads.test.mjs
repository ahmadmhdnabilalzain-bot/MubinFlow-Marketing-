// LEDGER 5at: a film is never made from a prompt only. Every source that
// builds, names or sends a film request is listed in
// org/generation-roads.json with how it keeps the rule; a new one fails
// here until it is listed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const list = JSON.parse(fs.readFileSync('org/generation-roads.json', 'utf8'));
const ROAD = new RegExp('planFal(Op|Endpoint)?\\(|runFalOp\\(|'
  + 'queue\\.fal\\.run|[\'"](text|image|reference)-to-video[\'"]|'
  + '[\'"](extend|edit|continue)-video[\'"]|'
  + '[\'"]film-from-(words|still)[\'"]|[\'"](t2v|i2v)[\'"]|'
  + 'wordsOnlyCall');
const SOURCE = /\.(mjs|ts|tsx|py)$/;
const TEST = /(\.test\.|[\\/]tests?[\\/]|fal-types)/;
const walk = (d, out = []) => {
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.next'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const roads = (files, read = (f) => fs.readFileSync(f, 'utf8')) => files
  .filter((f) => SOURCE.test(f) && !TEST.test(f))
  .filter((f) => ROAD.test(read(f)));
const found = roads(['tools', 'packages', 'apps', 'engines', 'scripts']
  .flatMap((r) => walk(r))).map((f) => f.split(path.sep).join('/'));

test('5at: every generation road is listed', () => {
  const have = new Set(list.roads.map((r) => r.path));
  assert.deepEqual(found.filter((f) => !have.has(f)), []);
});

test('5at: no stale row, and every row says how it keeps the rule', () => {
  assert.deepEqual(list.roads.map((r) => r.path)
    .filter((f) => !found.includes(f)), []);
  for (const r of list.roads) {
    assert.ok(['refuses', 'through', 'no-film'].includes(r.status), r.path);
    assert.ok(r.why.length > 5, r.path);
  }
});

test('5at: a row that refuses carries the refusal in its source', () => {
  const said = new RegExp('never made from words|WORDS_ONLY|fromWordsOnly|'
    + 'wordsOnlyCall|film-from-words', 'i');
  for (const r of list.roads.filter((x) => x.status === 'refuses')) {
    const src = fs.readFileSync(r.path, 'utf8');
    // the make routes refuse by holding no row for the kind
    if (r.path.endsWith('make-routes.ts')) {
      assert.doesNotMatch(src, /kind: "film-from-words", need/);
    } else assert.match(src, said, r.path);
  }
});

test('5at: a planted new road is caught', () => {
  const planted = { 'x/new-door.mjs': "send('text-to-video', prompt)" };
  assert.deepEqual(roads(Object.keys(planted), (f) => planted[f]),
    Object.keys(planted));
});
