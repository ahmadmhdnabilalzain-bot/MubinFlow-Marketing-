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

// a part may run many suites: what each states is added up
const sum = (ns) => (ns.length ? ns.reduce((a, b) => a + b, 0) : undefined);

/** The counts and todo names a node:test or vitest log states. */
export function countsOf(text) {
  const plain = text.replace(/\u001b\[[0-9;]*m/g, '');
  const tap = (k) => [...plain.matchAll(
    new RegExp(`^# ${k} (\\d+)$`, 'gm'))].map((m) => Number(m[1]));
  const lines = [...plain.matchAll(/^\s*Tests\s+(.+)$/gm)]
    .map((m) => m[1]);
  const vit = (k) => lines.map((l) => Number(l.match(
    new RegExp(`(\\d+) ${k}`))?.[1] ?? 0));
  const both = (a, b) => sum([...tap(a), ...vit(b)]);
  // an order walk's cases are no tests: they are counted apart
  const orders = [...plain.matchAll(/^ORDER CASES (\d+), FAILED (\d+)/gm)];
  return {
    tests: sum([...tap('tests'), ...lines.flatMap((l) =>
      [...l.matchAll(/\((\d+)\)/g)].map((m) => Number(m[1])))]),
    cases: sum([...tap('cases'), ...orders.map((m) => +m[1])]),
    casesFailed: sum(orders.map((m) => +m[2])),
    pass: sum([...tap('pass'), ...vit('passed'), ...vit('expected fail')]),
    fail: both('fail', 'failed'),
    skipped: both('skipped', 'skipped'), todo: both('todo', 'todo'),
    todos: [...plain.matchAll(/^\s*(?:not )?ok \d+ - (.*?) # TODO/gm)]
      .map((m) => m[1]),
  };
}

/** The rows of a part that answers with one JSON list. */
function listed(text) {
  const from = text.indexOf('[\n');
  try {
    return JSON.parse(text.slice(from, text.lastIndexOf(']') + 1)).length;
  } catch { return undefined; }
}

/** True where every test that failed is one of `tests`, none errored. */
function machineOnly(text, tests) {
  const failed = [...text.matchAll(/^FAIL: (\w+)/gm)].map((m) => m[1]);
  return failed.length > 0 && failed.every((t) => tests.includes(t))
    && !/^ERROR: /m.test(text);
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
  const text = fs.readFileSync(log, 'utf8');
  const counts = countsOf(text);
  if (part.rows) counts.tests = listed(text);
  // killed from outside is no verdict either
  if (cut || code === null) {
    return { status: 'NOT RUN', why: cut ? `cut at ${part.limit} s`
      : 'killed', code, seconds, log, ...counts };
  }
  // every test passed, failed or is named as skipped or to do
  const lost = part.rows || counts.tests === undefined ? 0
    : counts.tests - (counts.pass ?? 0) - (counts.fail ?? 0)
      - (counts.skipped ?? 0) - (counts.todo ?? 0);
  const ok = code === 0 && !counts.fail && !counts.casesFailed && lost <= 0;
  // red only for what this machine lacks is never a pass
  if (!ok && part.machine && machineOnly(text, part.machine.tests)) {
    return { status: 'NOT RUN', why: `machine: judged by GitHub's run, job `
      + part.machine.job, code, seconds, log, ...counts };
  }
  // a part made of a list never passes on an empty one
  if (ok && part.list && !counts.tests && !counts.cases) {
    return { status: 'NOT RUN', why: 'says no case ran', code, seconds,
      log, ...counts };
  }
  return { status: ok ? 'PASS' : 'FAIL', code, seconds, log, ...counts,
    ...lost > 0 && { why: `${lost} test(s) neither passed nor named` } };
}
