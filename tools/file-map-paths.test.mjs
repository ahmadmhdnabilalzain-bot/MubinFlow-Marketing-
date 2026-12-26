// Which written paths name a file, and how what is left is reported.
import { edgesOf } from './lib/file-map/edges.mjs';
import { repoOf } from './lib/file-map/repo.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deletionList } from './lib/file-map/stays.mjs';
import { doubtPage } from './lib/file-map/report.mjs';
import { mapOf } from './lib/file-map/walk.mjs';

const run = (files, roots = ['src/main.ts']) => mapOf(
  repoOf(Object.keys(files), (p) => files[p]),
  [{ part: 'app', files: roots }], {});
const tier = (m, p) => m.files.get(p)?.tier ?? 'unused';

test('a pattern of wildcards and marks names no file', () => {
  const m = run({ 'src/main.ts': 'const a = `${x}-${y}`;',
    'src/new-one': '', 'src/new-one.ts': '' });
  assert.notEqual(tier(m, 'src/new-one.ts'), 'direct');
});

test('a loader names a script of the folder above by file name', () => {
  const m = run({ 'src/main.ts': 'import "./data/a";',
    'src/data/a.ts': 'load<M>("node-part.ts");', 'src/node-part.ts': '' });
  assert.equal(tier(m, 'src/node-part.ts'), 'direct');
});

test('a step up alone does not name the folder it lands in', () => {
  const m = run({ 'tools/lib/build/words.mjs': "climb(here, '..');",
    'tools/lib/app/apply.mjs': '' }, ['tools/lib/build/words.mjs']);
  assert.equal(m.undecided.has('tools/lib/app/apply.mjs'), false);
});

test('a sub-folder named from beside it is not read as unused', () => {
  const m = run({ 'src/rent.mjs': 'tar(join(here, "agent"));',
    'src/agent/main.mjs': '' }, ['src/rent.mjs']);
  assert.equal(m.undecided.get('src/agent/main.mjs'), 'src/rent.mjs');
});

test('a bare word that matches a sub-folder says no file', () => {
  const m = run({ 'src/kinds.mjs': "const KINDS = ['agent'];",
    'src/agent/main.mjs': '' }, ['src/kinds.mjs']);
  assert.equal(m.undecided.has('src/agent/main.mjs'), false);
});

test('a dot that joins words names no folder', () => {
  const m = run({ 'src/ids.mjs': "const id = keys.join('.');",
    'src/agent/main.mjs': '' }, ['src/ids.mjs']);
  assert.equal(m.undecided.has('src/agent/main.mjs'), false);
});

test('what is not decided is sorted, and the question put', () => {
  const page = doubtPage({ undecided: new Map(['packages/a/src/x.ts',
    'packages/a/README.md', 'packages/a/scripts/proof.ts',
    'library/y.tsx'].map((p) => [p, 'src/main.ts'])) });
  assert.match(page, /## Stays[^#]*packages\/a: 1 source, 1 notes/);
  assert.match(page, /## 2 to decide[^]*- packages\/a\/scripts\/proof\.ts/);
  assert.match(page, /- library\/y\.tsx/);
});

test('a short template with no folder or ending uses no file', () => {
  const m = run({ 'src/main.ts': 'const id = `p${n}`;',
    'src/planted.ts': '' });
  assert.equal(tier(m, 'src/planted.ts'), 'unused');
});

test('a template with an ending still names its files', () => {
  const m = run({ 'src/main.ts': 'load(`p-${n}.ts`);', 'src/p-a.ts': '' });
  assert.equal(tier(m, 'src/p-a.ts'), 'direct');
});

test('what a vague template may name is never on the deletion list', () => {
  const files = { 'src/main.ts': 'const id = `p${n}`;',
    'src/planted.ts': '', 'src/other.ts': '' };
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  const map = mapOf(repo, [{ part: 'app', files: ['src/main.ts'] }], {});
  const list = deletionList(repo, map.edges,
    ['src/other.ts', 'src/planted.ts'],
    { goes: [''], stays: [], proven: {} });
  assert.deepEqual([...list], ['src/other.ts']);
});

test('a page opened through a local server is named by its path', () => {
  const m = run({ 'src/main.ts':
    'go(`http://127.0.0.1:${port}/src/view/page.html?x=1`);',
  'src/view/page.html': '' });
  assert.equal(tier(m, 'src/view/page.html'), 'direct');
});

test('an address that is only holes and a query names no file', () => {
  const files = { 'src/main.ts':
    'open(`${app.url}${url}?lang=ar`); id(`${a}-${b}`);',
    'src/a-b.ts': '' };
  assert.deepEqual(edgesOf(repoOf(Object.keys(files), (p) => files[p]),
    'src/main.ts').out, []);
});

test('a script whose name is like a register still has its imports', () => {
  const files = { 'tools/line-audit.test.mjs': "import './line-audit.mjs';",
    'tools/line-audit.mjs': '', 'docs/x/line-audit/1.md': 'tools/a.mjs',
    'tools/a.mjs': '' };
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  assert.deepEqual(edgesOf(repo, 'tools/line-audit.test.mjs').out
    .map((e) => e.to), ['tools/line-audit.mjs']);
  assert.deepEqual(edgesOf(repo, 'docs/x/line-audit/1.md').out, []);
});
