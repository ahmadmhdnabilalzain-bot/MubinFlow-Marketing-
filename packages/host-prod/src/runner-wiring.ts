// The runner's wiring from the environment: what a host that starts it
// sets, named in docs/deploy/runner.md. Nothing here holds a value.
import { clientWords } from "./client-words";
import { clientPlace } from "./client-place";
import { hostTeamSeat } from "./team-decide-step";
import { jobPorts, reportJobs } from "./job-ports";
import { commentsOf } from "./comment-wiring";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { briefOfBook } from "./social-ports";
import { profileDoors, profileRecords } from "./client-profile";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { filesIn, loadTools, type OrderDeps,
} from "./runner-orders";
import { searchWiring, type Ask } from "./search-doors";
import { gscOf } from "./search-gsc";
import type { RunnerWiring } from "./runner-steps";
import type { LogoMakers } from "@payroll/marketing-worker-service";
import { logoWiring } from "./logo-wiring";
import { httpsMailTransport } from "./mail-transport";
import { reportMail } from "./runner-mail";
import { registerSchedule } from "./schedule-doors";
import { adsDoorsOf } from "./ads-doors";
import { adsMachine } from "./order-machines";
import { askOf, REPO } from "./model-ask";
import { hostReadBack } from "./read-back-wiring";
import { websiteMakers } from "./website-makers";
import { siteLaunchDoors } from "./site-launch";
import { barPorts, type BarPorts } from "./site-bar-step";

export { askOf };

type Env = Record<string, string | undefined>;

/** The order rules' watch over order files (`MARKETING_ORDERS_DIR`,
 * `<dir>/<client>/order.json`), made by the flow's own wiring in
 * `tools/lib`; absent when the folder or the wiring is not there. */
async function ordersOf(h: ProdHost, env: Env) {
  const dir = env.MARKETING_ORDERS_DIR;
  if (!dir) return undefined;
  const file = path.resolve(import.meta.dirname,
    "../../../tools/lib/scheduler-wiring.mjs");
  if (!fs.existsSync(file)) return undefined;
  const w = await import(pathToFileURL(file).href) as { flowWatch(o: {
    store: unknown; records: unknown;
    files(c: string): Record<string, string> }): never };
  return w.flowWatch({ store: h.ports.store,
    records: pgRecords(h.db, h.time.iso), files: filesIn(dir) });
}

/** The app's own zip delivery, loaded from the app's source when the
 * app is there (the runner may run beside it). */
async function deliverOf(h: ProdHost): Promise<RunnerWiring["deliver"]> {
  const file = path.resolve(import.meta.dirname,
    "../../../apps/web/src/server/zip-deliver.ts");
  if (!fs.existsSync(file)) return undefined;
  const m = await import(pathToFileURL(file).href) as {
    deliverSiteZip(k: unknown, i: never): Promise<{ ok: boolean }> };
  return (i) => m.deliverSiteZip({ ports: { store: h.ports.store } },
    i as never);
}

/** The address of the support page, named in the note that asks what
 * the issue is (LEDGER 4rm): the app's origin and base path; none when
 * the origin is not set (the note then names no link). */
export function supportLinkOf(env: Env): string | undefined {
  const origin = env.APP_ORIGIN?.trim().replace(/\/+$/, "");
  if (!origin) return undefined;
  const raw = env.MARKETING_BASE_PATH;
  const base = raw === undefined ? "/marketing"
    : raw.trim().replace(/^\/+|\/+$/g, "");
  return `${origin}${base && !base.startsWith("/") ? "/" : ""}${base}`
    + "/support";
}

/** The order watch with the support page's address on it. */
export function withSupportLink<W extends object>(w: W, env: Env):
W & { supportLink?: string } {
  const supportLink = supportLinkOf(env);
  return supportLink ? Object.assign(w, { supportLink }) : w;
}

/** The social content order's ports (LEDGER 4rr, 4sk): the job's own
 * over the host's records, the agents through the knowledge door. Only
 * when `MARKETING_SOCIAL_MODEL` and the folder for the pictures
 * (`MARKETING_SOCIAL_DIR`) are set, and the wiring is there. */
