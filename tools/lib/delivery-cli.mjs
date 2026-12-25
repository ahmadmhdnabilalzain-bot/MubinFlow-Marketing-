// The delivery end on the command line (LEDGER 4lo, 4lc): hosting,
// adjustments, the final approval and the live check of our own site.
// Each step calls the packages' own functions, the same ones the web
// app's job page calls; nothing here judges. The records are kept in a
// store folder beside the order file. Run with `node --import tsx`.
import fs from 'node:fs';
import path from 'node:path';
import { launchPrint } from './launch-print.mjs';
import {
  buildMatchProblems, deliveredCopy, releaseProblems,
} from './build-match.mjs';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { ownerJudges } from './judge-by.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { barCompareProblems } from './sector-bar-compare.mjs';
import { docOf } from './make-host.mjs';
import { pageRateProblems } from './page-rate.mjs';
import { orderTalkProblems } from './open-talk.mjs';

const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;

/** The version the owner passed on our own site, while it still stands. */
export function ownerPassed(order, file) {
  const version = buildRecordOf(order)?.rec.version
    ?? buildRecordOf(order)?.n;
  return ownerJudges(order) && version
    && barCompareProblems(order, version, file).length === 0
    ? version : undefined;
}

/** The newest build record takes the number its document was filed
 * under, so build-match, approval and launch name one version. */
function numberBuild(file, version) {
  const order = readOrderFile(file);
  const rec = buildRecordOf(order)?.rec;
  if (!rec) return;
  rec.version = version;
  writeOrderFile(file, order);
}

async function open(file, order) {
  const m = await import(pkg('marketing/src/marketing/index.ts'));
  const h = await import(pkg('host-file/src/index.ts'));
  const r = await h.openFileHost(`${file}.store`,
    { allowInsideRepository: true });
  if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
  const store = r.host.ports.store;
  const { evidenceNow } = await import('./visual-floor.mjs');
  // what an approval binds to, read from the order file as it is now
  const printed = () => launchPrint(
    JSON.parse(fs.readFileSync(file, 'utf8')), file);
  const env = { store, now: () => new Date().toISOString(),
    evidence: evidenceNow(), stands: async () => printed()?.fingerprint,
    ownerPassed: ownerPassed(order, file) };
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
      by: { kind: 'system', id: 'order-open' } });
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

/** `{request}` asks a round; `{round, change}` hands the change to the
 * reviewer's seat, whose pass alone ends it. */
async function adjust(w, order, file, arg, opts) {
  const a = JSON.parse(fs.readFileSync(arg, 'utf8'));
  if (!a.round) {
    const r = await w.m.marketingAdjustmentAsked(w.env, w.client, w.job,
      own, a.request);
    say(r, `RECORDED adjustment round ${r.round}`);
    return;
  }
  const { checkRound } = await import('./adjust-check.mjs');
  await checkRound(w, { order, file, round: a.round, change: a.change },
    opts);
}

/** The approved site joins the client's record (client memory), or
 * the line says why it did not. */
async function fileDelivery(order, file) {
  if (!order.clientRecord?.dir) return;
  const h = await import('./client-memory-hooks.mjs');
  const w = h.websitePiece(order);
  if (!w.piece) return console.log(`NOT FILED in client record: ${w.why}`);
  const ids = h.fileDelivered(order.clientRecord.dir, [w.piece]);
  console.log(ids.length ? `FILED ${ids[0]} in the client record`
    : 'already in the client record');
}

/** The folder that goes live: the delivered copy, else the build. */
function builtFolder(order, file, copy) {
  if (copy && fs.existsSync(copy)) return copy;
  const built = buildOf(order, file);
  return built && path.resolve(path.dirname(file), built.dir);
}

/** An order with a talk not confirmed is not passed or launched. */
function talksOpen(order, opts) {
  const root = opts['jobs-root'] ?? process.env.MF_JOBS_ROOT;
  return root && order.orderId
    ? orderTalkProblems(root, order.orderId) : [];
}

