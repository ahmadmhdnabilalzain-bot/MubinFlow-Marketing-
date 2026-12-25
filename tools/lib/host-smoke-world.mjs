// The world of the host smoke run (tools/host-smoke.mjs): a PostgreSQL in
// a temporary folder, the settings of a production host with no key in
// them, made-up paid orders and the host processes, started by start.sh.
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { cardOrder } from './card-steps-testkit.mjs';
import { gatedFetch } from './usage.mjs';

export const REPO = path.resolve(import.meta.dirname, '../..');
const PG = process.env.PG_BIN ?? newestPg();
const TOOLS = process.env.ARABIC_TOOLS_DIR ?? '/opt/arabic-tools';

/** The newest PostgreSQL installed: machines carry different versions. */
export function newestPg(root = '/usr/lib/postgresql') {
  const found = (fs.existsSync(root) ? fs.readdirSync(root) : [])
    .filter((v) => fs.existsSync(path.join(root, v, 'bin/initdb')))
    .sort((a, b) => Number(b) - Number(a));
  return path.join(root, found[0] ?? 'none-installed', 'bin');
}

export const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export const freePort = () => new Promise((done) => {
  const s = net.createServer().listen(0, '127.0.0.1', () => {
    const { port } = s.address();
    s.close(() => done(port));
  });
});

/** Lets others pass through `dir`; only ever adds bits (sticky kept). */
export function addPassage(dir) {
  const mode = fs.statSync(dir).mode & 0o7777;
  if (!(mode & 0o001)) fs.chmodSync(dir, mode | 0o011);
}

/** Runs a PostgreSQL program; it refuses to run as root. */
function pg(args, opts = {}) {
  const [cmd, ...rest] = process.getuid() === 0
    ? ['runuser', '-u', 'postgres', '--', ...args] : args;
  return execFileSync(cmd, rest, { encoding: 'utf8', ...opts });
}

export async function startPostgres(base) {
  const dir = path.join(base, 'pg');
  fs.mkdirSync(dir);
  fs.chmodSync(base, 0o711);
  // tools/tmp.mjs makes a private TMPDIR: postgres must pass through it
  if (process.getuid() === 0 && path.dirname(base) === os.tmpdir()) {
    addPassage(os.tmpdir());
  }
  if (process.getuid() === 0) execFileSync('chown', ['postgres', dir]);
  const port = await freePort();
  const data = path.join(dir, 'data');
  pg([`${PG}/initdb`, '-D', data, '-U', 'smoke', '--auth=trust'],
    { stdio: 'ignore' });
  pg([`${PG}/pg_ctl`, '-D', data, '-w', '-l', path.join(dir, 'log'), '-o',
    `-p ${port} -k ${dir} -h 127.0.0.1`, 'start'], { stdio: 'ignore' });
  const url = `postgres://smoke@127.0.0.1:${port}/postgres`;
  const sql = (q) => execFileSync(`${PG}/psql`, [url, '-AtX', '-c', q],
    { encoding: 'utf8' }).trim();
  const stop = () => pg([`${PG}/pg_ctl`, '-D', data, '-m', 'fast', 'stop'],
    { stdio: 'ignore' });
  return { url, sql, stop };
}

function fakeClaude(base) {
  const bin = path.join(base, 'bin');
  fs.mkdirSync(bin);
  const file = path.join(REPO, 'tools/lib/host-smoke-claude.mjs');
  fs.writeFileSync(path.join(bin, 'claude'),
    `#!/bin/sh\nexec "${process.execPath}" "${file}" "$@"\n`,
    { mode: 0o755 });
  return bin;
}

/** The host's whole environment: nothing of this shell's comes through,
 * so no key and no way out to the network. */
export function hostEnv(base, url, ltPort) {
  const dirs = { orders: 'orders', jobs: 'jobs', home: 'home' };
  for (const [k, v] of Object.entries(dirs)) {
    dirs[k] = path.join(base, v);
    fs.mkdirSync(dirs[k]);
  }
  const node = path.dirname(process.execPath);
  return { PATH: [fakeClaude(base), node, '/usr/bin', '/bin'].join(':'),
    HOME: dirs.home, LANG: 'C.UTF-8', DATABASE_URL: url,
    MARKETING_SECRETS_KEY: randomBytes(32).toString('base64'),
    MARKETING_ORDERS_DIR: dirs.orders, MF_JOBS_ROOT: dirs.jobs,
    SMOKE_SLOW: path.join(base, 'slow'), ARABIC_TOOLS_DIR: TOOLS,
    ARABIC_TOOLS_PYTHON: `${TOOLS}/venv/bin/python`,
    CAMELTOOLS_DATA: `${TOOLS}/camel_data`, LANGUAGETOOL_HEAP_MB: '768',
    LANGUAGETOOL_PORT: String(ltPort), MARKETING_OUTSIDE_TOOLS: 'required' };
}

/** A made-up paid order on the card path, in the client's folder. */
export const JOB = Object.fromEntries(['a', 'b', 'c', 'd', 'e']
  .map((x, i) => [`smoke-${x}`, `C-000${i + 1}-J001`]));

export function addOrder(env, client) {
  const made = path.dirname(cardOrder({ orderId: client,
    jobNumber: JOB[client],
    payments: [{ order: client, paid: true }] }));
  const dir = path.join(env.MARKETING_ORDERS_DIR, client);
  fs.cpSync(made, dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8')
    .replaceAll(made, dir));
  fs.rmSync(made, { recursive: true });
  env.SMOKE_ORDER ??= file;
  return file;
}

/** One host as production starts it: `start.sh` (migrate, then app). */
export async function startHost(base, env, name, extra = {}) {
  const appPort = await freePort();
  const config = path.join(base, `${name}.json`);
  fs.writeFileSync(config, JSON.stringify({ name,
    health: { appPort, workerPort: await freePort() } }));
  const log = path.join(base, `${name}.log`);
  const out = fs.openSync(log, 'a');
  const all = { ...env, ...extra, MARKETING_HOST_CONFIG: config };
  for (const k of Object.keys(all)) if (all[k] === '') delete all[k];
  const child = spawn('sh', ['packages/host-prod/deploy/start.sh'],
    { cwd: REPO, env: all, detached: true, stdio: ['ignore', out, out] });
  const exit = new Promise((done) => child.once('exit',
    (code, signal) => done({ code, signal })));
  const health = () => gatedFetch(`http://127.0.0.1:${appPort}/health`)
    .then((r) => r.json()).catch(() => null);
  return { name, child, exit, log, health,
    text: () => fs.readFileSync(log, 'utf8') };
}

/** Waits until `what` answers something true; null after `ms`. */
export async function until(what, ms, step = 1000) {
  for (const end = Date.now() + ms; Date.now() < end;) {
    const r = await what();
    if (r) return r;
    await pause(step);
  }
  return null;
}

export const pidsOf = (pattern) => {
  try {
    return execFileSync('pgrep', ['-f', pattern], { encoding: 'utf8' })
      .split('\n').filter(Boolean).map(Number);
  } catch { return []; }
};

export const tempBase = () => fs.mkdtempSync(path.join(os.tmpdir(),
  'host-smoke-'));
