#!/usr/bin/env node
// Two runs of each paid road at once, one of them stopped at a random
// moment: one buy each time. Run in the tree under proof; the walk lies
// beside this file as text, and in the tree's tools only while it runs.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const walk = new URL('./paid-pause.test.mjs.txt', import.meta.url);
const at = path.join(process.cwd(), 'tools', 'paid-pause.test.mjs');

fs.copyFileSync(walk, at, fs.constants.COPYFILE_EXCL);
try {
  process.exitCode = spawnSync(process.execPath, ['tools/tmp.mjs', '--tsx',
    'node', '--test', '--test-timeout=5000000',
    'tools/paid-pause.test.mjs'], { stdio: 'inherit' }).status ?? 1;
} finally {
  fs.rmSync(at, { force: true });
}
