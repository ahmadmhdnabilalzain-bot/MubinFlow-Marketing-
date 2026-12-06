// What is true of a client now, read from the Store and the Clock:
// the level and why, the scope, the conditions, the documents that
// exist. The engine judges these; nothing here is a rule.
import {
  marketingMustReleasePublic, type MarketingServiceId,
  type MarketingStoredDocument,
} from "@payroll/contract";
import {
  marketingConditions, marketingIsoWeek, marketingLevel, marketingScope,
  type MarketingHaveDoc,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingStoreOps,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingMakes, marketingTodoRead } from "./orchestrator-todo";

/** The ports the facts are read through. */
export type MarketingFactsPorts = Pick<MarketingPorts, "clock" | "audit">;

/** Everything the engine is asked about a client for one period. */
export type MarketingView = {
  client: string; period: string; today: string; level: 0 | 1 | 2;
  hold?: "no-plan" | "paused"; scope: MarketingServiceId[];
  conditions: string[]; standing: unknown[]; major: boolean;
  docs: MarketingStoredDocument[]; have: MarketingHaveDoc[];
  arabicCheck: boolean; replies: "client" | "agents" | null;
  regulated: boolean;
};

/** Why the facts could not be read. */
export type MarketingViewCode = "facts-unreadable";
type Doc = MarketingStoredDocument;

const no = (what: string) => marketingRefuse("facts-unreadable" as const,
  `${what} cannot be read`);

/** The id an audit entry carries to say a strategy is, or is not, major. */
export const marketingMajorId = (client: string, artifact: string,
  version: number, major: boolean): string => marketingKeyedId("major",
  client, artifact, String(version), major ? "yes" : "no");

async function majorOf(p: MarketingFactsPorts, client: string,
  docs: readonly Doc[]): Promise<boolean | null> {
  const top = docs.filter((d) => d.envelope.artifact
    === "marketing-strategy").map((d) => d.envelope.version)
    .sort((a, b) => b - a)[0];
  if (top === undefined) return false;
  const l = await p.audit.list(client);
  if (!l.ok) return null;
  const seen = new Set(l.entries.flatMap((e) => e.refersTo));
  return seen.has(marketingMajorId(client, "marketing-strategy", top,
    true));
}

type Made = { period?: string; key?: string };

/** Which period and key each stored document was made for: the task
 * that made it says (the document's own key holds neither). */
async function identities(ops: MarketingStoreOps, client: string) {
  const out = new Map<string, Made>();
  const l = await ops.list(client, "task");
  if (!l.ok) return null;
  for (const { record: t } of l.records) {
    const todo = marketingTodoRead(t.todo);
    const v = todo ? marketingMakes(todo) : null;
    if (!todo || v === null) continue;
    out.set(`${todo.artifact}/${v}`, {
      ...(todo.period === undefined ? {} : { period: todo.period }),
      ...(todo.key === undefined ? {} : { key: todo.key }) });
  }
  return out;
}

function haveOf(d: Doc, ids: Map<string, Made>): MarketingHaveDoc {
  const e = d.envelope;
  const made = ids.get(`${e.artifact}/${e.version}`);
  const week = marketingIsoWeek(e.date);
  return { artifact: e.artifact, version: e.version, status: e.status,
    clientApproved: e.clientApproval !== undefined,
    period: made?.period ?? e.date.slice(0, 7),
    ...(made?.key !== undefined ? { key: made.key }
      : week === null ? {} : { key: week }),
    reviewedBy: e.reviews.map((r) => r.by),
    approved: e.approval !== undefined };
}

async function scopeOf(ops: MarketingStoreOps, client: string,
  period: string) {
  const [b, c, conn, caps] = await Promise.all([
    ops.get(client, "period-budget", period),
    ops.get(client, "content-choice", client),
    ops.list(client, "connection"), ops.list(client, "capability")]);
  if (!b.ok || !c.ok || !conn.ok || !caps.ok) return null;
  const connections = conn.records.map((r) => ({
    platform: r.record.platform, state: r.record.state }));
  const s = marketingScope({ client, period, budgets: b.record.budgets,
    ticked: connections.map((x) => x.platform), connections,
    capabilities: caps.records.map((r) => ({ platform: r.record.platform,
      ...(r.record.contentKind === undefined ? {}
        : { contentKind: r.record.contentKind }),
      offered: r.record.offered })), choice: c.record });
  return s.ok ? s.scope.inScope : null;
}

/** Reads what the engine is asked about a client, for one period. The
 * reads are of `ops`: inside a transaction when the caller is in one. */
export async function marketingReadView(ports: MarketingFactsPorts,
  ops: MarketingStoreOps, client: string, period: string):
  Promise<MarketingAnswer<{ view: MarketingView }, MarketingViewCode>> {
  const day = await ports.clock.localDate();
  const [sw, st, pr, standing, docs] = await Promise.all([
    ops.get(client, "switch", client), ops.get(client, "settings", client),
    ops.get(client, "profile", client), ops.list(client, "standing-release"),
    ops.list(client, "document")]);
  if (!day.ok) return no("the date");
  if (!sw.ok || !st.ok || !pr.ok || !standing.ok || !docs.ok) {
    return no("a record of the client");
  }
  const lv = marketingLevel(sw.record);
  const scope = await scopeOf(ops, client, period);
  const ids = await identities(ops, client);
  const stored = docs.records.map((r) => r.record);
  const major = await majorOf(ports, client, stored);
  if (!lv.ok || scope === null || ids === null || major === null) {
    return no("the level, scope or documents");
  }
  const held = marketingConditions({ inScope: scope, planIds: [],
    declared: [] });
  if (!held.ok) return no("the conditions");
  return marketingOk({ view: { client, period, today: day.date,
    level: lv.level, ...(lv.why === undefined ? {}
      : { hold: lv.why.reason === "paused" ? "paused" as const
        : "no-plan" as const }),
    scope, conditions: held.held, major,
    standing: standing.records.map((r) => r.record), docs: stored,
    have: stored.map((d) => haveOf(d, ids)),
    arabicCheck: st.record.arabicCheck, replies: st.record.replies,
    regulated: marketingMustReleasePublic(pr.record) } });
}
