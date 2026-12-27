// The launch steps of a website order (W-GO-LIVE), called by the order's
// own port: staging, live, roll back, the dry run and the watch over a
// live form. It reads the order file and its build, calls the coded
// steps of packages/site-deploy and records what happened on the order.
// deps: { env, http, options (DeployOptions), bundle, tell, tools }.
import { folderTalkProblems, orderTalkProblems }
  from './talk-gate.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { uaeToday } from './uae-today.mjs';
import { buildRecordOf, builtSite } from './build-folder.mjs';
import { deliveredCopy, releaseProblems } from './build-match.mjs';
import { inboxOf } from './launch-print.mjs';
import { heldInBuild } from './release-pictures.mjs';
import { BACK, LIVE, STAGING, ownLaunch, pagesUp, unsettled }
  from './site-launch-due.mjs';
import { keep, note, readJson, saveState, wait }
  from './site-launch-file.mjs';
import { productSetFaults, projectFaults, walkthroughFaults }
  from './site-owner-facts.mjs';
import { slug } from './site-build/pages/slug.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

export { note };

const pkg = (p) => import(new URL(`../../packages/site-deploy/src/${p}`,
  import.meta.url).href);

async function siteOf(order, file, jobNumber) {
  const build = buildRecordOf(order);
  const dir = build && path.resolve(path.dirname(file), build.rec.buildDir);
  if (!dir || !fs.existsSync(dir)) return null;
  return { stamp: build.stamp, site: { job: jobNumber,
    client: order.client, ...builtSite(dir) } };
}

// loaded when a form is bundled: the order port needs no bundler to tick
const bundled = async (config) => (await import(
  '../../packages/site-deploy/scripts/bundle.mjs')).bundleForm(config);
const toolsOf = (deps) => deps.tools ?? { bundle: deps.bundle
  ?? bundled, random: () => crypto.randomUUID(), now: Date.now };
const httpOf = async (deps) => {
  const { fetchHttp, withTimeout } = await pkg('http.ts');
  return deps.options?.http ?? deps.http ?? withTimeout(fetchHttp, 30_000);
};

/** Recorded on the order; our team is told once what to do. */
async function failed(ctx, step, r) {
  const { file, deps, order, jobNumber } = ctx;
  const problem = { step, message: r.message, code: r.code,
    ...(r.steps ? { clientSteps: r.steps } : {}),
    // every file, so the client's page can have all of them confirmed
    ...(r.files ? { files: r.files, hostKey: r.hostKey,
      stamps: r.stamps, attempt: r.attempt } : {}) };
  const was = readJson(file).siteLaunch?.problem;
  keep(file, { problem: { ...problem, at: new Date().toISOString() } });
  if (r.next === 'triage' && was?.message !== r.message) {
    await deps.tell?.(order.client, jobNumber, `${step}: ${r.message}`);
  }
  // every stuck launch is on the team's queue; waiting for the client's
  // own backup is their move, filed when they give it
  if (r.code !== 'host-backup-needed') {
    await deps.matter?.(order.client, jobNumber,
      `${step}: ${r.message}`,
      ['not-restored', 'no-earlier-version'].includes(r.code));
  }
  return wait(r.message, r.steps ? { clientSteps: r.steps } : {});
}

async function stage(ctx, at) {
  const { stageSite } = await pkg('launch/index.ts');
  const held = await heldByTalk(ctx, STAGING);
  if (held) return held;
  const r = await stageSite({ site: at.site, stamp: at.stamp,
    env: ctx.deps.env ?? process.env, tools: toolsOf(ctx.deps),
    http: await httpOf(ctx.deps) });
  if (!r.ok) return failed(ctx, STAGING, r);
  // what waits for a person stays said until one of the team clears it
  keep(ctx.file, { staging: r.staged,
    ...(ctx.order.siteLaunch?.failed?.code ? {} : { problem: undefined }) });
  return { ok: true, note: `staging: ${r.staged.url}` };
}

/** What the client approved, as recorded then. A record without the
 * fingerprint covers no form settings, so it approves nothing. */
