// What is true of a client now, read from the Store and the Clock:
// the level and why, the scope, the conditions, the documents that
// exist. The engine judges these; nothing here is a rule.
import { marketingClientOrders, type MarketingWork } from "./order-of";
import { marketingLegalWaits } from "./legal-must-rows";
import {
  MARKETING_ROUTES,
  MarketingPlatform,
  marketingMayAdvertise,
  marketingMustReleasePublic,
  type MarketingServiceId,
  type MarketingStoredDocument,
} from "@payroll/contract";
import {
  marketingBriefAsks, marketingCarriesArabic, marketingClientFacts,
  MARKETING_NO_BUDGET, marketingConditions, marketingLevel,
  marketingScope,
  type MarketingHaveDoc, type StockHold,
} from "@payroll/engine/marketing";
import {
  marketingStoredFactsOf,
} from "./stored-facts";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingCollection, type MarketingStoreOps,
} from "../ports";
import { marketingOwnClient } from "./own-order";

/** The ports the facts are read through. */
export type MarketingFactsPorts = Pick<MarketingPorts, "clock" | "audit">
  & Partial<Pick<MarketingPorts, "publicFigures">>;

/** Everything the engine is asked about a client for one period. */
export type MarketingView = {
  client: string; period: string; today: string; level: 0 | 1 | 2;
  hold?: "no-plan" | "paused"; scope: MarketingServiceId[];
  /** The set-up records are not there yet: talks run, nothing planned. */
  setupMissing?: boolean;
  /** With work on file, so a record of theirs is gone. */
  setupLost?: boolean;
  /** The client's orders, from its job records (order-of.ts). */
  jobs?: readonly MarketingWork[];
  /** True once the client has entered a budget: only then is the scope
   * the services bought, and an assessment of the rest is not made. */
  scopeKnown?: boolean;
  conditions: string[]; standing: unknown[]; major: boolean;
  docs: MarketingStoredDocument[]; have: MarketingHaveDoc[];
  arabicCheck: boolean; replies: "client" | "agents" | null;
  regulated: boolean; paidAdvertising: "allowed" | "prohibited" | "unknown";
  /** The fields of the signed client brief still "not known". */
  briefUnknown: string[];
  /** Legal musts still with our team (legal-must-rows.ts). */
  legalWaits?: string[];
  /** Promoted products held back by the brief's stock record. */
  stockHolds: StockHold[];
  /** Whether a source can now read public accounts for the client;
   * set only when a stored dossier waits for one. */
  sourceReady?: boolean;
  /** The payment of each order of the sign-up book (LEDGER 4lt). */
  orders: { id: string; paid: boolean }[];
};

/** Why the facts could not be read. */
export type MarketingViewCode = "facts-unreadable";
type Doc = MarketingStoredDocument;

const no = (what: string) => marketingRefuse("facts-unreadable" as const,
  `${what} cannot be read`);

/** Whether the current strategy was decided major when it was made. */
function majorOf(docs: readonly Doc[]): boolean {
  const top = docs.filter((d) => d.envelope.artifact
    === "marketing-strategy").sort((a, b) => b.envelope.version
    - a.envelope.version)[0];
  return top?.major === true;
}

const SIGNED = ["signed-off", "released"];

/** The brief fields still "not known" in the latest signed brief. */
export function marketingBriefUnknownOf(docs: readonly Doc[]): string[] {
  const top = docs.filter((d) => d.envelope.artifact === "client-brief"
    && SIGNED.includes(d.envelope.status)).sort((a, b) =>
    b.envelope.version - a.envelope.version)[0];
  return top === undefined ? []
    : marketingBriefAsks(top.body).map((a) => a.field);
}

/** A research dossier that said "figures not read" waits for a source. */
function waitsOf(d: Doc): boolean {
  const L = (d.body as { competitors?: { leaders?: { notRead?: unknown } } })
    .competitors?.leaders?.notRead;
  return d.envelope.artifact === "research-dossier"
    && Array.isArray(L) && L.length > 0;
}

/** Whether any source can read a public account of the client now. */
async function sourceReadyOf(ports: MarketingFactsPorts,
  ops: MarketingStoreOps, client: string): Promise<boolean> {
  if (ports.publicFigures === undefined) return false;
  const [t, c] = await Promise.all([ops.get(client, "intake", client),
    ops.list(client, "connection")]);
  const seen = [...(t.ok ? t.record.socialLinks.map((l) => l.platform)
    : []), ...(c.ok ? c.records.map((r) => r.record.platform) : [])];
  const asks = [...new Set(seen)].filter((p) =>
    MarketingPlatform.safeParse(p).success) as MarketingPlatform[];
  const ok = await Promise.all(asks.map((p) =>
    ports.publicFigures!.can(client, p)));
  return ok.some(Boolean);
}

