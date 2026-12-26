// Every pack file named in a pack, an exam or a script exists.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { missingMentions } from './lib/pack-mentions.mjs';
import { ROOT } from './lib/five-services.mjs';

test('planted: a named pack file that is gone', () => {
  const have = ['skills/a/SKILL.md', 'skills/a/frameworks/kept.md'];
  const text = 'see `kept.md` and `gone.md`';
  assert.deepEqual(missingMentions(have,
    [['skills/a/SKILL.md', text]]), ['skills/a/SKILL.md: gone.md']);
});

test('planted: a relative path that misses its file', () => {
  const have = ['skills/a/playbooks/p.md', 'skills/b/kept.md'];
  const text = 'run (`../b/kept.md`) then [it](../../b/kept.md)';
  assert.deepEqual(missingMentions(have,
    [['skills/a/playbooks/p.md', text]]),
  ['skills/a/playbooks/p.md: ../b/kept.md']);
});

test('every pack file named in a pack, exam or script exists', () => {
  const tracked = execFileSync('git', ['ls-files'],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n')
    .filter((f) => f && fs.existsSync(path.join(ROOT, f)));
  const read = tracked.filter((f) => /^(skills|evals)\/.*\.(md|mjs)$/
    .test(f)).map((f) =>
    [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]);
  assert.deepEqual(missingMentions(tracked, read), []);
});
