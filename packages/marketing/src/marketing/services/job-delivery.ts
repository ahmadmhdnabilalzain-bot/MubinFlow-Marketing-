// The delivery end of a website job (LEDGER 4lo, 4lt, 4lc): the
// payment facts the build gate reads from the sign-up book, the gate
// itself asked of the engine, the hosting question, and the one place
// where an adjustment is asked and its patch round opened. The web
// app and the command line call these same functions.
import { marketingFiledFor } from "./chat-once";
import type { MarketingJobBy, MarketingJobHosting, MarketingStoredDocument }
  from "@payroll/contract";
import {
  marketingCanStart, marketingClientFacts, marketingConditions,
  marketingServiceOf, type MarketingHave, type MarketingJobFacts,
  type MarketingStartResult,
} from "@payroll/engine/marketing";
import { marketingClientLine, marketingModelOf, type MarketingServiceId }
  from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingStoreOps } from "../ports/store";
import { marketingStartStepIn, type MarketingJobEnv } from "./job";
import { marketingAdjustmentRefusal } from "./job-adjust";
import { marketingAskAdjustmentIn, marketingRecordHosting }
  from "./job-launch";
import { marketingStepAgent, type MarketingStepAgent }
  from "./step-agents";
import { marketingKeptAll } from "./talks-read";

type Reads = Pick<MarketingStoreOps, "get" | "list">;
type Env = MarketingJobEnv;
type A<T extends object = object> = Promise<MarketingAnswer<T, string>>;

/** One order and whether its payment has come in. */
export type MarketingOrderPaid = { id: string; paid: boolean;
  note?: string };

/** The job's order and every order of the client, read from the
 * sign-up book (LEDGER 4lt). A job with no order names none, so the
 * gate holds the build; another order's payment never stands for it. */
export async function marketingOrderFacts(s: Reads, client: string,
  job: string): Promise<{ order?: string; orders: MarketingOrderPaid[] }> {
  const j = await s.get(client, "job", job);
  const all = await s.list(client, "signup-order");
  const orders = all.ok ? all.records.map((x) => ({ id: x.record.id,
    paid: x.record.state === "paid",
    ...(x.record.state === "payment-failed"
      ? { note: "the payment failed" } : {}) })) : [];
  const order = j.ok ? j.record.order : undefined;
  return { ...(order ? { order } : {}), orders };
}

const haveOf = (d: MarketingStoredDocument): MarketingHave => ({
  artifact: d.envelope.artifact, version: d.envelope.version,
  status: d.envelope.status,
  clientApproved: d.envelope.clientApproval !== undefined,
  ...(d.period === undefined ? {} : { period: d.period }),
  ...(d.key === undefined ? {} : { key: d.key }) });

/** What the host knows of the job that the gate judges: its scope and
 * the conditions that hold (motion, brand, scenario), and whether it
 * is our own site. */
export type MarketingBuildFacts = { scope: readonly MarketingServiceId[];
  conditions: readonly string[]; period: string; ownSite?: boolean };

/** The facts of a website job the gate judges: the service of the
 * build, and the conditions its own record gives (the motion the
 * client chose, and the scenario and brand the intake recorded). */
export async function marketingBuildFactsOf(s: Reads, client: string,
  job: string, period: string, extra: MarketingJobFacts = {}):
  Promise<MarketingBuildFacts> {
  const service = marketingServiceOf("website-build");
  const docs = await marketingKeptAll(s, client, "document", (d) =>
    d.jobNumber === job
    && d.envelope.artifact === "website-motion-choice");
  // a motion choice unread would ask for fewer documents: hold
  if (docs.is === "unread") throw new Error(docs.why);
  const top = docs.records.map((d) => d.record)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
  const motion = (top?.body as { choice?: { motion?: string } } | undefined)
    ?.choice?.motion;
  const held = marketingConditions({ inScope: service ? [service] : [],
    planIds: [], declared: [], clientFacts: marketingClientFacts([],
      { ...extra, ...(motion === "live-3d" || motion === "film"
        || motion === "made-3d" ? { motion } : {}) }) });
  return { scope: service ? [service] : [], period,
    conditions: held.ok ? held.held : [] };
}

/** May the website build start for this job? The engine answers, given
 * the job's documents and the payment of its own order. */