const approvalOf = (order) => order.approved?.fingerprint
  ? { fingerprint: order.approved.fingerprint, at: order.approved.at,
    inbox: order.approved.inbox }
  : undefined;

const hostOf = (order) => ({ client: order.client,
  ref: order.hostAccess?.ref, accountId: order.hostAccess?.accountId });
/** A host the client chose that is not Cloudflare; else null. */
const elsewhere = (order) => {
  const t = order.hostAccess?.hostType;
  return t && t !== 'cloudflare' ? { client: order.client,
    ref: order.hostAccess.ref, type: t,
    facts: order.hostAccess.facts ?? {} } : null;
};

/** The built pages of our own site against its live products. */
export function ownSiteProductFaults(order, file) {
  if (order.ownSite !== true) return [];
  const rec = (order.records ?? []).findLast((r) =>
    r.artifact === 'website-build' && r.buildDir);
  const live = suiteRecordOf(order)?.live ?? [];
  if (!rec || live.length === 0) return [];
  const dir = path.resolve(path.dirname(path.resolve(file)), rec.buildDir);
  const pages = fs.readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith('.html')).map((f) => ({ file: f,
      html: fs.readFileSync(path.join(dir, f), 'utf8') }));
  return [...productSetFaults(pages, live),
    ...(live.some((n) => slug(n) === 'projects')
      ? [...projectFaults(pages), ...walkthroughFaults(pages)] : [])];
}

const NOT_FOUND = ['site-frame.notFoundTitle', 'site-frame.notFoundText'];

/** Why an Arabic-only site cannot go live yet, or null: its "page not
 * found" would be a bare number while those words wait for the Arabic
 * gate (5bf, 4wa). A two-language site shows them in English. */
export function arabicOnlyWordless(order) {
  const rec = (order.records ?? []).findLast((r) =>
    r.artifact === 'website-build' && r.buildDir);
  const arabicOnly = rec?.pages?.every((p) => !p.startsWith('en/'));
  const held = NOT_FOUND.filter((id) => rec?.englishOnArabic?.includes(id));
  return arabicOnly && held.length ? 'the site is in Arabic only and its '
    + `"page not found" words have not passed the Arabic gate (${
      held.join(', ')})` : null;
}

/** The talks that hold a launch: filed on the order, in its job folders
 * or in the client's own talks folder. */
async function talksOpen(order, deps) {
  const root = deps.jobsRoot ?? process.env.MF_JOBS_ROOT;
  try {
    // the app's talks: the host's door finds the order's jobs itself
    const app = await deps.talkShut?.(order.client, order.orderId);
    return [...(app ? [app] : []), ...orderTalkProblems(order, root),
      ...folderTalkProblems(
        root && path.join(root, 'clients', order.client, 'talks'))];
  } catch (e) {
    return [`the talks cannot be read, so nothing goes: ${e.message}`];
  }
}

/** Asked right before anything goes out: the refusal filed, or null. */
async function heldByTalk(ctx, step) {
  const open = await talksOpen(readJson(ctx.file), ctx.deps);
  return open.length ? failed(ctx, step, { code: 'not-connected',
    message: open.join('; ') }) : null;
}

/** Why the live step cannot start: access, domain, the approved page. */
function blocked(ctx) {
  const { order, file, deps } = ctx;
  const open = orderTalkProblems(order, ctx.jobsRoot, file);
  if (open.length) return open.join('; ');
  const changed = releaseProblems(order, path.resolve(file),
    { copy: deliveredCopy(ctx.jobNumber) });
  if (changed.length) return changed.join('; ');
  // 5bi: our own site never goes live without one of its products
  const left = ownSiteProductFaults(order, file);
  if (left.length) return left.join('; ');
  const wordless = arabicOnlyWordless(order);
  if (wordless) return wordless;
  if (!order.hosting?.domain) return 'the client has named no domain';
  if (!order.hostAccess?.ref || !deps.options) {
    return 'the client has not given access to their host '
      + '(the secure form, purpose site-host)';
  }
  return null;
}

