// The render tools a box needs for the social order are checked before
// anything is installed: a box without them is told which are missing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = new URL('..', import.meta.url).pathname;

test('planted: an empty box is told what is missing, and nothing runs',
  () => {
    const bare = fs.mkdtempSync(path.join(os.tmpdir(), 'bare-'));
    const r = spawnSync('/bin/bash', ['tools/render-tools-setup.sh',
      '--check'], { cwd: root, encoding: 'utf8', env: { PATH: bare } });
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stdout, /missing: ffmpeg espeak-ng/);
  });
