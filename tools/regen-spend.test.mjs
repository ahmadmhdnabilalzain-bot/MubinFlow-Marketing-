// tools/lead/regen.sh never takes a spend row away: rows are money
// already paid. The generators are stood in; the git work is real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname);

test('a paid row written before or during a regeneration stays', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'regen-'));
  const bin = path.join(dir, 'bin');
  const repo = path.join(dir, 'repo');
  fs.mkdirSync(bin);
  fs.mkdirSync(path.join(repo, 'spend'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'lab/door-ab'), { recursive: true });
  const file = path.join(repo, 'spend/day.jsonl');
  fs.writeFileSync(file, 'old\n');
  fs.writeFileSync(path.join(repo, 'lab/door-ab/gated.json'), '{}\n');
  const git = (...a) => execFileSync('git', a, { cwd: repo });
  git('init', '-q');
  git('add', '-A');
  git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'x');
  fs.appendFileSync(file, 'paid\n');
  // the stand-in generators add a row, as a paid call would meanwhile
  for (const name of ['npm', 'node']) {
    fs.writeFileSync(path.join(bin, name), name === 'npm'
      ? '#!/bin/sh\necho meanwhile >> spend/day.jsonl\n' : '#!/bin/sh\n',
    { mode: 0o755 });
  }
  execFileSync('bash', [path.join(HERE, 'lead/regen.sh'), repo],
    { env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
  const rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
  assert.deepEqual(rows.slice(0, 2), ['old', 'paid']);
  assert.ok(rows.includes('meanwhile'));
});

test('a merge keeps the rows the other branch paid for', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'regen-'));
  const bin = path.join(dir, 'bin');
  const repo = path.join(dir, 'repo');
  fs.mkdirSync(bin);
  fs.mkdirSync(path.join(repo, 'spend'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'lab/door-ab'), { recursive: true });
  const file = path.join(repo, 'spend/day.jsonl');
  const git = (...a) => execFileSync('git',
    ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: repo });
  fs.writeFileSync(file, 'old\n');
  fs.writeFileSync(path.join(repo, 'lab/door-ab/gated.json'), '{}\n');
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'x');
  git('checkout', '-qb', 'other');
  fs.appendFileSync(file, 'theirs\n');
  git('commit', '-qam', 'their paid row');
  git('checkout', '-q', 'main');
  git('merge', '-q', '--no-ff', '--no-commit', 'other');
  for (const name of ['npm', 'node']) {
    fs.writeFileSync(path.join(bin, name), '#!/bin/sh\n', { mode: 0o755 });
  }
  execFileSync('bash', [path.join(HERE, 'lead/regen.sh'), repo],
    { env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
  git('commit', '-qm', 'merged');
  assert.equal(fs.readFileSync(file, 'utf8'), 'old\ntheirs\n');
  assert.equal(git('show', 'HEAD:spend/day.jsonl').toString(),
    'old\ntheirs\n');
});
