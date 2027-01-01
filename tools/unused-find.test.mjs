// The finder of unused code, on a small tree with a planted case of each
// kind, and the ways a used file is started by name.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { listUnused } from './unused/lists.mjs';

const FILES = {
  'package.json': JSON.stringify({ name: 'root',
    scripts: { start: 'node tools/main.mjs', old: 'node tools/old.mjs' },
    dependencies: { used: '1', idle: '1' } }),
  'tools/main.mjs': [
    "import { a } from '../packages/p/src/index.ts';",
    "import 'used';",
    'const lib = (f) => import(`../tools/lib/${f}.mjs`);',
    "lib('byname');",
    "const e = (f) => path.join(R, `packages/p/src/${f}`);",
    "e('loaded.ts');", 'a();'].join('\n'),
  'tools/old.mjs': 'export const o = 1;\n',
  'tools/lib/byname.mjs': 'export const b = 1;\n',
  'tools/lib/other.mjs': 'export const c = 1;\n',
  'packages/p/src/index.ts': "export * from './a';\n"
    + "export * from './only';\n",
  'packages/p/src/a.ts': 'export const a = () => 1;\n'
    + 'export const spare = 2;\nfunction dead() {}\n',
  'packages/p/src/only.ts': 'export const only = 1;\n',
  'packages/p/src/loaded.ts': 'export const loaded = 1;\n',
  'packages/p/tests/only.test.ts':
    "import { only } from '../src/only';\nonly;\n",
};

function tree() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'unused-'));
  for (const [file, text] of Object.entries(FILES)) {
    fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  }
  execFileSync('git', ['init', '-q'], { cwd: root });
  execFileSync('git', ['add', '-A'], { cwd: root });
  return root;
}

test('each planted case is listed, and nothing loaded by name', (t) => {
  const root = tree();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { lists } = listUnused(root);
  const on = (name) => lists[name].map((r) => r.path).sort();
  assert.deepEqual(on('files-nothing-reaches'),
    ['tools/lib/other.mjs', 'tools/old.mjs']);
  assert.deepEqual(on('files-only-tests-reach'),
    ['packages/p/src/only.ts']);
  assert.deepEqual(on('tests-of-those-files'),
    ['packages/p/tests/only.test.ts']);
  assert.ok(on('names').includes('packages/p/src/a.ts#spare'));
  assert.ok(on('names').includes('packages/p/src/a.ts#dead'));
  assert.ok(!on('names').includes('packages/p/src/a.ts#a'));
  assert.deepEqual(on('dependencies'), ['package.json#idle']);
  assert.deepEqual(on('package-scripts'), ['package.json#old']);
});