export async function marketingMayBuild(s: Reads, client: string,
  job: string, f: MarketingBuildFacts): Promise<MarketingStartResult> {
  const docs = await marketingKeptAll(s, client, "document",
    (d) => d.jobNumber === job);
  if (docs.is === "unread") throw new Error(docs.why);
  const have = docs.records.map((d) => haveOf(d.record));
  const pay = await marketingOrderFacts(s, client, job);
  return marketingCanStart("website-build", have, { scope: f.scope,
    period: f.period, conditions: f.conditions,
    ...(pay.order ? { order: pay.order } : {}), orders: pay.orders,
    ...(f.ownSite === undefined ? {} : { ownSite: f.ownSite }) });
}

/** The hosts a client may name, and what to do when there is none yet. */
export const MARKETING_HOST_CHOICES = ["cloudflare", "uae-registrar",
  "godaddy", "other", "none-yet"] as const;
export type MarketingHostChoice = (typeof MARKETING_HOST_CHOICES)[number];

/** What a client with no host is told (LEDGER 4qt): we never host the
 * site; it comes as a zip, and the link-up comes when they have a host. */
export const MARKETING_NONE_YET_STEPS = [
  { id: "zip", ...marketingClientLine("hosting.zip") },
  { id: "link-up", ...marketingClientLine("guide-more.link_up") },
] as const;

export type MarketingHostingAnswer = { host: MarketingHostChoice;
  registrar: string; domain?: string; hostedWith?: string;
  hasWebsite?: boolean; dnsHolder: MarketingJobHosting["dnsHolder"] };

/** Files the client's hosting answer on the job. With "none yet" it
 * files the domain when one is named (the handover waits for it) and
 * returns what happens instead: the zip. */
export async function marketingHostingAnswered(env: Env, client: string,
  job: string, by: MarketingJobBy, a: MarketingHostingAnswer):
  A<{ steps: readonly { id: string; en: string; ar?: string }[];
    receivedBy: MarketingStepAgent }> {
  if (!MARKETING_HOST_CHOICES.includes(a.host)) {
    return marketingRefuse("bad-host", "that host is not one we know");
  }
  const none = a.host === "none-yet";
  if (!none && !a.domain) {
    return marketingRefuse("no-domain", "name the domain the site is on");
  }
  const r = await marketingRecordHosting(env, { client, jobNumber: job,
    host: a.host, registrar: a.registrar || "not yet chosen",
    // a client with no host may still name the domain the site will use:
    // the handover needs it (4tc), the host comes later
    ...(a.domain ? { domain: a.domain } : {}),
    ...(a.hostedWith ? { hostedWith: a.hostedWith } : {}),
    ...(a.hasWebsite === undefined ? {} : { hasWebsite: a.hasWebsite }),
    dnsHolder: a.dnsHolder, at: env.now(), by });
  return r.ok ? marketingOk({ steps: none ? MARKETING_NONE_YET_STEPS : [],
    receivedBy: marketingStepAgent("hosting-answer") }) : r;
}

/** The client asks for a change: the round is recorded, and its one
 * patch round of the step loop opens on the build (LEDGER 4lo). Asked
 * only on a built site not yet approved, within the rounds the order
 * allows, and not while an earlier round is open. The form and the
 * chat both come here. */
export async function marketingAdjustmentAsked(env: Env, client: string,
  job: string, by: MarketingJobBy, request: string, allowed?: number,
  paidBy?: string, answers?: string[], said?: string): A<{ round: number }> {
  const rounds = await env.store.list(client, "job-adjustment",
    (x) => x.jobNumber === job);
  if (!rounds.ok) return rounds;
  const had = marketingFiledFor(rounds.records.map((x) => x.record),
    answers, (r) => r.request === request);
  if (had) return marketingOk({ round: had.round });
  const no = await marketingAdjustmentRefusal(env.store, client, job,
    allowed);
  if (no) return marketingRefuse(no.code, no.message);
  // one transaction: a round with no step would refuse every later ask
  return env.store.transaction(client, async (tx) => {
    const own = await tx.get(client, "job", job);
    if (!own.ok) return marketingRefuse(
      "no-job", "this client has no such job");
    const asked = await marketingAskAdjustmentIn(tx, env.now, by,
      { client, jobNumber: job, request,
        ...(paidBy ? { paidBy } : {}), ...(said ? { said } : {}),
        ...(answers?.length ? { answers } : {}) });
    if (!asked.ok) return asked;
    const round = asked.round;
    const step = await marketingStartStepIn(tx, env.now, { client, job,
      artifact: "website-build", kind: "make", role: "web-developer",
      round }, { kind: "agent", id: "web-developer" },
      marketingModelOf("web-developer"), 1);
    return step.ok ? marketingOk({ round }) : step;
  });
}
