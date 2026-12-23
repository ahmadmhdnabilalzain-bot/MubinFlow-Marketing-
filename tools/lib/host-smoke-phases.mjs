// The five things the host smoke run proves (tools/host-smoke.mjs), each
// a phase over the same database, orders and hosts.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as w from './host-smoke-world.mjs';
import { gatedFetch } from './usage.mjs';

const MIN = 60_000;
const stood = (file) => fs.existsSync(path.join(path.dirname(file),
  'docs', 'concept-cards.json'));

/** Model calls metered for one order's job, from the usage lines. */
function calls(env, client) {
  const all = fs.readdirSync(env.MF_JOBS_ROOT, { recursive: true })
    .filter((f) => String(f).endsWith('usage.jsonl'));
  return all.flatMap((f) => fs.readFileSync(path.join(env.MF_JOBS_ROOT,
    String(f)), 'utf8').split('\n').filter(Boolean).map(JSON.parse))
    .filter((l) => l.outcome === 'ok' && l.job === w.JOB[client]).length;
}

/** A payment event the host's `paid` step takes up within a minute. */
function payEvent(c, client, n) {
  const value = JSON.stringify({ client, order: client, at:
    new Date().toISOString(), event: { id: `evt-${client}-${n}`,
    amountFils: 100 } });
  c.db.sql('insert into host_kv values (\'paid-events\', '
    + `'${client}/${client}/evt-${client}-${n}', '${value}', `
    + `'${new Date().toISOString()}')`);
}
const taken = (c, client) => c.db.sql('select count(*) from host_kv where '
  + `area = 'paid-events' and key like '${client}/%'`) === '0';

async function healthy(c, host) {
  const h = await w.until(host.health, 4 * MIN);
  c.check(h?.ok === true, `${host.name}: health answers ok`);
  const off = (h?.parts ?? []).filter((p) => p.state !== 'on');
  c.say(`  ${h?.parts.length} parts, ${off.length} off or not connected: `
    + off.map((p) => p.id).join(', '));
  return h;
}

async function start(c, name, extra) {
  const host = await w.startHost(c.base, c.env, name, extra);
  c.hosts.push(host);
  return host;
}

function seed(c) {
  execFileSync(process.execPath, ['--import', 'tsx',
    'packages/host-prod/scripts/host-smoke-seed.ts',
    ...Object.entries(w.JOB).map((p) => p.join('='))],
  { cwd: w.REPO, env: { ...c.env }, stdio: 'inherit' });
}

async function firstOrder(c) {
  c.say('\n1. Start, health, a first order');
  execFileSync('pnpm', ['--filter', '@payroll/marketing-host-prod',
    'migrate'], { cwd: w.REPO, stdio: 'ignore', env: { ...c.env,
    MARKETING_HOST_CONFIG: config(c) } });
  c.files = Object.fromEntries(['smoke-a'].map((n) =>
    [n, w.addOrder(c.env, n)]));
  seed(c);
  c.a = await start(c, 'host-a');
  await healthy(c, c.a);
  c.check(await w.until(() => stood(c.files['smoke-a']), 3 * MIN),
    'order smoke-a took its first step (concept cards filed)');
  c.check(calls(c.env, 'smoke-a') > 0, `its model calls went to the `
    + `stand-in: ${calls(c.env, 'smoke-a')} metered`);
  c.check(await w.until(() => filed(c, 'smoke-a') > 0, 6 * MIN),
    'its record (concept cards) reached the client\'s store');
}

const filed = (c, client) => Number(c.db.sql('select count(*) from records '
  + `where client = '${client}' and collection = 'document'`));
const jobState = (c, client) => JSON.parse(c.db.sql('select value from '
  + `host_kv where area = 'svc/job-state' and key like '${client}/`
  + "website-order:%'") || 'null');

function config(c) {
  const file = path.join(c.base, 'migrate.json');
  fs.writeFileSync(file, '{}');
  return file;
}

const lt = (c) => w.pidsOf(`HTTPServer --port ${c.ltPort}`);

async function toolGone(c) {
  c.say('\n2. LanguageTool killed');
  const before = lt(c);
  c.check(before.length === 1, 'the host runs one LanguageTool of its own');
  const keep = setInterval(() => lt(c).forEach((p) => {
    try { process.kill(p, 'SIGKILL'); } catch { /* gone */ }
  }), 250);
  c.files['smoke-b'] = w.addOrder(c.env, 'smoke-b');
  await w.pause(2000);
  payEvent(c, 'smoke-b', 1);
  c.check(await w.until(() => taken(c, 'smoke-b'), 2 * MIN),
    'the payment of order smoke-b was taken while LanguageTool was down');
  await w.pause(10_000);
  c.check(!stood(c.files['smoke-b']), 'order smoke-b waits: no step made');
  const alert = c.db.sql('select count(*) from host_kv where '
    + 'area = \'alerts\' and key like \'%tool-missing:website:languagetool%\'');
  c.check(Number(alert) > 0, 'the team has an alert naming languagetool');
  told(c);
  clearInterval(keep);
  await toolBack(c);
}