export async function socialOf(h: ProdHost, env: Env):
Promise<RunnerWiring["social"]> {
  const model = env.MARKETING_SOCIAL_MODEL;
  const base = env.MARKETING_SOCIAL_DIR;
  if (!model || !base) return undefined;
  const file = path.resolve(import.meta.dirname,
    "../../../tools/lib/social-order-wiring.mjs");
  if (!fs.existsSync(file)) return undefined;
  const w = await import(pathToFileURL(file).href) as {
    socialOrderWiring(o: { records: unknown; profile: unknown;
      model: string; base: string; jobsRoot: string; briefOf?: unknown;
      words?: unknown; place?: unknown }):
    Promise<{ ports: RunnerWiring["social"] }> };
  const jobsRoot = env.MF_JOBS_ROOT ?? path.join(base, "jobs");
  return (await w.socialOrderWiring({ profile: profileRecords(h),
    words: clientWords(h), place: clientPlace(h),
    records: pgRecords(h.db,
    h.time.iso), model, base, jobsRoot,
    briefOf: briefOfBook(h) })).ports;
}

/** The rules of the search order's approval, from org/approvals.json:
 * the matter's seat, who it is escalated to, and the returns allowed. */
export function searchRules(root = REPO) {
  const a = JSON.parse(fs.readFileSync(path.join(root,
    "org/approvals.json"), "utf8")) as { maxReturns: number;
    escalation: Record<string, string>;
    matters: Record<string, { seat: string }> };
  const seat = a.matters["performance"]!.seat;
  return { seat, escalateTo: a.escalation[seat]!,
    maxReturns: a.maxReturns };
}

/** The search orders of a client not yet whole, each with the moment
 * the host first saw it (kept once), for the scheduler's rules. */
function openSearch(h: ProdHost) {
  const records = pgRecords(h.db, h.time.iso);
  return async (client: string) => {
    const out: { order: string; since: string }[] = [];
    for (const { value: o } of await records.list<{ id: string;
      client: string; stuck?: string; closed?: boolean }>(
      "search-order")) {
      if (o.client !== client || o.stuck || o.closed) continue;
      await h.db.query("insert into host_kv values ('search-since', $1, "
        + "$2, $2) on conflict (area, key) do nothing",
      [`${client}/${o.id}`, h.time.iso()]);
      const r = await h.db.query("select value from host_kv where area = "
        + "'search-since' and key = $1", [`${client}/${o.id}`]);
      out.push({ order: o.id, since: String(r.rows[0]!.value) });
    }
    return out;
  };
}

/** Names in the host's report what the environment leaves out: the
 * order folder (no website order ticks without it) and the mail
 * provider (nothing is mailed, the rows stay queued). */
async function sayWhat(h: ProdHost, env: Env, tools: unknown,
  mail: RunnerWiring["mail"]): Promise<void> {
  const dir = env.MARKETING_ORDERS_DIR;
  if (!dir) h.setPart("runner:orders", "not-connected", "MARKETING_ORDERS_DIR "
    + "is not set: no website order ticks, and no reminder or close runs");
  else if (!tools) h.setPart("runner:orders", "not-connected",
    "MARKETING_ORDERS_DIR is set but the flow tools did not load: no "
    + "website order ticks");
  else h.setPart("runner:orders", "on", "MARKETING_ORDERS_DIR is set");
  await reportMail(h, mail?.transport ?? null, mail?.why ?? "");
}

const motionNote = (m: { motion: boolean; made3d: boolean }) => !m.motion
  ? "motion is not joined (a named gap: the client is not offered it)"
  : `motion is joined; ${m.made3d ? "made 3D can be rendered here"
    : "made 3D is not offered: no Blender was found on this host"}`;

/** What a test may stand in at the edge of the wiring: the model and
 * picture seams of the website makers, and the bar's ports. */
