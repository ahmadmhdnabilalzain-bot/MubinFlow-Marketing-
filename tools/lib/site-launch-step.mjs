// The launch steps of a website order (W-GO-LIVE), called by the order's
// own port: staging, live, roll back, the dry run and the watch over a
// live form. It reads the order file and its build, calls the coded
// steps of packages/site-deploy and records what happened on the order.
// deps: { env, http, options (DeployOptions), bundle, tell, tools }.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { buildRecordOf, folderSha } from './build-folder.mjs';
import { deliveredCopy, releaseProblems } from './build-match.mjs';
import { BACK, LIVE, STAGING } from './site-launch-due.mjs';

const pkg = (p) => import(new URL(`../../packages/site-deploy/src/${p}`,
  import.meta.url).href);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const wait = (message, more = {}) => ({ ok: false, code: 'not-connected',
  message: `site launch: ${message}`, ...more });

/** The order file replaced whole, with `change` applied to what stands. */
export function note(file, change) {
  writeAtomic(file, `${JSON.stringify(change(readJson(file)), null, 2)}\n`);
}
const keep = (file, patch) => note(file, (o) => ({ ...o,
  siteLaunch: { ...o.siteLaunch, ...patch } }));

async function siteOf(order, file, jobNumber) {
  const build = buildRecordOf(order);
  const dir = build && path.resolve(path.dirname(file), build.rec.buildDir);
  if (!dir || !fs.existsSync(dir)) return null;
  const { readBuildFiles } = await pkg('build-folder.ts');
  const server = `${dir}.server.json`;
  return { dir, stamp: build.stamp, site: { job: jobNumber,
    client: order.client, files: readBuildFiles(dir), config:
      fs.existsSync(server) ? fs.readFileSync(server, 'utf8') : null } };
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
    ...(r.steps ? { clientSteps: r.steps } : {}) };
  const was = readJson(file).siteLaunch?.problem;
  keep(file, { problem: { ...problem, at: new Date().toISOString() } });
  if (r.next === 'triage' && was?.message !== r.message) {
    await deps.tell?.(order.client, jobNumber, `${step}: ${r.message}`);
  }
  return wait(r.message, r.steps ? { clientSteps: r.steps } : {});
}

async function stage(ctx, at) {
  const { stageSite } = await pkg('launch/index.ts');
  const r = await stageSite({ site: at.site, stamp: at.stamp,
    env: ctx.deps.env ?? process.env, tools: toolsOf(ctx.deps),
    http: await httpOf(ctx.deps) });
  if (!r.ok) return failed(ctx, STAGING, r);
  keep(ctx.file, { staging: r.staged, problem: undefined });
  return { ok: true, note: `staging: ${r.staged.url}` };
}

/** The client's approval names the build folder as it stood then. */
async function approvalOf(order, at) {
  if (order.approved?.sha256 !== folderSha(at.dir)) return undefined;
  const { fingerprintOf } = await pkg('release.ts');
  return { fingerprint: fingerprintOf(at.site.files),
    at: order.approved.at };
}

const hostOf = (order) => ({ client: order.client,
  ref: order.hostAccess?.ref, accountId: order.hostAccess?.accountId });

/** Why the live step cannot start: access, domain, the approved page. */
function blocked(ctx) {
  const { order, file, deps } = ctx;
  const changed = releaseProblems(order, path.resolve(file),
    { copy: deliveredCopy(ctx.jobNumber) });
  if (changed.length) return changed.join('; ');
  if (!order.hosting?.domain) return 'the client has named no domain';
  if (!order.hostAccess?.ref || !deps.options) {
    return 'the client has not given access to their Cloudflare account '
      + '(the secure form, purpose site-host)';
  }
  return null;
}

async function live(ctx, at) {
  const why = blocked(ctx);
  if (why) return failed(ctx, LIVE, { code: 'not-connected', message: why });
  const { order, file, deps } = ctx;
  const env = deps.env ?? process.env;
  const { goLiveSite, SENDING } = await pkg('launch/index.ts');
  const state = order.siteLaunch ?? {};
  const r = await goLiveSite({ site: at.site, stamp: at.stamp,
    tools: toolsOf(deps), options: deps.options, host: hostOf(order),
    domain: order.hosting.domain, registrar: order.hosting.registrar,
    inbox: order.hosting.inbox ?? env.SITE_FORM_INBOX,
    mailSending: env[SENDING] === 'on',
    approved: await approvalOf(order, at),
    gates: `${at.stamp} filed through the flow's gates`,
    state, save: (s) => keep(file, s.prepared ? s
      : { ...s, prepared: undefined }) });
  if (!r.ok) return failed(ctx, LIVE, r);
  note(file, (o) => ({ ...o, live: true,
    siteLaunch: { ...o.siteLaunch, problem: undefined } }));
  return { ok: true, note: `live: ${r.url}` };
}

/** One launch step of the order; a repeat of a done one changes
 * nothing. */
export async function siteLaunchStep({ file, step, jobNumber, deps = {} }) {
  const order = readJson(file);
  if (step === BACK) return rollbackStep({ file, jobNumber, deps });
  const ctx = { file, deps, order, jobNumber };
  const at = await siteOf(order, file, jobNumber);
  if (!at) return wait('the order has no built site on disk');
  return step === STAGING ? stage(ctx, at) : live(ctx, at);
}

/** Asked by one command; the runner, which holds the sealed access, takes
 * the site back at its next tick. */
export const askRollback = (file) => keep(file,
  { rollbackAsked: Date.now() });

export async function rollbackStep({ file, jobNumber, deps }) {
  const order = readJson(file);
  if (!deps.options || !order.hostAccess?.ref) {
    return wait('the client\'s host access is not connected');
  }
  const { rollbackSite } = await pkg('launch/index.ts');
  const r = await rollbackSite({ options: deps.options, job: jobNumber,
    host: hostOf(order), state: order.siteLaunch ?? {},
    save: (s) => keep(file, { ...s, prepared: undefined,
      rollbackAsked: undefined }) });
  // nothing to go back to: the request is dropped, not asked for ever
  if (r.code === 'nothing-to-roll-back') keep(file,
    { rollbackAsked: undefined });
  return r.ok ? { ok: true, note: `rolled back: ${r.url}` }
    : wait(r.message);
}

/** The dry run: names only, never a value. */
export async function planStep({ file, jobNumber, env = process.env }) {
  const order = readJson(file);
  const at = await siteOf(order, file, jobNumber);
  if (!at) return ['the order has no built site on disk'];
  const { planLaunch } = await pkg('launch/index.ts');
  return planLaunch({ job: jobNumber, env, hasForm: at.site.config !== null,
    domain: order.hosting?.domain, access: Boolean(order.hostAccess?.ref),
    inbox: Boolean(order.hosting?.inbox ?? env.SITE_FORM_INBOX) });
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
  const day = new Date(now).toISOString().slice(0, 10);
  if (bad && watch?.told !== day) await deps.tell(order.client, jobNumber,
    `${up.url}: ${bad}`);
  keep(file, { watch: { at: new Date(now).toISOString(),
    told: bad ? day : watch?.told } });
}
