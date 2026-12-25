// The file map follows files from the starting points (LEDGER 5dr):
// these cases run on small made-up repositories, the last on this one.
import assert from 'node:assert/strict';
import test from 'node:test';
import { repoOf } from './lib/file-map/repo.mjs';
import { mapOf } from './lib/file-map/walk.mjs';
import { poolOf } from './lib/file-map/pool.mjs';
import { deletionList } from './lib/file-map/stays.mjs';
import { waitingText } from './lib/file-map/report.mjs';
import { newlyUnused, waitingOf } from './lib/file-map/waiting.mjs';

const run = (files, roots = ['src/main.ts'], ruled = {}) => mapOf(
  repoOf(Object.keys(files), (p) => files[p]),
  [{ part: 'app', files: roots }], ruled);
const tier = (m, p) => m.files.get(p)?.tier ?? 'unused';

test('imports are followed; a file only its test uses is unused', () => {
  const m = run({ 'src/main.ts': 'import { a } from "./a";',
    'src/a.ts': 'export const a = 1;', 'src/b.ts': 'export const b = 1;',
    'src/b.test.ts': 'import { b } from "./b";',
    'src/a.test.ts': 'import { a } from "./a";' });
  assert.equal(tier(m, 'src/a.ts'), 'direct');
  assert.equal(tier(m, 'src/a.test.ts'), 'test', 'a test of used code');
  assert.equal(tier(m, 'src/b.ts'), 'unused');
  assert.equal(tier(m, 'src/b.test.ts'), 'unused');
});

test('a barrel passes on only the names that are asked for', () => {
  const m = run({ 'src/main.ts': 'import { a } from "./lib";',
    'src/lib/index.ts':
      'export * from "./a"; export { b } from "./b";',
    'src/lib/a.ts': 'export function a() {}',
    'src/lib/b.ts': 'export const b = 1;' });
  assert.equal(tier(m, 'src/lib/a.ts'), 'direct');
  assert.equal(tier(m, 'src/lib/b.ts'), 'unused');
});

test('a workspace package is found by its name and exports', () => {
  const m = run({ 'src/main.ts': 'import "@p/x/sub";',
    'packages/x/package.json':
      '{"name":"@p/x","exports":{"./sub":"./src/sub.ts"}}',
    'packages/x/src/sub.ts': '' });
  assert.equal(tier(m, 'packages/x/src/sub.ts'), 'direct');
  assert.equal(tier(m, 'packages/x/package.json'), 'direct');
});

test('files read by name, and by a name built from parts', () => {
  const m = run({ 'src/main.ts': [
    'const a = load(join(ROOT, "org", "a.json"));',
    'const b = load(join(ROOT, "skills", id, "SKILL.md"));',
    'const c = load(`org/day-${n}.json`);',
    '// see docs/old.md'].join('\n'),
  'org/a.json': '{}', 'org/day-1.json': '{}', 'skills/s/SKILL.md': '',
  'docs/old.md': '' });
  for (const p of ['org/a.json', 'org/day-1.json', 'skills/s/SKILL.md']) {
    assert.equal(tier(m, p), 'direct', p);
  }
  assert.equal(tier(m, 'docs/old.md'), 'unused', 'a comment is no use');
});

test('what cannot be followed is listed with its place', () => {
  const m = run({ 'src/main.ts': 'x();\nreadFileSync(join(dir, name));' });
  assert.deepEqual(m.unfollowed, ['src/main.ts:2']);
});

test('a record, or a folder holding itself, is no use', () => {
  const m = run({ 'src/main.ts': 'load("org/register.json");',
    'org/register.json': '{"proof":"docs/proof.md"}', 'docs/proof.md': '',
    'lab/x/build.mjs': 'walk("lab/x");', 'lab/x/one.png': '' },
  ['src/main.ts', 'lab/x/build.mjs']);
  assert.equal(tier(m, 'docs/proof.md'), 'unused');
  assert.equal(tier(m, 'lab/x/one.png'), 'unused');
});