/** What the client of the held order was told. */
function told(c) {
  const said = c.db.sql('select value from host_kv where area = '
    + '\'svc/client-message\' and value like \'%smoke-b%\'');
  c.check(!/working on/i.test(said) && /not under way yet/i.test(said),
    'its client is told it waits, never that work has started');
}

/** The tool is back: the order is taken up with no second payment. */
async function toolBack(c) {
  const answers = () => gatedFetch(`http://127.0.0.1:${c.ltPort}/v2/`
    + 'languages').then((r) => r.ok).catch(() => false);
  c.check(await w.until(answers, 2 * MIN, 500) && c.a.text()
    .includes('starting again'), 'the host started LanguageTool again');
  const t0 = Date.now();
  const since = () => Math.round((Date.now() - t0) / 1000);
  // taken up: its first model call, within one tick of the runner
  const up = await w.until(() => calls(c.env, 'smoke-b') > 0, 3 * MIN, 500);
  const s = since();
  c.check(up && s <= 75, `order smoke-b was taken up ${s} s after `
    + 'LanguageTool answered again');
  const got = await w.until(() => stood(c.files['smoke-b']), 3 * MIN);
  c.check(got, `order smoke-b took its step ${since()} s after `
    + 'LanguageTool answered again');
}

async function twoHosts(c) {
  c.say('\n3. A second host over the same database and orders');
  c.b = await start(c, 'host-b');
  await healthy(c, c.b);
  c.check(lt(c).length === 1 && c.b.text().includes('using the one'),
    'the second host uses the LanguageTool already running');
  c.files['smoke-c'] = w.addOrder(c.env, 'smoke-c');
  payEvent(c, 'smoke-c', 1);
  c.check(await w.until(() => stood(c.files['smoke-c']), 3 * MIN),
    'order smoke-c took its step');
  await w.pause(MIN + 5000);
  c.check(filed(c, 'smoke-c') === filed(c, 'smoke-a'),
    'its records are filed once each');
  c.check(calls(c.env, 'smoke-c') === calls(c.env, 'smoke-a'),
    `smoke-c made ${calls(c.env, 'smoke-c')} model calls, as one order on `
    + `one host did (${calls(c.env, 'smoke-a')}): no step ran twice`);
  const twice = c.db.sql('select count(*) from (select key from host_kv '
    + 'where area = \'runner\' group by key having count(*) > 1) x');
  const owners = c.db.sql('select count(distinct split_part(value, \' \', 1))'
    + ' from host_kv where area = \'runner\'');
  c.check(twice === '0' && Number(owners) >= 1, 'each clock slot has one '
    + `owner; ${owners} runner(s) took slots`);
  process.kill(c.b.child.pid, 'SIGTERM');
  c.say(`  host-b stopped: ${JSON.stringify(await c.b.exit)}`);
}

async function terminate(c) {
  c.say('\n4. SIGTERM during a running step, then a restart');
  fs.writeFileSync(c.env.SMOKE_SLOW, '15');
  c.files['smoke-d'] = w.addOrder(c.env, 'smoke-d');
  payEvent(c, 'smoke-d', 1);
  const running = () => w.pidsOf('host-smoke-claude.mjs -p').length > 0;
  c.check(await w.until(running, 3 * MIN, 500),
    'a step of order smoke-d is running (model call in flight)');
  const t0 = Date.now();
  process.kill(c.a.child.pid, 'SIGTERM');
  const end = await Promise.race([c.a.exit, w.pause(5 * MIN)]);
  const s = Math.round((Date.now() - t0) / 1000);
  c.check(end !== undefined, `the host ended ${s} s after SIGTERM: `
    + JSON.stringify(end));
  await w.pause(3000);
  c.check(stood(c.files['smoke-d']), 'the running step was finished and '
    + 'filed before the end');
  const left = [...lt(c), ...w.pidsOf('src/cli.ts app'),
    ...w.pidsOf('host-smoke-claude.mjs -p')];
  c.check(left.length === 0, `no process left behind (${left.length})`);
  await restart(c);
}

async function restart(c) {
  fs.rmSync(c.env.SMOKE_SLOW);
  c.files['smoke-e'] = w.addOrder(c.env, 'smoke-e');
  payEvent(c, 'smoke-e', 1);
  c.a = await start(c, 'host-a-again');
  await healthy(c, c.a);
  c.check(await w.until(() => stood(c.files['smoke-e']), 3 * MIN),
    'work that came while the host was down (smoke-e) is taken up');
  c.check(calls(c.env, 'smoke-d') === calls(c.env, 'smoke-a'),
    'the finished step of smoke-d was not made again');
  process.kill(c.a.child.pid, 'SIGTERM');
  c.check(await Promise.race([c.a.exit, w.pause(2 * MIN)]) !== undefined,
    'an idle host ends on SIGTERM');
}

function quiet(c) {
  const errors = c.hosts.flatMap((h) => h.text().split('\n'))
    .filter((l) => l.includes('"level":"error"'));
  c.check(errors.length === 0, `no step of any host failed `
    + `(${errors.length} error lines)`);
  if (errors.length) c.say(errors[0].slice(0, 600));
}

export async function phases(c) {
  await firstOrder(c);
  await toolGone(c);
  await twoHosts(c);
  await terminate(c);
  quiet(c);
}