export function marketingHaveOf(d: Doc): MarketingHaveDoc {
  const e = d.envelope;
  return { artifact: e.artifact, version: e.version, status: e.status,
    clientApproved: e.clientApproval !== undefined,
    ...(d.period === undefined ? {} : { period: d.period }),
    ...(d.key === undefined ? {} : { key: d.key }),
    reviewedBy: e.reviews.map((r) => r.by),
    ...(e.returns === undefined ? {} : { returns: e.returns }),
    carriesArabic: marketingCarriesArabic(JSON.stringify(d.body)),
    approved: e.approval !== undefined,
    ...(waitsOf(d) ? { waitsForSource: true } : {}) };
}

export function marketingPaidOf(p: Parameters<typeof marketingMayAdvertise>[0]):
  "allowed" | "prohibited" | "unknown" {
  if (p?.regulated?.verdict === undefined) return "unknown";
  return marketingMayAdvertise(p) ? "allowed" : "prohibited";
}

const BOUGHT = ["paid", "working", "delivered", "closed"];

/** What the client bought, from the service orders: the purchase is
 * the fact the website and the bought services rest on. */
export function marketingBoughtOf(
  orders: readonly { route: string; state: string }[]) {
  const paid = orders.filter((r) => BOUGHT.includes(r.state));
  return { website: paid.some((r) => r.route === "website"),
    purchased: [...new Set(paid.flatMap((r) => MARKETING_ROUTES.find((x) =>
      x.id === r.route)?.services ?? []))] as never };
}

/** The scope the engine works out from the client's stored records:
 * the services in scope and each service out with its reason. */
export async function marketingScopeOf(ops: MarketingStoreOps,
  client: string, period: string,
  paidAdvertising: "allowed" | "prohibited" | "unknown") {
  const [b, c, conn, caps, orders] = await Promise.all([
    ops.get(client, "period-budget", period),
    ops.get(client, "content-choice", client),
    ops.list(client, "connection"), ops.list(client, "capability"),
    ops.list(client, "service-order")]);
  // No budget stored is a state of its own, never a budget of zero.
  const none = !b.ok && b.code === "not-found";
  if ((!b.ok && !none) || !c.ok || !conn.ok || !caps.ok
    || !orders.ok) return null;
  const connections = conn.records.map((r) => ({
    platform: r.record.platform, state: r.record.state }));
  const { website, purchased } = marketingBoughtOf(
    orders.records.map((r) => r.record));
  const s = marketingScope({ client, period, paidAdvertising, website,
    purchased,
    ...(b.ok ? { budgets: b.record.budgets } : {}),
    ticked: connections.map((x) => x.platform), connections,
    capabilities: caps.records.map((r) => ({ platform: r.record.platform,
      ...(r.record.contentKind === undefined ? {}
        : { contentKind: r.record.contentKind }),
      offered: r.record.offered })), choice: c.record });
  return s.ok ? s.scope : null;
}

const VIEW_READS: readonly MarketingCollection[] = ["switch", "settings",
  "profile", "standing-release", "document", "period-budget",
  "content-choice", "connection", "capability", "intake"];

/** The reads a view makes, served by one read of the store where it
 * can. The answers are what each read would give; collections outside
 * `cols` and a store without `many` are read as they were. */
async function preload(ops: MarketingStoreOps, client: string,
  cols: readonly MarketingCollection[]): Promise<MarketingStoreOps> {
  const m = await ops.many?.(client, cols);
  if (m === undefined || !m.ok) return ops;
  const rows = m.byCollection;
  const mine = (c: string, cl: string) => cl === client && c in rows;
  const over = Object.create(ops) as MarketingStoreOps;
  over.get = (async (cl: string, c: string, key: string) => {
    if (!mine(c, cl)) return ops.get(cl, c as never, key);
    const at = rows[c]!.find((r) => r.key === key);
    return at ? marketingOk({ record: at.record, version: at.version })
      : marketingRefuse("not-found", "no such record");
  }) as never;
  over.list = (async (cl: string, c: string, f?: (r: never) => boolean) =>
    mine(c, cl) ? marketingOk({ records: rows[c]!.filter((r) =>
      !f || f(r.record as never)).map((r) => ({ record: r.record,
      version: r.version })) })
      : ops.list(cl, c as never, f as never)) as never;
  return over;
}

/** Why records are not there: a client who signed up and was never worked
 * for is in set-up; with work on file they were lost. False: neither. */
