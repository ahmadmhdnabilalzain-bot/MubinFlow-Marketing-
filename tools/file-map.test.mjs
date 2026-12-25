// The file map follows files from the starting points (LEDGER 5dr):
// these cases run on small made-up repositories, the last on this one.
import assert from 'node:assert/strict';
import test from 'node:test';
import { repoOf } from './lib/file-map/repo.mjs';
import { mapOf } from './lib/file-map/walk.mjs';
import { waitingText } from './lib/file-map/report.mjs';
import { newlyUnused, waitingOf } from './lib/file-map/waiting.mjs';

const run = (files, roots = ['src/main.ts']) => mapOf(
  repoOf(Object.keys(files), (p) => files[p]),
  [{ part: 'app', files: roots }]);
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

test('a record or a folder name holds a file only weakly', () => {
  const m = run({ 'src/main.ts':
    'load("org/register.json"); walk("docs/shots");',
  'org/register.json': '{"proof":"docs/proof.md"}', 'docs/proof.md': '',
  'docs/shots/one.png': '' });
  assert.equal(tier(m, 'docs/proof.md'), 'record');
  assert.equal(tier(m, 'docs/shots/one.png'), 'folder');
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

test('each file says which part reaches it', () => {
  const m = mapOf(repoOf(['a.ts', 'b.ts', 'c.ts'],
    (p) => (p === 'c.ts' ? '' : 'import "./c";')),
  [{ part: 'ads', files: ['a.ts'] }, { part: 'search', files: ['b.ts'] }]);
  assert.deepEqual([...m.files.get('c.ts').parts.keys()],
    ['ads', 'search']);
});

test('a pattern that names no file holds only as a folder does', () => {
  const m = run({ 'src/main.ts': 'load(join(ROOT, "tools", "lib", n));',
    'tools/lib/x.mjs': '' });
  assert.equal(tier(m, 'tools/lib/x.mjs'), 'folder');
});

test('the build fails for a new unused file, not for a waiting one', () => {
  const list = waitingOf(waitingText(['a/old.ts', 'root.md']));
  assert.deepEqual(newlyUnused(['a/old.ts', 'root.md', 'a/new.ts'], list),
    ['a/new.ts']);
});