test('a folder that used code names is not decided until ruled', () => {
  const files = { 'src/main.ts': 'walk("docs/shots");',
    'docs/shots/one.png': '', 'docs/shots/two.txt': '' };
  const open = run(files);
  assert.equal(tier(open, 'docs/shots/one.png'), 'unused');
  assert.deepEqual([...open.undecided.keys()].sort(),
    ['docs/shots/one.png', 'docs/shots/two.txt']);
  const ruled = run(files, ['src/main.ts'],
    { 'src/main.ts': { opens: ['docs/shots/*.png'] } });
  assert.equal(tier(ruled, 'docs/shots/one.png'), 'direct');
  assert.equal(tier(ruled, 'docs/shots/two.txt'), 'unused');
  assert.equal(ruled.undecided.size, 0);
});

test('a list only names: nothing it writes down is used', () => {
  const m = run({ 'src/main.ts': 'import { L } from "./list";',
    'src/list.ts': 'export const L = ["tools/old.mjs"];',
    'tools/old.mjs': '' }, ['src/main.ts'], { 'src/list.ts': { list: true } });
  assert.equal(tier(m, 'src/list.ts'), 'direct');
  assert.equal(tier(m, 'tools/old.mjs'), 'unused');
});

test('each used file says the first road that reaches it', () => {
  const m = run({ 'src/main.ts': 'import "./a";', 'src/a.ts': '' });
  assert.equal(m.files.get('src/a.ts').via, 'src/main.ts');
  assert.equal(m.files.get('src/main.ts').via, 'app');
});

test('an agent file gives its packs and the tools it names', () => {
  const m = run({ 'agents/a/agent.md':
    'skills:\n  - "../../skills/p"\nRun `node tools/t.mjs read`.',
  'skills/p/SKILL.md': '', 'skills/p/frameworks/f.md': '',
  'tools/t.mjs': '' }, ['agents/*/agent.md']);
  assert.equal(tier(m, 'skills/p/frameworks/f.md'), 'direct');
  assert.equal(tier(m, 'tools/t.mjs'), 'direct');
});

test('a check follows npm scripts, not the test globs in them', () => {
  const m = run({
    '.github/workflows/c.yml': 'steps:\n  - run: npm run check\n',
    'package.json': '{"scripts":{"check":"npm run one","one":'
      + '"node tools/one.mjs && node --test tools/*.test.mjs"}}',
    'tools/one.mjs': '', 'tools/dead.mjs': '',
    'tools/dead.test.mjs': 'import "./dead.mjs";' }, ['.github/**']);
  assert.equal(tier(m, 'tools/one.mjs'), 'direct');
  assert.equal(tier(m, 'tools/dead.mjs'), 'unused');
  assert.equal(tier(m, 'tools/dead.test.mjs'), 'unused');
});

test('the first starting point wins', () => {
  const m = mapOf(repoOf(['a.ts', 'b.ts', 'c.ts'],
    (p) => (p === 'c.ts' ? '' : 'import "./c";')),
  [{ part: 'ads', files: ['a.ts'] }, { part: 'search', files: ['b.ts'] }]);
  assert.equal(m.files.get('c.ts').via, 'a.ts');
});

test('a pattern that names no file is not decided', () => {
  const m = run({ 'src/main.ts': 'load(join(ROOT, "tools", "lib", n));',
    'tools/lib/x.mjs': '' });
  assert.ok(m.undecided.has('tools/lib/x.mjs'));
});

test('the build fails for a new unused file, not for a waiting one', () => {
  const list = waitingOf(waitingText(['a/old.ts', 'root.md']));
  assert.deepEqual(newlyUnused(['a/old.ts', 'root.md', 'a/new.ts'], list),
    ['a/new.ts']);
});