async function without(ops: MarketingStoreOps, client: string,
  orders: number, docs: readonly Doc[]):
  Promise<"set-up" | "lost" | false> {
  // our own order's client never signs up and never pays
  if (marketingOwnClient(client)) return "set-up";
  const account = await ops.get(client, "signup-account", client);
  if (!account.ok && orders === 0) return false;
  const tasks = await ops.list(client, "task");
  if (!tasks.ok) return false;
  // the brief is the chat's own, filed before any set-up
  const worked = docs.some((d) => d.envelope.artifact !== "client-brief")
    || tasks.records.some((t) =>
      !["consult", "escalation"].includes(t.record.artifact));
  return worked ? "lost" : "set-up";
}

/** A client whose set-up is not done: no plan is made for them, and what
 * could be released is held as the most careful case. Nothing is stored. */
function bareView(client: string, period: string, today: string,
  docs: Doc[], orders: readonly { id: string; state: string }[],
  standing: MarketingView["standing"]): MarketingView {
  return { client, period, today, setupMissing: true, level: 0,
    hold: "no-plan", orders: orders.map((o) => ({ id: o.id,
      paid: o.state === "paid" })), scope: [], scopeKnown: false,
    conditions: [], major: majorOf(docs), standing, docs,
    have: docs.map(marketingHaveOf), arabicCheck: true, replies: null,
    regulated: true, paidAdvertising: "unknown",
    briefUnknown: marketingBriefUnknownOf(docs),
    ...marketingStoredFactsOf(docs) };
}

/** Reads what the engine is asked about a client, for one period. The
 * reads are of `ops`: inside a transaction when the caller is in one. */
export async function marketingReadView(ports: MarketingFactsPorts,
  ops: MarketingStoreOps, client: string, period: string):
  Promise<MarketingAnswer<{ view: MarketingView }, MarketingViewCode>> {
  const day = await ports.clock.localDate();
  ops = await preload(ops, client, VIEW_READS);
  const [sw, st, pr, standing, docs] = await Promise.all([
    ops.get(client, "switch", client), ops.get(client, "settings", client),
    ops.get(client, "profile", client), ops.list(client, "standing-release"),
    ops.list(client, "document")]);
  const book = await ops.list(client, "signup-order");
  if (!day.ok) return no("the date");
  // records not there yet are no failed read: a bare view, nothing planned
  const own = [sw, st, pr,
    await ops.get(client, "content-choice", client)];
  // the switch is the system's own: gone by itself, it was lost
  if ([st, pr, own[3]!].some((x) => !x.ok)
    && own.every((x) => x.ok || x.code === "not-found")
    && standing.ok && docs.ok && book.ok) {
    const filed = docs.records.map((r) => r.record);
    const why = await without(ops, client, book.records.length, filed);
    if (why) {
      return marketingOk({ view: { ...bareView(client, period, day.date,
        filed, book.records.map((x) => x.record),
        standing.records.map((r) => r.record)),
      ...(why === "lost" ? { setupLost: true } : {}) } });
    }
  }
  if (!sw.ok || !st.ok || !pr.ok || !standing.ok || !docs.ok) {
    return no("a record of the client");
  }
  const lv = marketingLevel(sw.record);
  const full = await marketingScopeOf(ops, client, period,
    marketingPaidOf(pr.record));
  const scope = full === null ? null : full.inScope;
  const stored = docs.records.map((r) => r.record);
  const major = majorOf(stored);
  if (!lv.ok || scope === null) return no("the level or scope");
  const held = marketingConditions({ inScope: scope, planIds: [],
    declared: [], clientFacts: marketingClientFacts(
      (pr.record as { languages?: string[] }).languages ?? []) });
  if (!held.ok) return no("the conditions");
  return marketingOk({ view: { client, period, today: day.date,
    level: lv.level, ...(lv.why === undefined ? {}
      : { hold: lv.why.reason === "paused" ? "paused" as const
        : "no-plan" as const }),
    orders: book.ok ? book.records.map((x) => ({ id: x.record.id,
      paid: x.record.state === "paid" })) : [],
    jobs: await marketingClientOrders(ops, client),
    scope, scopeKnown: full !== null && !full.out.some((o) =>
      o.reason === MARKETING_NO_BUDGET),
    conditions: held.held, major,
    standing: standing.records.map((r) => r.record), docs: stored,
    have: stored.map(marketingHaveOf),
    arabicCheck: st.record.arabicCheck, replies: st.record.replies,
    regulated: marketingMustReleasePublic(pr.record),
    paidAdvertising: marketingPaidOf(pr.record),
    briefUnknown: marketingBriefUnknownOf(stored),
    legalWaits: await marketingLegalWaits(ops, client),
    ...marketingStoredFactsOf(stored),
    ...(stored.some(waitsOf) ? { sourceReady: await sourceReadyOf(
      ports, ops, client) } : {}) } });
}
