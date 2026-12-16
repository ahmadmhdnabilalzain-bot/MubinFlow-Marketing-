// The delivery end on the command line (LEDGER 4lo, 4lc): hosting,
// adjustments, the final approval and the live check of our own site.
// Each step calls the packages' own functions, the same ones the web
// app's job page calls; nothing here judges. The records are kept in a
// store folder beside the order file. Run with `node --import tsx`.
import fs from 'node:fs';
import path from 'node:path';

const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;

async function open(file, order) {
  const m = await import(pkg('marketing/src/marketing/index.ts'));
  const h = await import(pkg('host-file/src/index.ts'));
  const r = await h.openFileHost(`${file}.store`,
    { allowInsideRepository: true });
  if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
  const store = r.host.ports.store;
  const env = { store, now: () => new Date().toISOString() };
  const client = order.client;
  const at = env.now();
  await store.create('operator-own', 'client-number',
    { client: 'operator-own', n: 1, owner: client, at });
  await store.create(client, 'client-file', { client, number: 'C-0001',
    strict: true, createdAt: at });
  const had = await store.list(client, 'job');
  let job = had.ok ? had.records[0]?.record : undefined;
  if (!job) {
    const o = await m.marketingOpenJob(env, { client, kind: 'website',
      title: `${client} website`, ...(order.orderId
        ? { order: order.orderId } : {}),
      by: { kind: 'person', id: 'lead' } });
    if (!o.ok) throw new Error(o.message);
    job = o.job;
  }
  return { m, env, store, client, job: job.number,
    close: () => r.host.close() };
}

const say = (r, ok) => {
  if (r.ok) { console.log(ok); return; }
  console.log(`REFUSED ${r.message ?? r.code}`);
  process.exitCode = 1;
};
const own = { kind: 'client', id: 'owner' };

/** The command of a delivery step; true when it was one. */
export async function deliveryCommand(cmd, file, arg, opts) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const w = await open(path.resolve(file), order);
  try {
    if (cmd === 'hosting') {
      const h = JSON.parse(fs.readFileSync(arg, 'utf8'));
      const r = await w.m.marketingHostingAnswered(w.env, w.client, w.job,
        own, h);
      say(r, `RECORDED hosting ${h.host}`);
      for (const s of r.steps ?? []) console.log(`STEP ${s.en}`);
    } else if (cmd === 'file-build') {
      const d = JSON.parse(fs.readFileSync(arg, 'utf8'));
      const r = await w.m.marketingSaveVersion(w.env,
        { kind: 'agent', id: 'web-developer' }, { client: w.client,
          jobNumber: w.job, envelope: { ...d.envelope, client: w.client },
          body: d.body });
      say(r, `FILED the build as ${r.key}`);
    } else if (cmd === 'adjust') {
      const a = JSON.parse(fs.readFileSync(arg, 'utf8'));
      const r = a.round
        ? await w.m.marketingDoneAdjustment(w.env,
          { kind: 'agent', id: 'web-developer' }, { client: w.client,
            jobNumber: w.job, round: a.round }, a.change)
        : await w.m.marketingAdjustmentAsked(w.env, w.client, w.job, own,
          a.request);
      say(r, a.round ? `RECORDED round ${a.round} done`
        : `RECORDED adjustment round ${r.round}`);
    } else if (cmd === 'approve') {
      const r = await w.m.marketingFinalApproval(w.env, own, {
        client: w.client, jobNumber: w.job,
        version: Number(opts.version), at: w.env.now(),
        approvedBy: { name: opts.by ?? 'owner', role: 'owner' },
        proof: 'the approve command of the flow tool' });
      say(r, `RECORDED approval of version ${opts.version}`);
    } else if (cmd === 'live-check') {
      await liveCheck(w, opts);
    } else if (cmd === 'launch') {
      const p = await w.m.marketingLaunchProblems(w.store, w.client, w.job);
      console.log(p.length ? p.map((x) => `OPEN ${x}`).join('\n')
        : 'LAUNCH may close');
      if (p.length) process.exitCode = 1;
    } else return false;
  } finally { await w.close(); }
  return true;
}

async function liveCheck(w, o) {
  const d = await import(pkg('site-deploy/src/index.ts'));
  const dir = path.resolve(o['pages-dir'] ?? '.');
  const pages = fs.readdirSync(dir).filter((n) => /\.(html|txt)$/.test(n))
    .map((n) => ({ path: n === 'index.html' ? '/' : `/${n}`,
      bytes: fs.readFileSync(path.join(dir, n)) }));
  const r = await d.marketingCheckLiveAndFile(w.env, w.client,
    { kind: 'person', id: 'lead' }, { http: d.withTimeout(d.fetchHttp, 15000),
      resolver: d.systemResolver }, { jobNumber: w.job, domain: o.domain,
      pointsAt: { type: o.type ?? 'A', content: o['points-at'] },
      version: Number(o.version ?? 1), pages });
  console.log(`${r.result.passed ? 'LIVE' : 'NOT LIVE'} ${o.domain}`);
  for (const p of r.result.problems) console.log(`PROBLEM ${p}`);
  say(r.filed, 'RECORDED the live check');
}