test('a manifest that code reads and opens is followed', () => {
  const files = { 'src/main.ts': 'load("org/pool.json");',
    'org/pool.json': '{"path":"docs/page.md"}', 'docs/page.md': '' };
  assert.equal(tier(run(files), 'docs/page.md'), 'unused');
  const m = run(files, ['src/main.ts'], { 'org/pool.json': { follow: true } });
  assert.equal(tier(m, 'docs/page.md'), 'direct');
});

test('a test goes when a helper of it leans on unused code', () => {
  const m = run({ 'src/main.ts': 'import "./a";', 'src/a.ts': '',
    'src/old.ts': 'export const o = 1;',
    'tests/kit.ts': 'import "../src/old";',
    'tests/old.test.ts': 'import "./kit";',
    'src/fixtures.ts': 'export const f = 1;',
    'src/a.test.ts': 'import "./a"; import "./fixtures";',
    'tests/names.test.ts': 'load("../tests/old.test.ts");' });
  assert.equal(tier(m, 'tests/old.test.ts'), 'unused');
  assert.equal(tier(m, 'tests/kit.ts'), 'unused');
  assert.equal(tier(m, 'src/a.test.ts'), 'test');
  assert.equal(tier(m, 'src/fixtures.ts'), 'test');
});

test('a script held in a string names files from the root', () => {
  const m = run({ 'tools/lib/a.mjs':
    'const S = `await import("./packages/p/m.ts") `;',
  'packages/p/m.ts': '' }, ['tools/lib/a.mjs']);
  assert.equal(tier(m, 'packages/p/m.ts'), 'direct');
});

test('a ruling for a folder covers every record in it', () => {
  const m = run({ 'src/main.ts': 'const d = "org/acc/a.json";',
    'org/acc/a.json': '{"live":"docs/proof.txt"}', 'docs/proof.txt': '' },
  ['src/main.ts'], { 'org/acc/**': { follow: true } });
  assert.equal(tier(m, 'docs/proof.txt'), 'direct');
});

test('a followed record brings the files it names, not folders', () => {
  const m = run({ 'src/main.ts': 'const d = "org/r.json";',
    'org/r.json': '{"live":"docs/proof.txt","area":"docs/old/"}',
    'docs/proof.txt': '', 'docs/old/x.txt': '' },
  ['src/main.ts'], { 'org/r.json': { follow: true } });
  assert.equal(tier(m, 'docs/proof.txt'), 'direct');
  assert.notEqual(tier(m, 'docs/old/x.txt'), 'direct');
});

test('declarations stay with their script or reference line', () => {
  const m = run({ 'src/main.ts':
    '/// <reference path="./g.d.ts" />\nimport "./c.js";',
  'src/g.d.ts': '', 'src/c.js': '', 'src/c.d.ts': '' });
  assert.equal(tier(m, 'src/g.d.ts'), 'direct');
  assert.equal(tier(m, 'src/c.d.ts'), 'direct');
});

test('what used code imports is used, a test folder or not', () => {
  const m = run({ 'src/main.ts': 'import "../tests/harness";',
    'tests/harness.ts': '' });
  assert.equal(tier(m, 'tests/harness.ts'), 'direct');
});

test('what an undecided file imports is not unused', () => {
  const m = run({ 'src/main.ts': 'const d = `el/${k}`;',
    'el/a.ts': 'import "../lib/b";', 'lib/b.ts': '' });
  assert.ok(!m.unused.includes('lib/b.ts'));
});

test('a re-export nobody asks for is tied to its line, not unused', () => {
  const m = run({ 'src/main.ts': 'import { a } from "./all";',
    'src/all.ts': 'export { a } from "./a";\nexport { b } from "./b";',
    'src/a.ts': 'export const a = 1;', 'src/b.ts': 'import "./c";',
    'src/c.ts': '' });
  assert.equal(m.undecided.get('src/b.ts'), 'barrel line');
  assert.ok(!m.unused.includes('src/c.ts'));
});

