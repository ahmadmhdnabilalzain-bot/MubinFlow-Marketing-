import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { plan } from './clean-up/plan.mjs';
import { apply } from './clean-up-delete.mjs';

const FILES = {
  'package.json': '{ "name": "r" }\n',
  'tools/gone.mjs': 'export const g = 1;\n',
  'tools/kept.mjs': 'export const k = 2;\n',
  'tools/gone.test.mjs': "import { g } from './gone.mjs';\n",
  'tools/both.test.mjs': [
    "import test from 'node:test';",
    "import { g } from './gone.mjs';",
    "import { k } from './kept.mjs';",
    "const twice = () => g * 2;",
    "test('dead case', () => twice());",
    "test('live case', () => k);", ''].join('\n'),
  'org/rows.json': '{\n  "files": [\n    "tools/kept.mjs",\n'
    + '    "tools/gone.mjs"\n  ]\n}\n',
};

function repo(extra = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'clean-'));
  for (const [f, text] of Object.entries({ ...FILES, ...extra })) {
    fs.mkdirSync(path.join(root, path.dirname(f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), text);
  }
  execFileSync('git', ['init', '-q'], { cwd: root });
  execFileSync('git', ['add', '-A'], { cwd: root });
  return root;
}
const read = (root, f) => fs.readFileSync(path.join(root, f), 'utf8');

test('the listed file, its test, its rows and its cases all go', () => {
  const root = repo();
  const r = plan({ root, go: ['tools/gone.mjs', 'tools/absent.mjs'] });
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.missing, ['tools/absent.mjs']);
  assert.deepEqual(r.gone, ['tools/gone.mjs', 'tools/gone.test.mjs']);
  assert.deepEqual(r.cases, ['tools/both.test.mjs: dead case']);
  assert.equal(read(root, 'tools/gone.mjs'), FILES['tools/gone.mjs']);
  apply(root, r);
  assert.equal(fs.existsSync(path.join(root, 'tools/gone.mjs')), false);
  assert.deepEqual(JSON.parse(read(root, 'org/rows.json')),
    { files: ['tools/kept.mjs'] });
  const left = read(root, 'tools/both.test.mjs');
  assert.match(left, /live case/);
  assert.doesNotMatch(left, /dead case|gone\.mjs|twice/);
});

test('it refuses while a file that stays still imports one that goes', () => {
  const root = repo({ 'tools/user.mjs':
    "import { g } from './gone.mjs';\nexport const u = g;\n" });
  const r = plan({ root, go: ['tools/gone.mjs'] });
  assert.deepEqual(r.problems,
    ['KEPT tools/user.mjs still imports tools/gone.mjs']);
});

test('a case that runs a removed script goes whole, never half', () => {
  const root = repo({ 'tools/run.test.mjs': [
    "import test from 'node:test';",
    "import { execFileSync } from 'node:child_process';",
    "import { k } from './kept.mjs';",
    "test('runs it', () => execFileSync('node',",
    "  ['tools/gone.mjs', k]));",
    "test('live case', () => k);", ''].join('\n') });
  const r = plan({ root, go: ['tools/gone.mjs'] });
  assert.deepEqual(r.problems, []);
  assert.ok(r.cases.includes('tools/run.test.mjs: runs it'));
  apply(root, r);
  assert.doesNotMatch(read(root, 'tools/run.test.mjs'), /execFileSync\(/);
});

test('it refuses when a register record would be left without proof', () => {
  const root = repo({ 'org/map.json': '{ "rules": [ { "id": "4aa",\n'
    + '  "evidence": ["tools/gone.test.mjs", "notes.md"] } ] }\n' });
  const r = plan({ root, go: ['tools/gone.mjs'] });
  assert.deepEqual(r.problems,
    ['org/map.json: record 4aa would have no test left']);
});
