// Checks the structure and arguments of build-tower-block.py. When the
// bpy module is importable (or BPY_PYTHON names a python that has it),
// the script is also run with --dry-run and its report is read.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, 'build-tower-block.py');
const src = fs.readFileSync(SCRIPT, 'utf8');
const FLAGS = ['--out', '--seed', '--towers', '--width', '--height',
  '--samples', '--engine', '--night', '--dry-run', '--use'];
const NODES = ['GeometryNodeMeshGrid', 'GeometryNodeMeshToPoints',
  'GeometryNodeInstanceOnPoints', 'FunctionNodeRandomValue',
  'GeometryNodeSetMaterial', 'ShaderNodeTexSky'];

test('the script declares every argument and requires --out', () => {
  for (const f of FLAGS) {
    assert.ok(src.includes(`"${f}"`), `missing argument ${f}`);
  }
  assert.match(src, /"--out", required=True/);
  assert.match(src, /"--seed", type=int, default=7/);
});

test('the script builds with geometry nodes from the seed', () => {
  for (const n of NODES) assert.ok(src.includes(n), n);
  assert.match(src, /properties\.inputs\[seed_id\]/);
  assert.match(src, /MULTIPLE_SCATTERING/);
});

test('arguments after a double dash are read', () => {
  assert.match(src, /argv\.index\("--"\)/);
});

test('the script writes a report and guards its entry point', () => {
  assert.match(src, /report\.json/);
  assert.match(src, /if __name__ == "__main__":/);
});

test('no network, shell or file deletion in the script', () => {
  assert.doesNotMatch(src, /import (requests|urllib|socket|subprocess)/);
  assert.doesNotMatch(src, /os\.(remove|system)|shutil\.rmtree/);
});

test('every line is at most 80 characters', () => {
  for (const [i, l] of src.split('\n').entries()) {
    assert.ok(l.length <= 80, `line ${i + 1} is ${l.length}`);
  }
});

function pythonWithBpy() {
  const cands = [process.env.BPY_PYTHON, 'python3'].filter(Boolean);
  for (const py of cands) {
    const r = spawnSync(py, ['-I', '-c', 'import bpy'], { stdio: 'ignore' });
    if (r.status === 0) return py;
  }
  return null;
}

test('dry run in bpy builds the block (skipped without bpy)', (t) => {
  const py = pythonWithBpy();
  if (!py) return t.skip('bpy is not installed here');
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'tower-'));
  const r = spawnSync(py, ['-I', SCRIPT, '--out', out, '--seed', '3',
    '--towers', '4', '--dry-run', '--use', 'test'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const rep = JSON.parse(fs.readFileSync(path.join(out, 'report.json')));
  assert.equal(rep.instances, 16);
  assert.equal(rep.rendered, false);
  assert.equal(rep.seed, 3);
});

test('a client render, or no stated use, is refused with what to do', () => {
  for (const use of [[], ['--use', 'client']]) {
    const r = spawnSync('python3', ['-I', SCRIPT, '--out', '/tmp/never',
      ...use], { encoding: 'utf8' });
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /camera plan or a test only/);
    assert.match(r.stderr, /supplied, scanned or generated/);
  }
});
