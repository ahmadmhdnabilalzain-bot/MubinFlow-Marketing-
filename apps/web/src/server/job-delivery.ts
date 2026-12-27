// The delivery end of a website job on the host (LEDGER 4lo, 4lt):
// what the client's job page shows and what its acts do. The rules
// are the packages' own functions; this file only reads the book and
// the Store and hands them over. Loaded by file address (load.ts).
import { keptFolder }
  from "@payroll/marketing-worker-service/kept-folder";
import { tooLong } from "@payroll/marketing-client-api/limits";
import {
  marketingAdjustmentAsked, marketingBuildFactsOf, marketingPeriodAt,
  marketingKeptAll, marketingUnreadTell,
  marketingTicketsOf, marketingFinalApproval,
  marketingHostingAnswered, marketingMayBuild, marketingOrderFacts,
  marketingStepAgent,
  MARKETING_NONE_YET_STEPS, MARKETING_HOST_CHOICES,
  type MarketingHostChoice, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import {
  fetchHttp, liveRetryIn, readBuildOf, runAutoLiveCheck, systemResolver,
  withTimeout, type AutoLiveDeps, type Http, type HostingAnswer,
  type LiveNotice,
} from "@payroll/marketing-site-deploy";
import {

  marketingConnectNext, marketingKeptGuides, marketingNeedGuide,
  marketingPlainProblems, marketingSiteCheck,
  type HostingDeps, type HostingNext, type Lang, dohLookup,
  marketingLiveHttp,
} from "@payroll/marketing-domain-connect";
import {
  marketingDayPeriodKey,
  type MarketingJobRequestRouting,
} from "@payroll/contract";
import { clockOf } from "../lib/job-clock";
import { uaeDayAt } from "../lib/uae-day";
import { endedFrom } from "../lib/ended";
import { loadServer } from "./load";
import type * as OrderNode from "./order-clock-node";
import {
  stageOf, stagingOf, timelineOf, type StageFacts,
} from "../lib/job-stage";
import { qualityOf, type BuildBody, type QaBody }
  from "../lib/job-quality";
import type { HostKit } from "./kit";
import { guardChange } from "./change-guard";
import { withinScope } from "./scope-guard";
import type { Seat } from "./seat";
import { buildGate, shownLaunch, standsNow, voidedAt }
  from "./build-gate";

const envOf = (k: HostKit): MarketingJobEnv => ({ store: k.ports.store,
  stands: standsNow, now: () => new Date().toISOString(),
  ...(k.ports.visualEvidence ? { evidence: k.ports.visualEvidence } : {}) });
const byClient = (s: Seat) => ({ kind: "client" as const,
  id: s.signer.userId });

/** The operator's own client: the guides built for providers that had
 * none are kept under it, for the next client (LEDGER 4mb). */
const operatorClient = () => process.env["MARKETING_OPERATOR_CLIENT"]
  ?? "operator-own";

/** The folder the deploy step writes a job's built files to. */
export const buildName = (job: string) => job.toLowerCase();
const buildsRoot = () => keptFolder("MARKETING_BUILDS_DIR");

/** What connecting a domain needs from the host: the site host's
 * records and our operations address; null when they are not set. */
export function hostingDeps(job: string, lang: Lang):
HostingDeps | null {
  const ip = process.env["MARKETING_SITE_HOST_IP"];
  const cname = process.env["MARKETING_SITE_HOST_CNAME"];
  const inviteTo = process.env["MARKETING_OPERATIONS_EMAIL"];
  if (!ip || !cname || !inviteTo) return null;
  const origin = process.env["APP_ORIGIN"] ?? "http://localhost:3000";
  return { http: marketingLiveHttp, lookup: dohLookup(
    marketingLiveHttp), now: new Date(), records: { ip, cname }, inviteTo,
  redirectUri: `${origin}/client/job/${job}`, lang };
}

async function nextOf(k: HostKit, h: { host: HostingAnswer["host"];
  domain?: string | undefined; registrar: string;
  dnsHolder: HostingAnswer["dnsHolder"] } | null, job: string,
deps: HostingDeps | null | undefined, lang: Lang):
Promise<(HostingNext & { records?: HostingDeps["records"];
  domain?: string }) | null> {
  if (!h || h.host === "none-yet" || !h.domain) return null;
  const provider = h.registrar || h.host;
  const base = deps === undefined ? hostingDeps(job, lang)
    : deps && { ...deps, lang };
  const d = base && { ...base, kept: await marketingKeptGuides(envOf(k),
    operatorClient()) };
  return d ? { ...await marketingConnectNext(h.domain, provider, d),
    records: d.records, domain: h.domain }
    : { kind: "connect", provider, route: null, guide: { ready: false,
      text: "the site host's records are not set",
      servedBy: marketingStepAgent("guide") },
    preparedBy: marketingStepAgent("connection"),
    note: "the site host's records are not set" };
}

/** The newest build's version, 0 when there is none; "unread" when the
 * documents cannot be read, which is never "none". */
async function builtVersion(s: HostKit["ports"]["store"], client: string,
  job: string): Promise<number | "unread"> {
  const d = await marketingKeptAll(s, client, "document", (x) =>
    x.jobNumber === job && x.envelope.artifact === "website-build");
  await marketingUnreadTell(s, client, new Date().toISOString());
  return d.is === "unread" ? "unread" : d.records.reduce((m, x) =>
    Math.max(m, x.record.envelope.version), 0);
}

type Doc = { envelope: { version: number; status: string }; body: unknown };

/** The latest document of one kind on the job, or null. */
async function latestDoc(s: HostKit["ports"]["store"], client: string,
  job: string, artifact: string): Promise<Doc | null> {
  const d = await s.list(client, "document", (x) => x.jobNumber === job
    && x.envelope.artifact === artifact);
  if (!d.ok) return null;
  const all = d.records.map((r) => r.record as unknown as Doc);
  return all.sort((a, b) => b.envelope.version
    - a.envelope.version)[0] ?? null;
}

/** The stage, the private link and the passed checks of the job. */
async function progressOf(s: HostKit["ports"]["store"], client: string,
  job: string, f: Omit<StageFacts, "checked">) {
  const [b, q] = await Promise.all([
    latestDoc(s, client, job, "website-build"),
    latestDoc(s, client, job, "qa-report")]);
  const qa = q && q.envelope.status === "signed-off"
    ? q.body as QaBody : null;
  const build = b ? b.body as BuildBody & { round: Parameters<
    typeof stagingOf>[0] } : null;
  const quality = qualityOf(qa, build);
  const facts = { ...f, checked: quality !== null };
  return { facts, quality, staging: stagingOf(build?.round) };
}

/** How the job ended: its history, or its site checked live. */
async function endedOf(s: HostKit["ports"]["store"], client: string,
  job: string, live: boolean) {
  const h = await s.list(client, "job-history", (x) => x.jobNumber === job);
  return endedFrom(h.ok ? h.records.map((r) => r.record) : [],
    live ? ["site-live"] : []);
}

/** What the job page shows, read in one place. */
export async function jobView(k: HostKit, client: string, job: string,
  deps?: HostingDeps | null, lang: Lang = "en") {
  const s = k.ports.store;
  const j = await s.get(client, "job", job);
  if (!j.ok) return null;
  // unread tasks: the day's own period, and the page says it
  let tasksUnread = false;
  const period = await marketingPeriodAt(s, client, uaeDayAt())
    .catch((x: Error) => {
      if (!x.message.endsWith("could not be read")) throw x;
      tasksUnread = true;
      return null;
    }) ?? marketingDayPeriodKey(uaeDayAt());
  // unread documents: the page says so and shows no verdict on them
  const gate = await marketingBuildFactsOf(s, client, job, period)
    .then((f) => marketingMayBuild(s, client, job, f))
    .catch((x: Error) => {
      if (!x.message.endsWith("could not be read")) throw x;
      return { ok: false as const, code: undefined, missing: [] };
    });
  const pay = await marketingOrderFacts(s, client, job);
  const [h, rounds, ap, lc, chat] = await Promise.all([
    s.get(client, "job-hosting", job),
    s.list(client, "job-adjustment", (x) => x.jobNumber === job),
    s.list(client, "job-approval", (x) => x.jobNumber === job),
    s.list(client, "job-live-check", (x) => x.jobNumber === job),
    s.get(client, "adjust-chat", job)]);
  const paid = pay.orders.find((o) => o.id === pay.order)?.paid === true;
  const next = await nextOf(k, h.ok ? h.record : null, job, deps, lang);
  const tickets = await marketingTicketsOf(s, client, job);
  const waiting = gate.missing.map((m) => m.artifact);
  const prog = await progressOf(s, client, job, { paid,
    documentsIn: waiting.length === 0, built: false,
    live: lc.ok && lc.records.at(-1)?.record.passed === true });
  const read = await builtVersion(s, client, job);
  const built = read === "unread" ? 0 : read;
  const now = new Date().toISOString();
  const node = await loadServer<typeof OrderNode>("order-clock-node.ts");
  const order = await node.orderClockFor(client, now, k.records);
  const facts = { ...prog.facts, built: built > 0,
    buildStarted: order?.stage === "building" };
  return { ended: await endedOf(s, client, job,
    lc.ok && lc.records.at(-1)?.record.passed === true),
  job: j.record, gate: { ok: gate.ok, code: gate.code ?? null,
    waiting }, order: pay.order ?? null, paid,
  hosting: h.ok ? h.record : null,
  rounds: rounds.ok ? rounds.records.map((r) => r.record) : [],
  approval: ap.ok ? ap.records.map((r) => r.record).sort((x, y) =>
    x.version - y.version || x.at.localeCompare(y.at)).at(-1) ?? null : null,
  shown: (await shownLaunch(client, job))?.fingerprint ?? null,
  voidedAt: (await voidedAt(client)) ?? null,
  live: lc.ok ? lc.records.map((r) => r.record).at(-1) ?? null : null,
  // LEDGER 4qy: no new order is shown, priced or paid
  requestRoutings: [] as MarketingJobRequestRouting[],
  chat: chat.ok ? chat.record.turns.slice(-20) : [],
  built, cannotRead: read === "unread" || tasksUnread,
  stage: { rows: timelineOf(facts), now: stageOf(facts),
    progress: clockOf(facts, { now, order }) },
  staging: prog.staging, quality: prog.quality,
  steps: MARKETING_NONE_YET_STEPS.map((x) => ({ id: x.id, en: x.en,
    ar: x.ar })),
  delivery: await zipOf(s, client, job),
  next, tickets: tickets.map((t) => ({ kind: t.kind, state: t.state })) };
}

/** The zip handed over for this job, if any (LEDGER 4qt). */
async function zipOf(s: HostKit["ports"]["store"], client: string,
  job: string) {
  const r = await s.list(client, "job-delivery", (x) => x.jobNumber === job);
  const d = r.ok ? r.records.at(-1)?.record : undefined;
  return d ? { name: d.name, bytes: d.bytes, at: d.at } : null;
}

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** The client's hosting answer, filed on the job. */
export async function saveHosting(k: HostKit, seat: Seat, client: string,
  job: string, f: FormData) {
  const host = text(f, "host") as MarketingHostChoice;
  const domain = text(f, "domain");
  const registrar = text(f, "registrar");
  const r = await marketingHostingAnswered(envOf(k), client, job,
    byClient(seat), { host, registrar,
      ...(domain ? { domain } : {}),
      dnsHolder: host === "cloudflare" ? "cloudflare"
        : host === "godaddy" ? "godaddy"
          : host === "uae-registrar" ? "uae-registrar" : "unknown" });
  if (!r.ok || host === "none-yet" || !domain) return r;
  // a provider with no guide opens the task that makes one (LEDGER 4mb)
  const g = await marketingNeedGuide(envOf(k), operatorClient(), client,
    job, registrar || host, domain);
  return g.ok || g.code === "not-a-guide-case" ? r : g;
}

/** Files a change request for the reading agent, which is paid for:
 * never an empty one, nor one too long to be taken (4za). */
async function keepWords(client: string, job: string, words: string) {
  if (!words || tooLong(words, "chat")) return;
  const notes = await loadServer<typeof import("./social-view-node")>(
    "social-view-node.ts");
  await notes.noteComment(client, { id: `site-${job}-${Date.now()}`,
    words, at: new Date().toISOString(), piece: job, order: "",
    service: "website" });
}

/** A change the client asks for: one round, one patch step. */
export async function askChange(k: HostKit, seat: Seat, client: string,
  job: string, f: FormData) {
  // the words are kept before anything is decided about them (4zh)
  await keepWords(client, job, text(f, "request").trim());
  return withinScope(job, text(f, "request"), async (words) =>
    await guardChange(k, seat, client, job, words)
      ?? marketingAdjustmentAsked(envOf(k), client, job, byClient(seat),
        words));
}

/** The client's approval of the final version. `posted` is what the page
 * showed: it counts only if it is what stands now. */
export async function approveFinal(k: HostKit, seat: Seat, client: string,
  job: string, posted = "") {
  const version = await builtVersion(k.ports.store, client, job);
  if (version === "unread") {
    return { ok: false as const, code: "unread",
      message: "the built site cannot be read just now: try again" };
  }
  if (version === 0) return { ok: false as const, code: "no-build",
    message: "there is no build to approve yet" };
  const held = await buildGate(k, client, job, version); // LEDGER 4qh
  if (held) return held;
  const now = await shownLaunch(client, job);
  if (now && posted !== now.fingerprint) {
    return { ok: false as const, code: "approve-again", message: "the site "
      + "changed since the page was opened: check it and approve again" };
  }
  const gone = await voidedAt(client);
  const env = { ...envOf(k), ...(gone ? { voidedAt: gone } : {}) };
  return marketingFinalApproval(env, byClient(seat), { client,
    jobNumber: job, version, at: env.now(), approvedBy: {
      name: seat.signer.name, role: seat.signer.role },
    ...(now ? { fingerprint: now.fingerprint,
      ...(now.inbox ? { inbox: now.inbox } : {}) } : {}),
    proof: "the approve button on the job page" });
}

type LiveDeps = Pick<AutoLiveDeps, "http" | "resolver">;
const REAL: LiveDeps = { http: withTimeout(fetchHttp, 15_000),
  resolver: systemResolver };

/** The live check (LEDGER 4qz): no person runs it and no screen
 * confirms it. It reads the domain the client named and the build
 * delivered, checks the site live and files the result as the
 * system's own; the client is told once, in both languages, when the
 * site is live. A site not yet live returns the wait before the next
 * run, for the scheduler (`liveRetryIn`). */
export async function autoLiveCheck(k: HostKit, client: string,
  job: string, attempt = 0, deps: LiveDeps = REAL) {
  const h = await k.ports.store.get(client, "job-hosting", job);
  const host = hostingDeps(job, "en");
  if (!h.ok || !h.record.domain) return { ok: false as const,
    code: "no-hosting", message: "the domain is not named yet",
    retryInMs: liveRetryIn(attempt) };
  let pages: ReturnType<typeof readBuildOf>;
  try {
    pages = readBuildOf({ root: buildsRoot(), name: buildName(job) });
  } catch {
    return { ok: false as const, code: "no-build",
      message: "the built site is not in its folder yet",
      retryInMs: liveRetryIn(attempt) };
  }
  const sw = await k.ports.store.get(client, "switch", client);
  const owner = sw.ok ? sw.record.changedBy.userId : "";
  const tell = async (n: LiveNotice) => {
    if (owner === "") return;
    await k.ports.notify.put(client, { to: { kind: "user", userId: owner,
      role: "client-owner" }, kind: "to-read",
    refersTo: [`site-${n.kind}`, job.toLowerCase()] });
  };
  return runAutoLiveCheck(envOf(k), client, { jobNumber: job,
    domain: h.record.domain, pages, version: 1,
    pointsAt: { type: "A", content: host?.records.ip ?? "" } },
  { ...deps, tell }, attempt);
}

export { MARKETING_HOST_CHOICES };

/** The client says the records are made: the live site is read, and
 * what is still wrong is told. Nothing is filed by this check. */
export async function checkConnected(k: HostKit, client: string,
  job: string, lang: Lang, deps?: HostingDeps | null) {
  const h = await k.ports.store.get(client, "job-hosting", job);
  const d = deps === undefined ? hostingDeps(job, lang)
    : deps && { ...deps, lang };
  if (!h.ok || !h.record.domain) return { ok: false as const,
    code: "no-hosting", message: "name the domain first" };
  if (!d) return { ok: false as const, code: "no-records",
    message: "the site host's records are not set" };
  let pages: { path: string; bytes?: Uint8Array }[] = [{ path: "/" }];
  try {
    const built = readBuildOf({ root: buildsRoot(),
      name: buildName(job) });
    if (built.length > 0) pages = built;
  } catch { /* no build folder yet: ask only that "/" answers */ }
  const e = { domain: h.record.domain,
    pointsAt: { type: "A" as const, content: d.records.ip }, pages };
  const r = await marketingSiteCheck(e, d.http, d.lookup, d.now);
  // what is still wrong, in plain words, in the client's language
  return r.passed ? { ok: true as const }
    : { ok: false as const, code: "not-ready", message:
      marketingPlainProblems(r, e, lang).join(" ").slice(0, 400) };
}

/** We never write a client's DNS and hold no access to it (4rz): a
 * token is refused unread and the client adds the listed records. */
export async function connectCloudflare(k: HostKit, _seat: Seat,
  client: string, job: string, _f: FormData, deps?: HostingDeps | null) {
  const h = await k.ports.store.get(client, "job-hosting", job);
  const d = deps === undefined ? hostingDeps(job, "en") : deps;
  if (!h.ok || !h.record.domain) return { ok: false as const,
    code: "no-hosting", message: "name the domain first" };
  if (!d) return { ok: false as const, code: "no-records",
    message: "the site host's records are not set" };
  return { ok: false as const, code: "client-dns", message: "We do not "
    + "change your domain: add an A record for " + h.record.domain
    + ` with ${d.records.ip} and a CNAME for www with ${d.records.cname}.` };
}