/** The order is live: said once on the order, the problem cleared. */
async function up({ file, deps, order, jobNumber }, url) {
  await deps.matterDone?.(order.client, jobNumber);
  note(file, (o) => ({ ...o, live: true,
    siteLaunch: { ...o.siteLaunch, problem: undefined } }));
  return { ok: true, note: `live: ${url}` };
}

/** cPanel, Netlify, Vercel: the host's own connector, the switch and
 * our form receiver. */
async function liveElsewhere(ctx, at, host, own) {
  const { order, file, deps, jobNumber } = ctx;
  const { goLiveElsewhere } = await pkg('launch/index.ts');
  const backups = deps.backups?.(jobNumber);
  if (!backups) return failed(ctx, LIVE, { code: 'not-connected',
    message: 'there is no sealed store to keep the old site in' });
  const state = order.siteLaunch ?? {};
  const held = await heldByTalk(ctx, LIVE);
  if (held) return held;
  const r = await goLiveElsewhere({ own, site: at.site, stamp: at.stamp,
    tools: toolsOf(deps), options: deps.options, host,
    domain: order.hosting.domain,
    inbox: inboxOf(order, deps.env ?? process.env) ?? undefined,
    approved: approvalOf(order),
    gates: `${at.stamp} filed through the flow's gates`,
    state, save: saveState(file), backups, sleep: deps.sleep,
    // enquiries go to the inbox the client approved with the build
    receive: (files) => (deps.receive
      ? deps.receive({ client: order.client, job: jobNumber, files,
        orderDir: path.dirname(path.resolve(file)),
        ...(at.site.config === null ? {}
          : { inbox: inboxOf(order, deps.env ?? process.env) }) })
      : Promise.resolve({ ok: true, files })) });
  if (!r.ok) return failed(ctx, LIVE, r);
  // what the team's record should hold of how it went live
  if (r.note) await deps.tell?.(order.client, jobNumber, r.note);
  // the copies no way back needs any more start their 30 days
  await backups.retire?.(order.client,
    ['first-copy', ...(state.switch?.history ?? []).slice(-2)]);
  return up(ctx, r.url);
}

/** A switch that stopped part way is brought to a known end before
 * anything else is asked of the order. */
async function settled(ctx, step) {
  const { file, deps, order, jobNumber } = ctx;
  if (!unsettled(order)) return null;
  if (pagesUp(order)) return settledPages(ctx, step);
  const host = elsewhere(order);
  const backups = deps.backups?.(jobNumber);
  if (!host || !backups || !deps.options) {
    return failed(ctx, step, { code: 'not-restored', next: 'triage',
      message: 'a publish stopped part way and cannot be looked at: the '
        + 'access to the host is gone' });
  }
  const { settleElsewhere, resultOf } = await pkg('launch/index.ts');
  const out = await settleElsewhere({ options: deps.options, host, backups,
    domain: order.hosting?.domain, state: order.siteLaunch,
    save: saveState(file), sleep: deps.sleep });
  const bad = out && out.code !== 'nothing-changed' ? resultOf(out) : null;
  return bad ? failed(ctx, step, bad) : null;
}

/** Cloudflare's own, which needs no look at this run's build. */
async function settledPages({ file, deps, order, jobNumber }, step) {
  if (!deps.options) return failed({ file, deps, order, jobNumber }, step, {
    code: 'not-restored', next: 'triage', message: 'a publish stopped part '
      + 'way and cannot be looked at: the access to the host is gone' });
  const { settlePages } = await pkg('launch/index.ts');
  const r = await settlePages({ options: deps.options, job: jobNumber,
    host: hostOf(order), state: order.siteLaunch, save: saveState(file) });
  if (r.ok) return null;
  // the first tries only wait; after that it is the team's, and said
  return r.next === 'retry' ? wait(r.message)
    : failed({ file, deps, order, jobNumber }, step, r);
}

