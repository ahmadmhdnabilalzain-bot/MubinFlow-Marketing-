// The open Blender skills brought in under skills/external/blender-*
// (docs/standards/external-skills.md): the copies are the published ones,
// held by the right agents, carry no network call, and one tool runs
// headless when Blender is present (skipped, with the reason, when not).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sha256, filesUnder } from './lib/external-skills.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXT = path.join(ROOT, 'skills/external');
const NAMES = ['blender-core', 'blender-animation', 'blender-camera-framing',
  'blender-lighting-lookdev', 'blender-rendering', 'blender-compositing',
  'blender-export-pipelines', 'blender-asset-qa', 'blender-geometry-nodes',
  'blender-simulation', 'blender-video-editing'];
const TOOLS = ['camera_frame', 'turntable', 'render_batch', 'composite',
  'export_asset', 'check_export', 'qa_check', 'review_shots', 'gn_builder',
  'sim_setup', 'vse_edit', 'retarget', 'bake_action', 'loop_check',
  'env_report'];
const RUNNER = path.join(EXT, 'blender-core/scripts/run_in_blender.py');
const data = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/external-skills.json'), 'utf8')).skills;
const row = (n) => data.find((s) => s.name === n);
const pyFiles = NAMES.flatMap((n) => filesUnder(path.join(EXT, n))
  .filter((f) => f.endsWith('.py')).map((f) => path.join(EXT, n, f)));

function runner(args) {
  const r = spawnSync('python3', ['-I', RUNNER, ...args], {
    encoding: 'utf8', timeout: 240000 });
  const lines = (r.stdout ?? '').split('\n').filter((l) => l.startsWith('{'));
  return { code: r.status, last: lines.length
    ? JSON.parse(lines.at(-1)) : null, out: r.stdout, err: r.stderr };
}

test('every adopted skill is recorded from one published commit', () => {
  for (const n of NAMES) {
    const s = row(n);
    assert.ok(s, `${n} is not in org/external-skills.json`);
    assert.equal(s.licence, 'MIT', n);
    assert.equal(s.source.repo, 'EL4CTEO/blender-skills', n);
    assert.match(s.source.commit, /^[0-9a-f]{40}$/, n);
    const prov = fs.readFileSync(path.join(EXT, n, 'PROVENANCE.md'), 'utf8');
    assert.ok(prov.includes(s.source.commit), `${n}: provenance commit`);
    assert.ok(fs.existsSync(path.join(EXT, n, 'LICENSE')), `${n}: licence`);
  }
});

test('the copies are the published files, but for recorded removals', () => {
  for (const n of NAMES) {
    for (const f of row(n).files) {
      if (!f.upstream || f.upstream === f.sha256) continue;
      const known = (row(n).removed ?? []).some((r) => r.file === f.path);
      assert.ok(known, `${n}/${f.path} differs from the source unrecorded`);
    }
  }
});

test('the shared helper is the same file in every skill', () => {
  const hashes = new Set(NAMES.map((n) => sha256(fs.readFileSync(
    path.join(EXT, n, 'scripts/_bpyx.py')))));
  assert.equal(hashes.size, 1, 'a copy of _bpyx.py has diverged');
});

test('no adopted script opens a network connection', () => {
  const mods = 'urllib|socket|http|ftplib|smtplib|ssl|requests|webbrowser'
    + '|xmlrpc|telnetlib';
  const net = new RegExp(`^\\s*(import|from)\\s+(${mods})\\b`);
  assert.ok(pyFiles.length >= 25, 'scripts are missing');
  for (const f of pyFiles) {
    const bad = fs.readFileSync(f, 'utf8').split('\n')
      .filter((l) => net.test(l));
    assert.deepEqual(bad, [], `${path.relative(ROOT, f)}: network import`);
  }
});

test('only the runner starts a program, and only Blender', () => {
  const users = pyFiles.filter((f) => /\bsubprocess\b|os\.system|os\.popen/
    .test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(users.map((f) => path.relative(ROOT, f)),
    ['skills/external/blender-core/scripts/run_in_blender.py']);
});

test('the bridge is our own text and is held with the skills', () => {
  const bridge = row('_blender-bridge');
  assert.equal(bridge.own, true);
  for (const n of NAMES) {
    assert.deepEqual(row(n).agents, bridge.agents, `${n}: holders differ`);
  }
  for (const a of bridge.agents) {
    const text = fs.readFileSync(path.join(ROOT, 'agents', a, 'agent.md'),
      'utf8');
    for (const n of ['_blender-bridge', ...NAMES]) {
      assert.ok(text.includes(`skills/external/${n}"`),
        `${a} does not hold ${n}: npm run gen`);
    }
  }
});

test('the bridge names the rules where skills/blender wins', () => {
  const text = fs.readFileSync(path.join(EXT, '_blender-bridge/SKILL.md'),
    'utf8');
  for (const word of ['Cost and approval', 'Sound', 'Lens', 'Web delivery',
    'Samples and cost', 'Colour', 'Judging']) {
    assert.ok(text.includes(`**${word}`), `the bridge lost "${word}"`);
  }
});

test('the runner lists the adopted tools without starting Blender', (t) => {
  const r = runner(['--list']);
  if (r.code === null) return t.skip(`python3 not usable: ${r.err}`);
  assert.equal(r.code, 0, r.err);
  assert.equal(r.last.ok, true);
  assert.deepEqual(Object.keys(r.last.tools).sort(), [...TOOLS].sort());
  assert.equal(r.last.tools.track_camera, undefined);
});

function blenderPath() {
  const r = runner(['--which']);
  return r.code === 0 && r.out.trim() ? r.out.trim() : null;
}

test('three adopted tools run headless on a small scene', (t) => {
  const exe = blenderPath();
  if (!exe) return t.skip('Blender was not found: set BLENDER_EXE to run');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'blender-adopt-'));
  const blend = path.join(dir, 'scene.blend');
  const build = 'import bpy; bpy.ops.mesh.primitive_cube_add(size=1); '
    + 'm = bpy.data.materials.new("M"); '
    + 'bpy.context.object.data.materials.append(m); '
    + 'bpy.ops.object.camera_add(location=(4,-4,3)); '
    + 'bpy.context.scene.camera = bpy.context.object; '
    + `bpy.ops.wm.save_as_mainfile(filepath=${JSON.stringify(blend)})`;
  const made = runner(['--empty', '--expr', build]);
  assert.equal(made.code, 0, made.out + made.err);
  const env = runner(['--blend', blend, '--tool', 'env_report']);
  assert.equal(env.code, 0, env.out);
  assert.match(env.last.blender, /^5\.[23]\./);
  const fit = runner(['--blend', blend, '--tool', 'camera_frame',
    '--require-pass', '--', '--objects', 'Cube', '--create', 'Fit',
    '--activate', '--save', path.join(dir, 'fit.blend')]);
  assert.equal(fit.code, 0, fit.out);
  assert.equal(fit.last.pass, true);
  assert.ok(fit.last.fill > 0.5 && fit.last.fill <= 1.01,
    `fill ${fit.last.fill}`);
  const qa = runner(['--blend', path.join(dir, 'fit.blend'), '--tool',
    'qa_check', '--require-pass', '--', '--objects', 'Cube', '--profile',
    'render']);
  assert.equal(qa.code, 0, qa.out);
  assert.equal(qa.last.pass, true);
  assert.equal(qa.last.objects.Cube.faces, 6);
  fs.rmSync(dir, { recursive: true, force: true });
});
