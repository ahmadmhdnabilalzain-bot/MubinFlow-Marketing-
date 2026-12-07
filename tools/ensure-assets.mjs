#!/usr/bin/env node
// Fetches the studio's assets when they are absent, so that the rendered
// tests run instead of being skipped. Idempotent: present assets are left
// alone and nothing is fetched. Exits 0 even when a fetch fails (the
// summary line of `tools/skip-line.mjs` then says what was skipped).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MARKER = 'packages/studio/assets/fonts/IBMPlexSans-Bold.woff2';

export const present = (root = ROOT) =>
  fs.existsSync(path.join(root, MARKER));

export function ensure(root = ROOT, run = execFileSync) {
  if (present(root)) return 'present';
  try {
    run('pnpm', ['--filter', '@payroll/marketing-studio', 'assets'],
      { cwd: root, stdio: 'inherit' });
  } catch {
    return 'failed';
  }
  return present(root) ? 'fetched' : 'failed';
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = ensure();
  console.log(`studio assets: ${r}`);
}
