// One resolver for a paper an order names: the check and every reader take
// the same file, wherever the command is started.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './lib/ts-load.mjs';
import { signedFactsOf } from './lib/concept-signed.mjs';
import { briefAmended } from './lib/make-rules.mjs';
import { featuresOf, unreadFaults } from './lib/needed-file.mjs';
import { homedOrder } from './lib/paper.mjs';
import { signedBriefVersion } from './lib/read-brief.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'paper-'));
const put = (file, v) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof v === 'string' ? v : JSON.stringify(v));
  return file;
};
const BODY = { version: 3, features: { a: 1 },
  envelope: { date: '2026-01-01' }, body: { pages: [{ name: 'Home' }] } };

/** An order in its own folder that names every paper `name`. */
function order(name) {
  const dir = temp();
  const o = homedOrder({ intake: { kind: 'chat', file: name },
    productFeatures: { file: name },
    amendments: [{ date: '2026-02-01' }],
    records: [{ artifact: 'website-brief', files: [name] },
      { artifact: 'client-brief', files: [name] }] },
  path.join(dir, 'order.json'));
  return { dir, o };
}

/** What each reader takes from the order: [name, read, when sound]. */
const READERS = [
  ['features', (o) => featuresOf(o).features.a, 1],
  ['signed facts', (o) => signedFactsOf(o).pages?.[0], 'Home'],
  ['brief amended', (o) => briefAmended(o), true],
  ['brief version', (o) => signedBriefVersion(o), 3],
];
const nothing = (read, o) => {
  try { return !read(o) || read(o) === undefined; } catch { return true; }
};

test('a bare name is the file beside the order, for check and readers',
  () => {
    const w = order('paper.json');
    put(path.join(w.dir, 'paper.json'), BODY);
    assert.deepEqual(unreadFaults(w.o), []);
    for (const [n, read, sound] of READERS) assert.equal(read(w.o), sound, n);
  });

for (const [how, text] of Object.entries({ missing: null, empty: '',
  broken: '{"a' })) {
  test(`a bare paper ${how} beside the order is held, whatever the root has`,
    () => {
      const w = order('package.json');
      if (text !== null) put(path.join(w.dir, 'package.json'), text);
      assert.equal(unreadFaults(w.o).length, 4);
      for (const [n, read] of READERS) assert.ok(nothing(read, w.o), n);
    });
}

test('a name with a folder is taken from the root, else beside', () => {
  const inRoot = path.relative(ROOT, put(path.join(temp(), 'p.json'), BODY));
  const a = order(inRoot);
  assert.deepEqual(unreadFaults(a.o), []);
  for (const [n, read, sound] of READERS) assert.equal(read(a.o), sound, n);
  const b = order('docs/p.json');
  put(path.join(b.dir, 'docs', 'p.json'), BODY);
  assert.deepEqual(unreadFaults(b.o), []);
  for (const [n, read, sound] of READERS) assert.equal(read(b.o), sound, n);
});

test('two different files under one folder name are held', () => {
  const w = order('org/film-bar.json');
  put(path.join(w.dir, 'org', 'film-bar.json'), BODY);
  assert.equal(unreadFaults(w.o).length, 4);
  for (const [n, read] of READERS) assert.ok(nothing(read, w.o), n);
});

test('the answer is the same wherever the command is started', () => {
  const w = order('paper.json');
  put(path.join(w.dir, 'paper.json'), BODY);
  const from = process.cwd();
  process.chdir(temp());
  try {
    assert.deepEqual(unreadFaults(w.o), []);
  } finally { process.chdir(from); }
});

test('no reader of an order paper resolves its name itself', () => {
  const lib = new URL('lib/', import.meta.url);
  const own = new RegExp('(path\\.resolve|readFileSync|readJson|existsSync)'
    + '\\((?![^;]{0,60}paperPath)[^;]{0,40}'
    + '(intake\\??\\.file|productFeatures\\??\\.file)');
  const found = fs.readdirSync(lib).filter((n) => n.endsWith('.mjs')
    && !/test|standin|fixture|-cases/.test(n)
    && own.test(fs.readFileSync(new URL(n, lib), 'utf8')));
  assert.deepEqual(found, []);
});
