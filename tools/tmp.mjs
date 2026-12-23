#!/usr/bin/env node
// Runs a test command with a temporary folder of its own and removes it
// afterwards, so no test leaves folders behind, pass or fail. The exit
// code is the command's. Usage: node tools/tmp.mjs [--tsx] <cmd> [args...]
// --tsx runs a node command with the TypeScript loader, for tests that
// import package sources.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Runs `cmd` with TMPDIR set to a new folder under `base`; resolves to
 * the exit code once the folder is gone. The name is short, because a
 * browser puts a socket inside it and socket paths are limited. */
export function withTmp(cmd, args, { base = os.tmpdir(), env = process.env,
  stdio = 'inherit' } = {}) {
  const dir = fs.mkdtempSync(path.join(base, 'mf-'));
  const child = spawn(cmd, args, { stdio, env: { ...env, TMPDIR: dir } });
  const pass = (s) => child.kill(s);
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP'];
  for (const s of signals) process.on(s, pass);
  return new Promise((resolve) => {
    const end = (code) => {
      for (const s of signals) process.off(s, pass);
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
      resolve(code);
    };
    child.on('error', (e) => { console.error(e.message); end(1); });
    child.on('close', (code) => end(code ?? 1));
  });
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  const tsx = argv[0] === '--tsx';
  const [cmd, ...args] = tsx ? argv.slice(1) : argv;
  if (!cmd) {
    console.error('usage: node tools/tmp.mjs [--tsx] <cmd> [args...]');
    process.exit(2);
  }
  process.exitCode = await withTmp(cmd,
    tsx ? ['--import', 'tsx', ...args] : args);
}
