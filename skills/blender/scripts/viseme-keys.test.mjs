// Checks viseme-keys.mjs: arguments, the key plan and the bpy job it
// writes. Blender is run only if it is installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { parseArgs, loadCues, plan, bpyScript, run }
  from './viseme-keys.mjs';

const CUES = JSON.stringify({ mouthCues: [
  { start: 0, end: 0.3, value: 'X' },
  { start: 0.3, end: 0.5, value: 'B' },
  { start: 0.5, end: 0.9, value: 'D' },
  { start: 0.9, end: 0.95, value: 'A' },
  { start: 0.95, end: 1.4, value: 'F' },
  { start: 1.4, end: 2, value: 'X' },
] });
const BASE = ['--cues', 'c.json', '--fps', '24'];
const opts = (extra = []) => parseArgs([...BASE, '--dry-run', ...extra]);

test('arguments: defaults and required ones', () => {
  const o = opts();
  assert.equal(o.lead, 0.08);
  assert.equal(o.minHold, 2);
  assert.equal(o.prefix, 'Mouth_');
  assert.throws(() => parseArgs(['--fps', '24', '--dry-run']), /--cues/);
  assert.throws(() => parseArgs([...BASE]), /--object/);
  assert.throws(() => parseArgs([...BASE, '--object', 'F']), /--out/);
});

test('arguments: bad values are refused', () => {
  assert.throws(() => opts(['--fps', '0']), /--fps/);
  assert.throws(() => opts(['--min-hold', '1', '--ramp', '1']), /exceed/);
  assert.throws(() => opts(['--rest', 'Z']), /--rest/);
  assert.throws(() => opts(['--nope', '1']), /bad argument/);
});

test('cues: sorted, checked and refused when wrong', () => {
  const cues = loadCues(CUES);
  assert.equal(cues.length, 6);
  assert.throws(() => loadCues('{"mouthCues":[]}'), /no mouthCues/);
  const bad = '{"mouthCues":[{"start":0,"end":1,"value":"Q"}]}';
  assert.throws(() => loadCues(bad), /bad cue/);
});

test('plan: values in range, frames rise, rest has no key', () => {
  const events = plan(loadCues(CUES), opts());
  assert.ok(events.length > 0);
  for (const [frame, shape, value] of events) {
    assert.ok(Number.isInteger(frame) && frame >= 0);
    assert.ok('ABCDEFGH'.includes(shape), 'no key for the rest shape');
    assert.ok(value === 0 || value === 1);
  }
  const frames = events.map((e) => e[0]);
  assert.deepEqual(frames, [...frames].sort((a, b) => a - b));
});

test('plan: the mouth leads the sound and short cues keep shape', () => {
  const o = opts();
  const events = plan(loadCues(CUES), o);
  const b = events.find((e) => e[1] === 'B' && e[2] === 1);
  assert.equal(b[0], 1 + Math.round((0.3 - 0.08) * 24));
  const shapes = new Set(events.map((e) => e[1]));
  assert.deepEqual([...shapes].sort(), ['A', 'B', 'D', 'F']);
  const a = events.find((e) => e[1] === 'A' && e[2] === 1);
  const f = events.find((e) => e[1] === 'F' && e[2] === 1);
  assert.ok(f[0] - a[0] >= o.minHold, 'each hold lasts min-hold frames');
});

test('plan: frame rate changes frames, not seconds', () => {
  const at = (fps) => plan(loadCues(CUES), opts(['--fps', String(fps)]))
    .find((e) => e[1] === 'D' && e[2] === 1)[0];
  assert.ok(at(25) >= at(24) && at(48) > at(24));
});

test('bpy job: names the object, keys and passes Python', () => {
  const o = parseArgs([...BASE, '--object', 'Face', '--out', 'x.py',
    '--save', 'talk.blend']);
  const text = bpyScript(plan(loadCues(CUES), o), o);
  assert.match(text, /^# Written by viseme-keys\.mjs/);
  for (const w of ['import bpy', 'EVENTS =', 'OBJECT = "Face"',
    'PREFIX = "Mouth_"', 'keyframe_insert', 'shape_keys.key_blocks',
    'save_as_mainfile', 'scene.render.fps']) {
    assert.ok(text.includes(w), w);
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-'));
  const file = path.join(dir, 'apply.py');
  fs.writeFileSync(file, text);
  const r = spawnSync('python3', ['-I', '-m', 'py_compile', file]);
  assert.equal(r.status, 0, String(r.stderr));
});

test('run: dry run prints JSON; a file is written otherwise', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-'));
  const cues = path.join(dir, 'c.json');
  fs.writeFileSync(cues, CUES);
  const out = JSON.parse(run(['--cues', cues, '--fps', '24', '--dry-run']));
  assert.equal(out.cues, 6);
  const py = path.join(dir, 'a.py');
  run(['--cues', cues, '--fps', '24', '--object', 'Face', '--out', py]);
  assert.ok(fs.existsSync(py));
});

// Blender itself, or a Python that can import the bpy module (set
// B3_BPY_PYTHON to its path; plain python3 is tried too).
function runner() {
  if (spawnSync('blender', ['--version']).status === 0) {
    return (file) => ['blender', ['-b', '--factory-startup', '--python',
      file]];
  }
  for (const py of [process.env.B3_BPY_PYTHON, 'python3']) {
    if (py && spawnSync(py, ['-I', '-c', 'import bpy']).status === 0) {
      return (file) => [py, ['-I', file]];
    }
  }
  return null;
}

test('blender: runs the job when Blender or bpy is available', (t) => {
  const make = runner();
  if (!make) return t.skip('neither Blender nor the bpy module is here');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-'));
  const cues = path.join(dir, 'c.json');
  fs.writeFileSync(cues, CUES);
  const py = path.join(dir, 'a.py');
  run(['--cues', cues, '--fps', '24', '--object', 'Face', '--out', py]);
  const setup = [
    'import bpy',
    'bpy.ops.wm.read_factory_settings(use_empty=True)',
    'bpy.ops.mesh.primitive_plane_add()',
    'ob = bpy.context.object; ob.name = "Face"',
    'ob.shape_key_add(name="Basis")',
    ...[...'ABCDEFGH'].map((s) => `ob.shape_key_add(name="Mouth_${s}")`),
    'bpy.context.scene.render.fps = 24',
    `exec(open(${JSON.stringify(py)}).read())`,
    'act = ob.data.shape_keys.animation_data.action',
    'bag = act.layers[0].strips[0].channelbag(act.slots[0])',
    'pts = [k for f in bag.fcurves for k in f.keyframe_points]',
    'print("POINTS", len(pts),',
    '      all(k.interpolation == "LINEAR" for k in pts),',
    '      all(0 <= k.co[1] <= 1 for k in pts))',
  ].join('\n');
  const pre = path.join(dir, 'setup.py');
  fs.writeFileSync(pre, setup);
  const [cmd, args] = make(pre);
  const out = execFileSync(cmd, args, { encoding: 'utf8', cwd: dir });
  assert.match(out, /keyed 16 events on Face/);
  assert.match(out, /POINTS 16 True True/);
});