async function live(ctx, at) {
  const held = ctx.order.siteLaunch?.failed;
  if (held?.code) return failed(ctx, LIVE, { code: held.code,
    message: held.why, next: 'triage' });
  const own = ownLaunch(ctx.order);
  if (!own) {
    return wait('we do not put a client\'s website live: they get the '
      + 'zip, the guide and help in the chat');
  }
  const why = blocked(ctx);
  if (why) return failed(ctx, LIVE, { code: 'not-connected', message: why });
  const { order, file, deps } = ctx;
  const host = elsewhere(order);
  if (host) return liveElsewhere(ctx, at, host, own);
  const env = deps.env ?? process.env;
  const { goLiveSite, SENDING } = await pkg('launch/index.ts');
  const state = order.siteLaunch ?? {};
  const confirms = await deps.hostBackups?.({ ...hostOf(order),
    type: 'cloudflare', facts: {} }) ?? [];
  const shut = await heldByTalk(ctx, LIVE);
  if (shut) return shut;
  const r = await goLiveSite({ own, site: at.site, stamp: at.stamp,
    tools: toolsOf(deps), options: deps.options, host: hostOf(order),
    domain: order.hosting.domain, registrar: order.hosting.registrar,
    inbox: inboxOf(order, env) ?? undefined,
    mailSending: env[SENDING] === 'on',
    approved: approvalOf(order),
    gates: `${at.stamp} filed through the flow's gates`,
    state, save: saveState(file), confirms });
  return r.ok ? up(ctx, r.url) : failed(ctx, LIVE, r);
}

/** One launch step of the order; a repeat of a done one changes
 * nothing. */
const paused = (order) => order.siteLaunch?.release?.stopped === true;

export async function siteLaunchStep({ file, step, jobNumber, deps = {} }) {
  const before = readJson(file);
  const was = paused(before);
  const done = await runStep({ file, step, jobNumber, deps });
  let order = readJson(file);
  // ours was on record as live and no longer is: the order is not live
  if (before.siteLaunch?.live && !order.siteLaunch?.live && order.live) {
    note(file, (o) => ({ ...o, live: false }));
    order = readJson(file);
  }
  // said to the team at the moment of the way back that brought it on
  if (!was && paused(order)) await deps.tell?.(order.client, jobNumber,
    `${step}: Vercel no longer puts the client's own new releases on the `
    + 'domain by itself. A promote in their Vercel project turns it on '
    + 'again');
  return done;
}

async function runStep({ file, step, jobNumber, deps }) {
  const order = readJson(file);
  if (step === BACK) return rollbackStep({ file, jobNumber, deps });
  const ctx = { file, deps, order, jobNumber };
  const stuck = await settled(ctx, step);
  if (stuck) return stuck;
  ctx.order = readJson(file);
  const at = await siteOf(order, file, jobNumber);
  if (!at) return wait('the order has no built site on disk');
  const byTalk = await heldByTalk(ctx, step);
  if (byTalk) return byTalk;
  const held = await heldInBuild(file, ctx.order, at.site.files);
  if (held.length) {
    return failed(ctx, step, { code: 'picture-held', next: 'triage',
      message: `the site is held: it carries pictures the client has not `
        + `left in use (${held.join(', ')}); build it again without them` });
  }
  return step === STAGING ? stage(ctx, at) : live(ctx, at);
}

/** Asked by one command; the runner, which holds the sealed access, takes
 * the site back at its next tick. */
export const askRollback = (file) => keep(file,
  { rollbackAsked: Date.now() });

/** cPanel, Netlify, Vercel: our block out, or the release before. */
async function backElsewhere(ctx, host) {
  const { file, deps, order } = ctx;
  const { rollbackElsewhere } = await pkg('launch/index.ts');
  const backups = deps.backups?.(ctx.jobNumber);
  if (!backups) return wait('there is no sealed store of what was written');
  const r = await rollbackElsewhere({ options: deps.options, host,
    backups, domain: order.hosting?.domain, state: order.siteLaunch ?? {},
    save: saveState(file), sleep: deps.sleep,
    finish: saveState(file, { rollbackAsked: undefined }) });
  // said once, on the queue; asking again is a new request. A fault of
  // the host's passes, so that one is tried again at the next tick
  if (r.next !== 'retry') keep(file, { rollbackAsked: undefined });
  // asked, and there was nothing to do: our team is told, no more
  if (!r.ok && r.code === 'nothing-to-roll-back') {
    await deps.tell?.(order.client, ctx.jobNumber, `${BACK}: ${r.message}`);
    return wait(r.message);
  }
  if (!r.ok) return failed(ctx, BACK, r);
  if (!order.siteLaunch?.failed?.code) keep(file, { problem: undefined });
  await deps.matterDone?.(order.client, ctx.jobNumber);
  return { ok: true, note: 'rolled back' };
}

