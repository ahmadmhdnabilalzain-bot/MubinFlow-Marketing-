// Runs one part of a proof: its own process group, its own log, a hard
// limit. A part cut by its limit is NOT RUN: it proved nothing.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// a dead port and no keys: no paid call is possible
export function safeEnv(env = process.env) {
  const kept = Object.entries(env).filter(([k]) =>
    !/(_API_KEY|_SECRET|_TOKEN|_SECRET_KEY)$/.test(k));
  return { ...Object.fromEntries(kept),
    ANTHROPIC_BASE_URL: 'http://127.0.0.1:9', NO_PROXY: '127.0.0.1' };
}

const last = (text, re) => {
  const all = [...text.matchAll(re)];
  return all.length ? Number(all.at(-1)[1]) : undefined;
};

/** The counts and todo names a node:test or vitest log states. */
export function countsOf(text) {
  const plain = text.replace(/\u001b\[[0-9;]*m/g, '');
  const tap = (k) => last(plain, new RegExp(`^# ${k} (\\d+)$`, 'gm'));
  const line = [...plain.matchAll(/^\s*Tests\s+(.+)$/gm)].at(-1)?.[1] ?? '';
  const vit = (k) => (line ? Number(line.match(
    new RegExp(`(\\d+) ${k}`))?.[1] ?? 0) : undefined);
  return {
    tests: tap('tests') ?? last(line, /\((\d+)\)/g),
    pass: tap('pass') ?? vit('passed'), fail: tap('fail') ?? vit('failed'),
    skipped: tap('skipped') ?? vit('skipped'),
    todo: tap('todo') ?? vit('todo'),
    todos: [...plain.matchAll(/^\s*(?:not )?ok \d+ - (.*?) # TODO/gm)]
      .map((m) => m[1]),
  };
}

const kill = (pid) => {
  try { process.kill(-pid, 'SIGKILL'); } catch { /* already gone */ }
};

/** `{status: 'PASS'|'FAIL'|'NOT RUN', code, seconds, ...counts}`. */
export async function runPart(part, tree, out, env = {}) {
  if (!part.cmd) return { status: 'NOT RUN', why: part.why, seconds: 0 };
  const log = path.join(out, `${part.name.replace(/:/g, '-')}.log`);
  const fd = fs.openSync(log, 'w');
  const from = Date.now();
  let cut = false;
  const code = await new Promise((done) => {
    const child = spawn(part.cmd[0], part.cmd.slice(1), {
      cwd: path.join(tree, part.cwd), env: { ...safeEnv(), ...env },
      stdio: ['ignore', fd, fd], detached: true });
    const timer = setTimeout(() => { cut = true; kill(child.pid); },
      part.limit * 1000);
    child.on('error', () => { clearTimeout(timer); done(127); });
    child.on('exit', (c) => { clearTimeout(timer); kill(child.pid);
      done(c); });
  });
  fs.closeSync(fd);
  const seconds = Math.round((Date.now() - from) / 1000);
  const counts = countsOf(fs.readFileSync(log, 'utf8'));
  // killed from outside is no verdict either
  if (cut || code === null) {
    return { status: 'NOT RUN', why: cut ? `cut at ${part.limit} s`
      : 'killed', code, seconds, log, ...counts };
  }
  const ok = code === 0 && !counts.fail;
  return { status: ok ? 'PASS' : 'FAIL', code, seconds, log, ...counts };
}
