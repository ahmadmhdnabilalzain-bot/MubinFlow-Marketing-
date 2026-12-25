// Under a test runner no real model client starts, whatever the
// environment holds: a test pays for nothing (4sm). A stand-in is a
// program in the temporary folder; anything else is refused at the
// client's start, and every child is pointed at a dead address.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const REFUSED = 'a test run may not start a real model client: '
  + 'hand it a stand-in (4sm)';
export const DEAD = 'http://127.0.0.1:9';

/** Whether this process is a test run, or a child of one. */
export function underTest(env = process.env, argv = process.argv,
  flags = process.execArgv) {
  return Boolean(env.VITEST || env.NODE_TEST_CONTEXT
    || flags.includes('--test') || /\.test\.[cm]?[jt]s$/.test(argv[1] ?? ''));
}

const real = (p) => { try { return fs.realpathSync(p); } catch { return ''; } };

/** The file `name` would run from `env.PATH`, or '' when none would. */
export function onPath(name, env = process.env) {
  return String(env.PATH ?? '').split(path.delimiter).filter(Boolean)
    .map((d) => path.join(d, name)).find((f) => fs.existsSync(f)) ?? '';
}

/** A program a test wrote itself: a file under the temporary folder. */
export function isStandIn(program) {
  const at = program ? real(program) : '';
  return at.startsWith(real(os.tmpdir()) + path.sep);
}

/** `env` as a child of a test run gets it. */
export function testEnv(env) {
  if (!underTest()) return env;
  return { ...env, ANTHROPIC_BASE_URL: DEAD,
    NO_PROXY: [env.NO_PROXY, '127.0.0.1'].filter(Boolean).join(',') };
}

/** Throws when a test run is about to start `program` for real. */
export function refuseRealClient(program) {
  if (underTest() && !isStandIn(program)) throw new Error(REFUSED);
}

/** Spread last into an Agent SDK query's options. */
export function heldStart(program, env) {
  if (!underTest()) return {};
  const start = () => { throw new Error(REFUSED); };
  return { env: testEnv(env),
    ...(isStandIn(program) ? {} : { spawnClaudeCodeProcess: start }) };
}
