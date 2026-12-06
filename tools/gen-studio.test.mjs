import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';

const DIR = 'skills/studio-catalogue';
const FILE = `${DIR}/SKILL.md`;
const run = () => spawnSync('node', ['--import', 'tsx',
  'tools/gen-studio.mjs', '--check'], { encoding: 'utf8' });

test('the catalogue on disk is what the components generate', () => {
  assert.equal(run().status, 0);
});

test('gen:check fails when the catalogue is stale, and gen repairs it', () => {
  const was = fs.readFileSync(FILE, 'utf8');
  try {
    fs.writeFileSync(FILE, `${was}\nA stray line.\n`);
    const r = run();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /studio catalogue is stale/);
    execFileSync('node', ['--import', 'tsx', 'tools/gen-studio.mjs']);
    assert.equal(fs.readFileSync(FILE, 'utf8'), was);
  } finally {
    fs.writeFileSync(FILE, was);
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
  const stray = `${DIR}/stray.md`;
  try {
    fs.writeFileSync(stray, 'x\n');
    assert.equal(run().status, 1);
    execFileSync('node', ['--import', 'tsx', 'tools/gen-studio.mjs']);
    assert.ok(!fs.existsSync(stray));
  } finally {
    fs.rmSync(stray, { force: true });
  }
});
