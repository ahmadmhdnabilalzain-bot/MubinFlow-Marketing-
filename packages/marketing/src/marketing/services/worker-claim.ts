// The step before the call: in one transaction, the action's usage and
// the platform's window are read afresh, the engine judges the single
// action on them, and its usage is taken and written. Another worker's
// action counts while it is in flight. Nothing is called until this
// has succeeded.
import type { MarketingAction } from "@payroll/contract";
import {
  marketingMayCarryOutBatch, marketingQuotaCount,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import type { MarketingWorkerFacts } from "./worker-facts";
import {
  marketingWorkerBatchInput, marketingWorkerQuota,
} from "./worker-judge";
import { marketingWorkerDoneAt } from "./worker-spend";
import { marketingWorkerUnbump, type MarketingWorkerReserve }
  from "./worker-store";
import type { MarketingWorkerDeps } from "./worker-tell";

type Lease = { action: MarketingAction; version: number };
type Seen = { ok: true; lease: Lease; reserve?: MarketingWorkerReserve }
  | { ok: false; code: string; lost?: true; persons?: unknown };

/** What a claim came to. */
export type MarketingWorkerClaim = Seen;

const claimed = (a: MarketingAction) =>
  (a.answerData as { claimed?: unknown } | null)?.claimed !== undefined;

/** True when the platform's window has no room left, counting what other
 * workers have in flight. */
function busy(f: MarketingWorkerFacts, a: MarketingAction, now: string,
  all: readonly MarketingAction[]): boolean {
  const q = a.platform ? marketingWorkerQuota(f, a.platform, "account")
    : undefined;
  if (!q || !a.platform) return false;
  const flying = all.filter((x) => x.id !== a.id && x.state === "leased"
    && x.platform === a.platform && claimed(x)
    && Date.parse(x.leaseUntil ?? "") > Date.parse(now)).map(() => now);
  return marketingQuotaCount(q.per, now, [...marketingWorkerDoneAt(all,
    a.platform), ...flying]) >= q.amount;
}

async function writeClaim(tx: MarketingStoreOps, a: MarketingAction,
  now: string, version: number, usage: unknown, had: { version: number }
  | undefined) {
  const put = await tx.replace(a.client, "action", { ...a,
    answerData: { claimed: now } as never }, version);
  if (!put.ok) return undefined;
  if (usage) {
    const w = had ? await tx.replace(a.client, "standing-usage",
      usage as never, had.version)
      : await tx.create(a.client, "standing-usage", usage);
    if (!w.ok) return undefined;
  }
  return put.version;
}

type Step = { stop: Seen } | { cur: { record: MarketingAction;
  version: number }; usage: unknown; had: { version: number } | undefined;
  rec: string };

/** Reads afresh and has the engine judge the one action. */
async function judged(tx: MarketingStoreOps, f: MarketingWorkerFacts,
  now: string, lease: Lease, pending: readonly MarketingAction[],
): Promise<Step> {
  const a = lease.action, client = a.client;
  const lost = { stop: { ok: false, code: "lease-lost", lost: true } } as
    const;
  const cur = await tx.get(client, "action", a.id);
  const list = await tx.list(client, "action");
  if (!cur.ok || !list.ok || cur.version !== lease.version
    || cur.record.state !== "leased") return lost as Step;
  const all = list.records.map((x) => x.record);
  const rec = a.allowedBy.by === "standing" ? a.allowedBy.record : "";
  const u = await tx.get(client, "standing-usage", `${rec}/${f.period}`);
  const was = u.ok && claimed(cur.record)
    ? marketingWorkerUnbump(u.record, a.amount, f.today)
    : u.ok ? u.record : undefined;
  const res = marketingMayCarryOutBatch(marketingWorkerBatchInput(
    { ...f, actions: all, usage: was ? [was]
      : f.usage.filter((x) => x.record !== rec) }, [cur.record], pending));
  const v = res.ok ? res.results[0]!.answer : undefined;
  const no = (code: string, persons?: unknown): Step => ({ stop: { ok:
    false, code, ...(persons ? { persons } : {}) } });
  if (!res.ok || !v) return no(res.ok ? "invalid-request" : res.code);
  if (!v.ok) return no(v.code, (v as { persons?: unknown }).persons);
  if (busy(f, a, now, all)) return no("daily-limit");
  const next = "basis" in v && v.basis === "standing"
    ? res.usage.find((x) => x.record === rec) : undefined;
  return { cur, usage: next, had: u.ok ? u : undefined, rec };
}

/** Judges and reserves one action; the lease it returns is the new one. */
export async function marketingWorkerClaim(
  deps: MarketingWorkerDeps, f: MarketingWorkerFacts, now: string,
  lease: Lease, pending: readonly MarketingAction[],
): Promise<MarketingWorkerClaim> {
  const a = lease.action;
  let seen: Seen = { ok: false, code: "lease-lost", lost: true };
  const r = await deps.store.transaction(a.client, async (tx) => {
    const j = await judged(tx, f, now, lease, pending);
    if ("stop" in j) { seen = j.stop; return marketingRefuse("x", "no"); }
    const version = await writeClaim(tx, j.cur.record, now,
      j.cur.version, j.usage, j.had);
    if (version === undefined) return marketingRefuse("x", "lost");
    seen = { ok: true, lease: { action: { ...j.cur.record,
      answerData: { claimed: now } as never }, version },
    ...(j.usage ? { reserve: { record: j.rec, amount: a.amount,
      day: f.today } } : {}) };
    return marketingOk();
  });
  return r.ok ? seen : seen.ok ? { ok: false, code: "lease-lost",
    lost: true } : seen;
}