test('a document naming a file does not bring package settings', () => {
  const m = run({ 'src/main.ts': 'const d = "packages/p/PROOF.md";',
    'packages/p/PROOF.md': '', 'packages/p/package.json': '{}' });
  assert.equal(tier(m, 'packages/p/PROOF.md'), 'direct');
  assert.equal(tier(m, 'packages/p/package.json'), 'unused');
});

test('a fixture script a kept suite runs stays with the suite', () => {
  const m = run({ 'src/main.ts': 'import "./a";', 'src/a.ts': '',
    'src/a.test.ts':
      'import "./a"; spawn(`src/fixtures/child.mjs`);',
    'src/fixtures/child.mjs': 'import "../a";' });
  assert.equal(tier(m, 'src/fixtures/child.mjs'), 'test');
});

test('a suite named after an unused script goes with it', () => {
  const m = run({ 'src/main.ts': 'import "./a";', 'src/a.ts': '',
    'tools/x.mjs': '',
    'tools/x.test.mjs': 'import "../src/a"; spawn("tools/x.mjs");' });
  assert.equal(tier(m, 'tools/x.test.mjs'), 'unused');
});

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

const CFG = { content: ['skills/**'], except: ['skills/taste/bars/'],
  entries: ['tools/build-pool.mjs'] };
const pooled = (files, roots) => {
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  return poolOf(repo, [{ part: 'app', files: roots }], {}, CFG);
};

test('the old pool and what only its machinery uses is one group', () => {
  const { pool } = pooled({
    'src/main.ts': 'const p = "skills/a/SKILL.md"; import "./shared";',
    'src/shared.ts': '', 'skills/a/SKILL.md': '# A long page',
    'tools/build-pool.mjs': 'import "./own"; import "../src/shared";',
    'tools/own.mjs': '', 'skills/taste/bars/s.md': '',
    'docs/copy.md': '# A long page' },
  ['src/main.ts', 'tools/build-pool.mjs']);
  for (const p of ['skills/a/SKILL.md', 'tools/build-pool.mjs',
    'tools/own.mjs', 'docs/copy.md']) assert.ok(pool.has(p), p);
  assert.ok(!pool.has('src/shared.ts'));
  assert.ok(!pool.has('skills/taste/bars/s.md'));
});

const RULES = { goes: ['lab/', 'tools/', 'packages/'], stays:
  ['packages/proof-'], proven: {} };
const listed = (files, rules = RULES) => {
  const repo = repoOf(Object.keys(files), (p) => files[p]);
  const { edges, unused } = mapOf(repo, [{ part: 'a', files:
    ['src/main.ts'] }]);
  return deletionList(repo, edges, unused, rules);
};

test('the deletion list takes only what the rulings let go', () => {
  const list = listed({
    'src/main.ts': 'import "./a";', 'src/a.ts': '',
    'tools/old.mjs': '', 'tools/old.test.mjs': 'import "./old.mjs";',
    'tools/live.test.mjs': 'readDir(x);', 'tests/fixtures/f.json': '',
    'lab/x/LICENCE.txt': '', 'packages/proof-a/src/p.ts': '',
    'site/s.md': '', 'packages/p/src/loose.ts': '',
    'packages/p/README.md': '', 'packages/p/src/s.ts': '' },
  { ...RULES, proven: { 'packages/p/src/s.ts': 'named nowhere' } });
  assert.deepEqual([...list].sort(), ['packages/p/src/s.ts',
    'tools/old.mjs', 'tools/old.test.mjs']);
});

test('what a staying file imports stays off the deletion list', () => {
  const list = listed({ 'src/main.ts': '', 'tools/b.mjs': '',
    'packages/proof-a/x.mjs': 'import "../../tools/b.mjs";' });
  assert.ok(!list.has('tools/b.mjs'));
});