export type WiringSeams = { website?: object; bar?: BarPorts;
  conceptPath?: OrderDeps["conceptPath"];
  /** A walk's stand-in logo makers; production passes none. */
  logoMakers?: LogoMakers };

export async function wiringOf(h: ProdHost, env: Env = process.env,
  seams: WiringSeams = {}): Promise<RunnerWiring> {
  const orders = await ordersOf(h, env).catch(() => undefined);
  const tools = env.MARKETING_ORDERS_DIR ? await loadTools()
    .catch(() => null) : null;
  const deliver = tools ? await deliverOf(h).catch(() => undefined)
    : undefined;
  // the makers put a job's frame set among the client's own files
  const made = tools ? await websiteMakers(env,
    { clientFiles: h.ports.files, ...seams.website })
    .catch(() => null) : null;
  if (tools) h.setPart("runner:website-makers", made ? "on" : "not-connected",
    made ? `the makers run on the host's model door; ${motionNote(made)}`
      : "MF_JOBS_ROOT is not set: no website maker is connected");
  const social = await socialOf(h, env).catch(() => undefined);
  const ask = env.MARKETING_SEARCH_OUT
    ? await askOf(env, { service: "seo-geo" }).catch(() => null) : null;
  const search = ask ? { ...searchWiring({ ask, rules: searchRules(),
    out: env.MARKETING_SEARCH_OUT!, now: h.time.iso, gsc: gscOf(h),
    profile: (c) => profileDoors(h).block(c) }),
  open: openSearch(h) } : undefined;
  const schedule = await registerSchedule(h).catch(() => undefined);
  const mail = httpsMailTransport(env);
  await sayWhat(h, env, tools, mail);
  const comments = social?.comments || !tools ? undefined
    : await commentsOf(h, env).catch(() => undefined);
  const self: { w?: RunnerWiring } = {};
  const logo = logoWiring(h, () => self.w!, "runner",
    seams.logoMakers);
  // the ads order's doors, made once for the host (ads-doors.ts)
  const ads = await adsDoorsOf(h);
  const readBack = await hostReadBack(env);
  const teamSeat = await hostTeamSeat(env);
  const wired: RunnerWiring = { env, mail, readBack, teamSeat,
    ...(search ? { search } : {}),
    ...(schedule ? { schedule } : {}),
    logo: logo.machine, jobs: { ...logo.jobs, ...ads.jobs,
      ...(comments ? { comments } : {}) },
    campaigns: adsMachine(ads.ports, ads.env),
    watches: [ads.watch], steps: [ads.step],
    ...(tools ? { order: { files: filesIn(env.MARKETING_ORDERS_DIR!),
      tools, makers: { ...made?.makers,
        ...(env.MARKETING_SITE_STAGING_ACCOUNT_ID
          ? siteLaunchDoors(h, env) : {}) },
      ...(env.MF_JOBS_ROOT ? { jobsRoot: env.MF_JOBS_ROOT } : {}),
      ...(env.MARKETING_BUILDS_DIR ? { builds: env.MARKETING_BUILDS_DIR }
        : {}),
      ...(seams.conceptPath ? { conceptPath: seams.conceptPath }
        : {}) } } : {}),
    ...(deliver ? { deliver } : {}),
    ...(tools ? { bar: seams.bar ?? barPorts() } : {}),
    ...(social ? { social } : {}),
    ...(env.MARKETING_BUILDS_DIR ? { builds: env.MARKETING_BUILDS_DIR }
      : {}),
    ...(env.MARKETING_HOST_IP ? { hostIp: env.MARKETING_HOST_IP } : {}),
    ...(env.MARKETING_BASE_PATH !== undefined ? { base:
      env.MARKETING_BASE_PATH.replace(/\/+$/, "") } : {}),
    ...(orders ? { orders: withSupportLink(orders, env) } : {}) };
  self.w = wired;
  wired.rejoin = async () => {
    const fresh = await wiringOf(h, env, seams);
    Object.assign(wired, fresh, { rejoin: wired.rejoin });
  };
  reportJobs(h, jobPorts(h, wired));
  return wired;
}
