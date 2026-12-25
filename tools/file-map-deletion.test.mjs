import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commandsFor, notOk, onlyOnCut, readersOf }
  from './lib/file-map/deletion.mjs';

const files = {
  'tools/a.test.mjs': ['import "./lib/l.mjs";', 'tools/lib/l.mjs'],
  'tools/lib/l.mjs': ['fs.readdirSync(d)'],
  'tools/b.test.mjs': ['assert(1)'],
  'packages/p/tests/c.test.ts': ['readFileSync(f)'],
};
const map = { files: new Map(Object.keys(files).map((f) => [f, {}])),
  deletable: new Set(), repo: { read: (f) => files[f][0] },
  edges: (f) => ({ out: files[f].slice(1)
    .map((to) => ({ to, code: true })) }) };

test('a suite reads files when its own code or an import does', () => {
  assert.deepEqual(readersOf(map),
    ['packages/p/tests/c.test.ts', 'tools/a.test.mjs']);
});

test('each runner gets the suites of its own place', () => {
  const [tools, pkg] = commandsFor(readersOf(map).reverse());
  assert.deepEqual(tools.slice(-1), ['tools/a.test.mjs']);
  assert.deepEqual(pkg.slice(0, 3), ['pnpm', '--dir', 'packages/p']);
  assert.equal(pkg.at(-1), 'tests/c.test.ts');
});

test('only what fails on the cut copy alone is reported', () => {
  const full = notOk('not ok 1 - old\nok 2 - fine');
  const cut = notOk('not ok 3 - old\n  not ok 1 - new # time=2ms');
  assert.deepEqual(onlyOnCut(full, cut), ['new']);
});
