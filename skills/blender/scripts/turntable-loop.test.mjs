// Checks the structure and arguments of the bpy script held in
// turntable-loop.mjs. Runs Blender
// too when it is installed; otherwise that one test is skipped.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { PYTHON as SRC } from './turntable-loop.mjs';

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'turntable-'));
const FILE = path.join(TMP, 'turntable-loop.py');
fs.writeFileSync(FILE, SRC);

function py(code) {
  const r = spawnSync('python3', ['-I', '-c', code], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
}
const LOAD = `import importlib.util as u;`
  + `s=u.spec_from_file_location('t',${JSON.stringify(FILE)});`
  + `m=u.module_from_spec(s);s.loader.exec_module(m);`;

test('lines are at most 80 characters and functions are short', () => {
  for (const l of SRC.split('\n')) assert.ok(l.length <= 80, l);
  const funcs = SRC.split(/\ndef /).slice(1);
  for (const f of funcs) {
    assert.ok(f.split('\n\n')[0].split('\n').length < 30, f.slice(0, 30));
  }
});

test('structure: guarded bpy import, flags, linear keys, N frames', () => {
  assert.match(SRC, /except ImportError/);
  for (const flag of ['--object', '--frames', '--degrees', '--axis',
    '--fps', '--render-dir', '--seam-check', '--swing']) {
    assert.ok(SRC.includes(`"${flag}"`), `missing ${flag}`);
  }
  assert.match(SRC, /"LINEAR"/);
  assert.match(SRC, /channelbag/);
  assert.match(SRC, /scene\.frame_start, scene\.frame_end = 1, frames/);
  assert.match(SRC, /\(frames \+ 1, math\.radians\(degrees\)\)/);
});

test('arguments: defaults, required object, bad frames', () => {
  const ok = py(LOAD + `a=m.parse_args(['x','--','--object','P']);`
    + `print(a.frames,a.degrees,a.axis,a.fps,a.swing)`);
  assert.equal(ok.out, '240 360.0 Z 30 False', ok.err);
  const cine = py(LOAD + `a=m.parse_args(['x','--','--object','P',`
    + `'--fps','24']);print(a.fps)`);
  assert.equal(cine.out, '24', cine.err);
  const bad = py(LOAD + `m.parse_args(['x','--','--frames','240'])`);
  assert.notEqual(bad.code, 0);
  const few = py(LOAD
    + `m.parse_args(['x','--','--object','P','--frames','1'])`);
  assert.notEqual(few.code, 0);
});

test('pure helpers: keys, seam error, swing refusal', () => {
  const r = py(LOAD + `import math;`
    + `k=m.key_frames(240,360);print(k[0][0],k[1][0]);`
    + `print(round(k[1][1]/math.tau,6));`
    + `print(m.seam_error_degrees(720),m.seam_error_degrees(180));`
    + `a=m.parse_args(['x','--','--object','P','--degrees','180']);`
    + `\ntry:\n m.validate(a)\nexcept ValueError:\n print('refused')`);
  const [a, b, c, d] = r.out.split('\n');
  assert.equal(a, '1 241');
  assert.equal(b, '1.0');
  assert.equal(c, '0.0 180.0');
  assert.equal(d, 'refused', r.err);
});

test('outside Blender it stops with a clear message', () => {
  const r = spawnSync('python3', ['-I', FILE, '--object', 'P'],
    { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /run inside Blender/);
});

const HAVE = spawnSync('blender', ['--version']).status === 0;
test('runs in Blender when installed', { skip: !HAVE }, () => {
  const r = spawnSync('blender', ['-b', '--factory-startup', '-P', FILE,
    '--', '--object', 'Cube', '--frames', '24'], { encoding: 'utf8' });
  assert.match(r.stdout, /turntable ok: frames 1\.\.24/);
});