export async function rollbackStep({ file, jobNumber, deps }) {
  const order = readJson(file);
  if (!deps.options || !order.hostAccess?.ref) {
    return wait('the client\'s host access is not connected');
  }
  const host = elsewhere(order);
  if (host) return backElsewhere({ file, deps, order, jobNumber }, host);
  if (pagesUp(order)) {
    const stuck = await settledPages({ file, deps, order, jobNumber }, BACK);
    if (stuck) return stuck;
    return rollbackStep({ file, jobNumber, deps });
  }
  const { rollbackSite } = await pkg('launch/index.ts');
  const r = await rollbackSite({ options: deps.options, job: jobNumber,
    host: hostOf(order), state: order.siteLaunch ?? {},
    save: (s) => keep(file, { ...s, prepared: undefined,
      rollbackAsked: undefined }) });
  if (r.ok) {
    await deps.matterDone?.(order.client, jobNumber);
    return { ok: true, note: `rolled back: ${r.url}` };
  }
  // refused: the request is dropped, told and put on the queue; after a
  // fault of the host's it stays and is tried again
  if (r.next !== 'retry') keep(file, { rollbackAsked: undefined });
  return r.code === 'nothing-to-roll-back' ? wait(r.message)
    : failed({ file, deps, order, jobNumber }, BACK, r);
}

/** The dry run: names only, never a value. */
export async function planStep({ file, jobNumber, env = process.env }) {
  const order = readJson(file);
  const at = await siteOf(order, file, jobNumber);
  if (!at) return ['the order has no built site on disk'];
  const { planLaunch } = await pkg('launch/index.ts');
  return planLaunch({ job: jobNumber, env, hasForm: at.site.config !== null,
    domain: order.hosting?.domain, access: Boolean(order.hostAccess?.ref),
    inbox: Boolean(inboxOf(order, env)) });
}

/** For a release recorded without its form address. */
async function builtAction(order, file, jobNumber) {
  const at = await siteOf(order, file, jobNumber);
  const { formOf } = await pkg('launch/checks.ts');
  return formOf(at?.site.config ?? null)?.action;
}

const HOUR = 3_600_000;
/** The alert's second route: our own host reads each live form, with the
 * launch's secret, at most hourly. A stuck request or a form that is not
 * ready is told to our team once a day, mail or no mail. */
export async function watchLaunch({ file, jobNumber, deps }) {
  if (!deps?.tell) return;
  const order = readJson(file);
  const { live: up, watch } = order.siteLaunch ?? {};
  const now = (deps.tools?.now ?? Date.now)();
  if (!up?.mark || now - Date.parse(watch?.at ?? 0) < HOUR) return;
  // the live release's own form, whatever the newest build holds
  const action = up.action ?? await builtAction(order, file, jobNumber);
  if (!action) return;
  let said;
  try {
    const r = await (await httpOf(deps))({ method: 'GET',
      url: up.url + action,
      headers: { 'x-mf-launch-test': up.mark } });
    said = JSON.parse(new TextDecoder().decode(r.body));
  } catch { said = { ready: false, missing: ['no answer'] }; }
  const bad = [said.overdue ? `${said.overdue} form request(s) stuck; they `
    + 'are deleted at 7 days' : '',
  said.ready ? '' : `form not ready: ${(said.missing ?? []).join(', ')}`]
    .filter(Boolean).join('; ');
  const day = uaeToday(now);
  if (bad && watch?.told !== day) await deps.tell(order.client, jobNumber,
    `${up.url}: ${bad}`);
  keep(file, { watch: { at: new Date(now).toISOString(),
    told: bad ? day : watch?.told } });
}