/** The command of a delivery step; true when it was one. */
export async function deliveryCommand(cmd, file, arg, opts) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const w = await open(path.resolve(file), order);
  try {
    if (cmd === 'hosting') {
      await hosting(w, JSON.parse(fs.readFileSync(arg, 'utf8')), opts);
    } else if (cmd === 'file-build') {
      const d = JSON.parse(fs.readFileSync(arg, 'utf8'));
      // a later build of the order is the next version, never version 1
      // again: the store refuses a version it already holds
      const had = (await docOf(w, 'website-build'))?.record.envelope.version;
      const version = Math.max(d.envelope.version, (had ?? 0) + 1);
      const r = await w.m.marketingSaveVersion(w.env,
        { kind: 'agent', id: 'web-developer' }, { client: w.client,
          jobNumber: w.job, envelope: { ...d.envelope, version,
            client: w.client }, body: d.body });
      say(r, `FILED the build as ${r.key}`);
      if (r.ok) numberBuild(file, version);
    } else if (cmd === 'floor') {
      const v = JSON.parse(fs.readFileSync(arg, 'utf8'));
      const r = await w.m.marketingFileFloorVerdict(w.env,
        { kind: 'agent', id: 'creative-director' },
        { ...v, client: w.client, jobNumber: w.job });
      say(r, `FILED floor ${v.subject} round ${v.round} on the job`);
    } else if (cmd === 'file-visual-floor') {
      const v = JSON.parse(fs.readFileSync(arg, 'utf8'));
      // a page is the job's own, whatever number the reviewer was given
      const r = await w.m.marketingFileVisualVerdict(w.env, { ...v,
        client: w.client, ...(v.kind === 'page' ? { subject: w.job } : {}) });
      say(r, `FILED visual floor ${v.kind} ${v.subject} ${v.version} on `
        + 'the job');
    } else if (cmd === 'adjust') {
      await adjust(w, order, path.resolve(file), arg, opts);
    } else if (cmd === 'approve') {
      // a concept binds the build (4qh)
      const unmatched = [...talksOpen(order, opts),
        ...buildMatchProblems(order, Number(opts.version),
          path.resolve(file), { copy: deliveredCopy(w.job) })];
      if (unmatched.length > 0) {
        for (const x of unmatched) console.log(`REFUSED ${x}`);
        process.exitCode = 1;
        return true;
      }
      const shown = launchPrint(order, path.resolve(file));
      const r = await w.m.marketingFinalApproval(w.env, own, {
        ...(shown ? { fingerprint: shown.fingerprint,
          ...(shown.inbox ? { inbox: shown.inbox } : {}) } : {}),
        client: w.client, jobNumber: w.job,
        version: Number(opts.version), at: w.env.now(),
        approvedBy: { name: opts.by ?? 'owner', role: 'owner' },
        proof: 'the approve command of the flow tool' });
      say(r, `RECORDED approval of version ${opts.version}`);
      if (r.ok) await fileDelivery(order, file);
    } else if (cmd === 'live-check') {
      await liveCheck(w, opts);
    } else if (cmd === 'launch') {
      // go-live: the folder is still the approved one (4qh)
      const p = [...talksOpen(order, opts),
        ...releaseProblems(order, path.resolve(file),
          { copy: deliveredCopy(w.job) }),
      ...await w.m.marketingLaunchProblems(w.store, w.client, w.job,
        { stands: await w.env.stands() }),
      ...await pageRateProblems(builtFolder(order, path.resolve(file),
        deliveredCopy(w.job)))];
      console.log(p.length ? p.map((x) => `OPEN ${x}`).join('\n')
        : 'LAUNCH may close');
      if (p.length) process.exitCode = 1;
    } else return false;
  } finally { await w.close(); }
  return true;
}

/** Where the client is pointed (LEDGER 4rz): we never choose, sell or
 * host; the zip's guide shows how, for the provider they chose. */
const GUIDE_PAGE = { cloudflare: 'cloudflare', 'uae-registrar': 'ae',
  godaddy: 'godaddy' };
const guideFor = (host) => `guide/${GUIDE_PAGE[host] ?? 'index'}.html in `
  + 'the zip shows, step by step, how to connect your own domain name '
  + 'and hosting; you buy them from the provider you choose';

/** Records the hosting answer and says what to do next to connect it
 * (the provider's guide, the route); without --ip and --cname the
 * provider is not looked up and no guide can be filled. */
async function hosting(w, h, o) {
  const dc = await import(pkg('domain-connect/src/index.ts'));
  const looked = o.ip && o.cname && h.domain && h.host !== 'none-yet';
  const deps = looked ? { http: dc.marketingLiveHttp,
    lookup: dc.dohLookup(dc.marketingLiveHttp), now: new Date(),
    records: { ip: o.ip, cname: o.cname },
    inviteTo: o.invite ?? 'operations@example.invalid',
    redirectUri: o.redirect ?? 'https://app.mubinflow.ae/domain',
    lang: o.lang === 'ar' ? 'ar' : 'en' } : null;
  const r = deps ? await dc.marketingHostingNext(w.env, w.client, w.job,
    own, h, deps) : await w.m.marketingHostingAnswered(w.env, w.client,
    w.job, own, h);
  say(r, `RECORDED hosting ${h.host}`);
  for (const s of r.steps ?? []) console.log(`STEP ${s.en}`);
  if (r.ok) console.log(`GUIDE ${guideFor(h.host)}`);
  const n = r.next;
  if (n?.kind === 'connect') {
    if (n.guide.ready) {
      for (const g of n.guide.steps) console.log(`GUIDE ${g.n}. ${g.text}`);
    } else console.log(`NEXT ${n.guide.text}`);
    if (n.route?.url) console.log(`LINK ${n.route.url}`);
    for (const s of n.route?.steps ?? []) console.log(`STEP ${s}`);
  } else if (r.ok && !n && h.domain && h.host !== 'none-yet') {
    console.log('NEXT to fill the provider guide with the site host\'s '
      + 'records, give --ip and --cname');
  }
}

async function liveCheck(w, o) {
  const d = await import(pkg('site-deploy/src/index.ts'));
  const pages = d.readBuild(path.resolve(o['pages-dir'] ?? '.'));
  const r = await d.marketingCheckLiveAndFile(w.env, w.client,
    { kind: 'system', id: 'live-check' },
    { http: d.withTimeout(d.fetchHttp, 15000),
      resolver: d.systemResolver }, { jobNumber: w.job, domain: o.domain,
      pointsAt: { type: o.type ?? 'A', content: o['points-at'] },
      version: Number(o.version ?? 1), pages });
  console.log(`${r.result.passed ? 'LIVE' : 'NOT LIVE'} ${o.domain}`);
  for (const p of r.result.problems) console.log(`PROBLEM ${p}`);
  say(r.filed, 'RECORDED the live check');
}
