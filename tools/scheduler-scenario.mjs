process.env.MF_USAGE_SERVICE ??= 'social-campaigns';
// Live run of the scheduler (LEDGER 4kg, 4qt, 4qz) over a file store:
// a delivered client with no host, and a client whose site is served by
// a local HTTP server. The scheduler runs at simulated day 0, 30, 90 and
// after the site goes up. Nothing leaves this machine: messages go to
// an outbox folder, the "domain" is a local server.
//   node --import tsx tools/scheduler-scenario.mjs
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gatedFetch } from './lib/usage.mjs';
import { openFileHost } from '../packages/host-file/src/index.ts';
import { marketingOpenJob, marketingRaiseNoHost } from
  '../packages/marketing/src/marketing/index.ts';
import { runScheduler, writeBuild } from
  '../packages/site-deploy/src/index.ts';
import { schedulerDeps } from './lib/scheduler-wiring.mjs';
import { gatedFetch } from './lib/usage.mjs';

const DAY = 86_400_000, OP = 'operator-own';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sched-run-'));
const say = (s) => process.stdout.write(`${s}\n`);
const sys = { kind: 'system', id: 'scenario' };
const PAGE = '<!doctype html><title>Demo Bakery</title><h1>Demo Bakery</h1>';
let serving = null;
const server = http.createServer((_q, r) => {
  if (serving === null) { r.statusCode = 404; r.end('not here'); }
  else r.end(serving);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const port = server.address().port;

const o = await openFileHost(path.join(tmp, 'host'));
if (!o.ok) throw new Error(o.message);
const store = o.host.ports.store;
let skew = 0, t = 0;
const start = Date.UTC(2026, 11, 1, 9, 0, 0);
const now = () => new Date(start + skew + 1000 * t++).toISOString();
const env = { store, now };
const clients = [['demo-bakery', 'C-0007', 'owner@demobakery.example'],
  ['demo-florist', 'C-0008', 'owner@demoflorist.example']];
await store.create(OP, 'client-number', { client: OP, n: 7, owner: OP,
  at: now() });
const jobs = {};
for (const [c, n, email] of clients) {
  await store.create(c, 'client-file', { client: c, number: n,
    strict: true, createdAt: now() });
  await store.create(c, 'signup-account', { client: c,
    business: c, email, createdAt: now() });
  const j = await marketingOpenJob(env, { client: c, kind: 'website',
    title: 'Site', by: sys });
  jobs[c] = j.ok ? j.job.number : '';
}
// the bakery: delivered, no host yet. The florist: a domain is named.
await store.transaction('demo-bakery', (tx) => marketingRaiseNoHost(tx,
  'demo-bakery', jobs['demo-bakery'], now()));
await store.create('demo-bakery', 'job-hosting', { client: 'demo-bakery',
  jobNumber: jobs['demo-bakery'], host: 'none-yet', registrar: 'not yet '
  + 'chosen', dnsHolder: 'unknown', at: now(), by: sys });
await store.create('demo-florist', 'job-hosting', { client: 'demo-florist',
  jobNumber: jobs['demo-florist'], host: 'cloudflare', registrar: 'uae',
  domain: 'demoflorist.example', dnsHolder: 'cloudflare', at: now(),
  by: sys });
const builds = path.join(tmp, 'builds');
writeBuild({ root: builds, name: jobs['demo-florist'].toLowerCase() },
  [{ path: 'index.html', bytes: new TextEncoder().encode(PAGE) }]);

const d = schedulerDeps({ host: o.host, folder: path.join(tmp, 'sched'),
  builds, now, hostIp: '198.51.100.7',
  http: async (r) => {
    const res = await gatedFetch(`http://127.0.0.1:${port}${new URL(r.url)
      .pathname}`);
    return { status: res.status, headers: {},
      body: new Uint8Array(await res.arrayBuffer()) };
  },
  resolver: { a: async () => ['198.51.100.7'], cname: async () => [] } });
const outbox = path.join(tmp, 'sched', 'outbox');

async function run(label) {
  say(`\n=== ${label} (simulated ${new Date(start + skew).toISOString()
    .slice(0, 16)}Z) ===`);
  const r = await runScheduler(d);
  for (const c of r.clients.filter((x) => x.client !== OP)) {
    say(`${c.client}: reminders=${JSON.stringify(c.reminders)} `
      + `live=${JSON.stringify(c.live)} sent=${JSON.stringify(c.sent)} `
      + `held=${JSON.stringify(c.held)} problems=${c.problems.length}`);
  }
  const files = fs.existsSync(outbox) ? fs.readdirSync(outbox).sort() : [];
  say(`outbox now holds ${files.length} message(s)`);
}
await run('day 0: nothing is due but the first live check (site down)');
await run('day 0 again: a second run does nothing twice');
skew = 30 * DAY + DAY;
await run('day 31: the 30-day reminder is due');
await run('day 31 again: nothing is sent twice');
skew = 91 * DAY;
await run('day 91: the 90-day reminder is due');
serving = PAGE;
skew = 91 * DAY + 4 * DAY;
await run('site is up: the live check passes, the client is told once');
await run('site is up, again: no check, no second message');

say('\n=== OUTBOX (development transport; nothing was sent) ===');
for (const f of fs.readdirSync(outbox).sort()) {
  say(`--- ${decodeURIComponent(f.replace(/_/g, '%'))}`);
  say(fs.readFileSync(path.join(outbox, f), 'utf8'));
}
say('=== ACTORS FILED (job history, every client) ===');
const by = {};
for (const [c] of clients) {
  const ev = await store.list(c, 'job-history');
  for (const e of ev.ok ? ev.records : []) {
    const k = `${e.record.kind} by ${e.record.by.kind}:${e.record.by.id}`;
    by[k] = (by[k] ?? 0) + 1;
  }
}
for (const [k, n] of Object.entries(by).sort()) say(`${n} x ${k}`);
const person = Object.keys(by).filter((k) => / by person:/.test(k));
say(person.length === 0 ? 'no person actor was filed' : 'PERSON ACTOR!');
await o.host.close();
server.close();
fs.rmSync(tmp, { recursive: true, force: true });
