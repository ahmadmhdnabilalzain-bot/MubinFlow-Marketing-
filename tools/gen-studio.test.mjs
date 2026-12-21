import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const DIR = 'skills/studio-catalogue';
const FILE = `${DIR}/SKILL.md`;
const run = (dir = DIR) => spawnSync('node', ['--import', 'tsx',
  'tools/gen-studio.mjs', '--check'], { encoding: 'utf8',
  env: { ...process.env, MF_STUDIO_DIR: dir } });
// the tests that write work in a copy: the repository is never touched
// (another test file reads it at the same time)
const copy = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-'));
  fs.cpSync(DIR, d, { recursive: true });
  return d;
};
const gen = (dir) => execFileSync('node', ['--import', 'tsx',
  'tools/gen-studio.mjs'], { env: { ...process.env, MF_STUDIO_DIR: dir } });

test('the catalogue on disk is what the components generate', () => {
  assert.equal(run().status, 0);
});

test('gen:check fails when the catalogue is stale, and gen repairs it', () => {
  const d = copy();
  const f = path.join(d, 'SKILL.md');
  const was = fs.readFileSync(f, 'utf8');
  try {
    fs.writeFileSync(f, `${was}\nA stray line.\n`);
    const r = run(d);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /studio catalogue is stale/);
    gen(d);
    assert.equal(fs.readFileSync(f, 'utf8'), was);
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
});

test('the catalogue is a skill of its own, linked from the pack', () => {
  const skill = fs.readFileSync(FILE, 'utf8');
  assert.match(skill, /^---\nname: studio-catalogue\ndescription:/);
  for (const f of fs.readdirSync(DIR).filter((x) => x !== 'SKILL.md')) {
    assert.ok(skill.includes(`](${f}`), `SKILL.md links ${f}`);
  }
  const pack = fs.readFileSync('skills/motion-design/SKILL.md', 'utf8');
  assert.ok(pack.includes('](../studio-catalogue/SKILL.md)'));
  assert.ok(!fs.readdirSync('skills/motion-design')
    .some((f) => f.startsWith('studio-catalogue')));
});

test('a stray file in the skill is stale, and gen removes it', () => {
  const d = copy();
  const stray = path.join(d, 'stray.md');
  try {
    fs.writeFileSync(stray, 'x\n');
    assert.equal(run(d).status, 1);
    gen(d);
    assert.ok(!fs.existsSync(stray));
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
});
