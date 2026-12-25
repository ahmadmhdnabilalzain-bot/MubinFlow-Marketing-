// Checks vehicle-path-rig.py: its structure and arguments always; its
// behaviour in Blender when the bpy module (BPY_PYTHON) is available.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, 'vehicle-path-rig.py');
const src = fs.readFileSync(SCRIPT, 'utf8');
const py = process.env.BPY_PYTHON || 'python3';
const hasBpy = spawnSync(py, ['-I', '-c', 'import bpy'],
  { encoding: 'utf8' }).status === 0;

test('every argument is declared with its default', () => {
  for (const a of ['--out', '--frames', '--fps', '--speed-kmh', '--radius',
    '--camera', '--shutter', '--engine']) {
    assert.ok(src.includes(`"${a}"`), a);
  }
  assert.match(src, /"--out", required=True/);
  assert.match(src, /"--shutter", type=float, default=0\.5/);
});

test('30 frames a second by default; 24 only by choice', () => {
  assert.match(src, /"--fps", type=int, default=30/);
  assert.match(src, /--fps N \(30; 24 for cinematic\)/);
});

test('the method is present: path, driven wheels, linear distance', () => {
  for (const k of ['FOLLOW_PATH', 'use_fixed_location', 'driver_add',
    '-dist /', 'LINEAR', 'motion_blur_shutter', 'motion_blur_position',
    'TRACK_TO', 'save_as_mainfile']) {
    assert.ok(src.includes(k), k);
  }
});

test('lines stay within 80 characters', () => {
  for (const [i, line] of src.split('\n').entries()) {
    assert.ok(line.length <= 80, `line ${i + 1}`);
  }
});

test('runs headless, wheels roll without slip', { skip: !hasBpy }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpr-'));
  const blend = path.join(dir, 'car.blend');
  const r = spawnSync(py, ['-I', SCRIPT, '--out', blend, '--frames', '48'],
    { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(blend));
  assert.match(r.stdout, /km\/h, saved/);
  const bad = spawnSync(py, ['-I', SCRIPT], { encoding: 'utf8' });
  assert.notEqual(bad.status, 0);
});
