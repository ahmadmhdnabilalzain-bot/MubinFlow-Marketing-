// The client's two settings: who handles replies, and the Arabic
// check. Each is the client owner's, kept with an audit entry. Turning
// replies to the agents issues the reply rules; back to the client
// ends them.
import type { MarketingClientSettings } from "@payroll/contract";
import { marketingStandingFromPlan } from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingDoor, marketingKeyedId } from "./common";
import { MarketingArabicIn, MarketingRepliesIn } from "./switches-input";
import {
  marketingStatedOf, type MarketingPlanOptions,
} from "./plan-stated";
import { marketingAuditSigner, marketingSeat, marketingTx,
} from "./queue-seat";
import {
  marketingActRefuse, type MarketingActAnswer, type MarketingActPorts,
} from "./queue-types";

type Ports = MarketingActPorts;
type Said = MarketingActAnswer<{ already: boolean; version?: number }>;
type Guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
  (i: unknown) => Promise<R | MarketingActAnswer<never>>;

/** The two settings, as methods. */
export function marketingSettingsApi(p: Ports, o: MarketingPlanOptions,
  guard: Guard) {
  return {
    /** The client owner chooses who handles replies. */
    setReplies: guard((i) => settle(p, o, i, "replies")),
    /** The client owner turns the Arabic check on or off. */
    setArabicCheck: guard((i) => settle(p, o, i, "arabic")),
  };
}

const START = { replies: null, arabicCheck: true } as const;

async function replyRules(s: MarketingStoreOps, o: MarketingPlanOptions,
  client: string, today: string, replies: "client" | "agents"):
  Promise<Said> {
  const held = await s.list(client, "standing-release");
  const sw = await s.get(client, "switch", client);
  const plans = await s.list(client, "plan-approval");
  if (!held.ok || !sw.ok || !plans.ok) {
    return marketingActRefuse("facts-missing", "records cannot be read");
  }
  const active = held.records.filter((r) => r.record.kind === "reply-rules"
    && r.record.status === "active");
  if (replies === "client") return end(s, client, active);
  const plan = plans.records.map((x) => x.record)
    .sort((a, b) => b.period.localeCompare(a.period))[0];
  if (active.length > 0 || !sw.record.planApproved || !plan) {
    return marketingOk({ already: true });
  }
  const stated = await marketingStatedOf(s, plan, o.stated);
  const made = marketingStandingFromPlan({ approval: plan, replies,
    level: sw.record.level, releasedOn: today,
    existing: held.records.map((r) => r.record),
    ...(stated ? { stated } : {}) });
  const rec = made.ok ? made.create.find((r) => r.kind === "reply-rules")
    : undefined;
  if (!rec) return marketingOk({ already: true });
  const w = await s.create(client, "standing-release", rec);
  const u = await s.create(client, "standing-usage", { record: rec.id,
    client, period: plan.period, amountSpent: "0.00", actionsPerDay: [] });
  return w.ok && u.ok ? marketingOk({ already: false })
    : marketingActRefuse("store-failed", "the reply rules were not kept");
}

async function end(s: MarketingStoreOps, client: string,
  recs: { record: { id: string; status: string }; version: number }[]):
  Promise<Said> {
  for (const r of recs) {
    const w = await s.replace(client, "standing-release",
      { ...r.record, status: "ended" }, r.version);
    if (!w.ok) return marketingActRefuse("store-failed", w.message);
  }
  return marketingOk({ already: recs.length === 0 });
}

type In = { session: string; client: string;
  replies?: "client" | "agents"; arabicCheck?: boolean };

async function settingsStep(s: MarketingStoreOps, o: MarketingPlanOptions,
  i: In, which: "replies" | "arabic", now: string, today: string):
  Promise<Said> {
  const got = await s.get(i.client, "settings", i.client);
  const cur: MarketingClientSettings = got.ok ? got.record
    : { client: i.client, ...START, changedAt: now };
  const next = { ...cur, changedAt: now, ...(which === "replies"
    ? { replies: i.replies! } : { arabicCheck: i.arabicCheck! }) };
  if (got.ok && next.replies === cur.replies
    && next.arabicCheck === cur.arabicCheck) {
    return marketingOk({ already: true, version: got.version });
  }
  const w = got.ok ? await s.replace(i.client, "settings", next,
    got.version) : await s.create(i.client, "settings", next);
  if (!w.ok) return marketingActRefuse("store-failed", w.message);
  if (which !== "replies") {
    return marketingOk({ already: false, version: w.version });
  }
  const rules = await replyRules(s, o, i.client, today, i.replies!);
  return rules.ok ? marketingOk({ already: false, version: w.version })
    : rules;
}

async function settle(p: Ports, o: MarketingPlanOptions, input: unknown,
  which: "replies" | "arabic"): Promise<Said> {
  const d = marketingDoor(which === "replies" ? MarketingRepliesIn
    : MarketingArabicIn, input);
  if (!d.ok) return d;
  const i = d.value as In;
  const seat = await marketingSeat(p, i.session, i.client, ["client-owner"]);
  const day = await p.clock.localDate();
  if (!seat.ok) return seat;
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  const tx = await marketingTx(p.store, i.client, (s) =>
    settingsStep(s, o, i, which, seat.now, day.date));
  if (!tx.ok) return tx as never;
  const already = (tx as unknown as { already: boolean }).already;
  const version = (tx as unknown as { version: number }).version;
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    "setting", [marketingKeyedId("setting", i.client, which)],
    marketingKeyedId("audit-setting", i.client, which, String(version)));
  return a.ok ? marketingOk({ already }) : a;
}
