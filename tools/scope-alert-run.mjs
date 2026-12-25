#!/usr/bin/env node
// usage: node --import tsx tools/scope-alert-run.mjs [unreadable]
// Live: the real worker process over a local PostgreSQL, on stand-in
// ports and a stand-in model command, with made-up records under the one
// client the gate file lets walk today: a budget and no scope. Proves
// that nothing is placed in the queue, and that the team and the client
// are told once each. The wait is the real one (30 minutes).
// `unreadable`: the content choice is left out instead, so the client's
// records cannot be read and it is never walked.
// Output: docs/verification/scope-alert.txt or unreadable-alert.txt.
import 'tsx';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as w from './lib/host-smoke-world.mjs';

// while the build runs, only the client the gate file names is walked (4cg)
const C = JSON.parse(fs.readFileSync(path.join(w.REPO, 'org/gate.json'),
  'utf8')).ownerSiteClient;
const MODE = process.argv[2] === 'unreadable'
  ? { id: 'unreadable', tries: 'stuck-read', out: 'unreadable-alert.txt',
    title: 'UNREADABLE CLIENT', omit: ['content-choice'],
    seen: 'the worker\'s own service could not read the client' }
  : { id: 'no-scope', tries: 'stuck-walk', out: 'scope-alert.txt',
    title: 'NO SCOPE', omit: [],
    seen: 'the worker\'s own service walked the client and held the walk' };
const OUT = path.join(w.REPO, 'docs/verification', MODE.out);
const lines = [], failed = [];
const say = (s) => { lines.push(s); console.log(s); };
const check = (ok, what) => {
  say(`${ok ? 'PASS' : 'FAIL'} ${what}`);
  if (!ok) failed.push(what);
};
const host = (args, env) => execFileSync(process.execPath,
  ['--import', 'tsx', ...args], { cwd: path.join(w.REPO,
    'packages/host-prod'), env, stdio: ['ignore', 'ignore', 'inherit'] });

async function watch(db, t0) {
  const count = (q) => Number(db.sql(`select count(*) from ${q}`));
  const alerts = () => count('host_kv where area = \'alerts\' and value '
    + `like '%work-stopped:${MODE.id}%'`);
  const told = () => count('host_kv where area = \'svc/client-message\' '
    + `and key like '%stopped/${MODE.id}%'`);
  const min = () => Math.round((Date.now() - t0) / 60_000);
  check(await w.until(() => count('host_kv where area = '
    + `'svc/${MODE.tries}'`) > 0, 3 * 60_000), MODE.seen);
  await w.pause(5 * 60_000);
  check(alerts() === 0 && told() === 0, `after ${min()} minutes nobody `
    + 'is told yet: a set-up under way is given its time');
  check(await w.until(() => alerts() > 0 && told() > 0, 32 * 60_000, 5000),
    `the team and the client are told after ${min()} minutes`);
  await w.pause(3 * 60_000);
  check(alerts() === 1, `one alert after ${min()} minutes: ${alerts()}`);
  check(told() === 1, `one message to the client: ${told()}`);
  check(count('queue_units where kind = \'agent-run\'') === 0,
    'no agent run was placed in the queue');
  say(`  alert: ${JSON.parse(db.sql('select value from host_kv where '
    + `area = 'alerts' and value like '%:${MODE.id}:%'`)).message}`);
  say(`  client reads: ${JSON.parse(db.sql('select value from host_kv '
    + `where area = 'svc/client-message' and key like '%${MODE.id}%'`))
    .en}`);
}

async function main() {
  const base = w.tempBase();
  say(`${MODE.title}, ${new Date().toISOString().slice(0, 10)}: the worker `
    + 'process as deployed, made-up records, no key, no paid call.');
  const db = await w.startPostgres(base);
  const config = path.join(base, 'host.json');
  fs.writeFileSync(config, JSON.stringify({ name: 'scope-run', health: {
    appPort: await w.freePort(), workerPort: await w.freePort() } }));
  const env = { ...w.hostEnv(base, db.url, await w.freePort()),
    MARKETING_HOST_CONFIG: config };
  delete env.ARABIC_TOOLS_DIR;
  delete env.MARKETING_OUTSIDE_TOOLS;
  let child;
  try {
    host(['src/cli.ts', 'migrate'], env);
    host(['scripts/scope-alert-seed.ts', C, ...MODE.omit], env);
    const log = fs.openSync(path.join(base, 'worker.log'), 'a');
    child = spawn(process.execPath, ['--import', 'tsx', 'src/cli.ts',
      'worker'], { cwd: path.join(w.REPO, 'packages/host-prod'), env,
      stdio: ['ignore', log, log] });
    await watch(db, Date.now());
  } finally {
    child?.kill('SIGTERM');
    await w.pause(5000);
    if (failed.length) {
      say(fs.readFileSync(path.join(base, 'worker.log'), 'utf8')
        .split('\n').slice(-30).join('\n'));
    }
    db.stop();
    fs.rmSync(base, { recursive: true, force: true });
  }
}

await main().catch((e) => check(false, `the run stopped: ${e.stack}`));
say(failed.length ? `RESULT: ${failed.length} check(s) FAILED`
  : 'RESULT: all checks passed');
fs.writeFileSync(OUT, `${lines.map((l) => l.replaceAll(w.REPO, '.'))
  .join('\n')}\n`);
process.exit(failed.length ? 1 : 0);
