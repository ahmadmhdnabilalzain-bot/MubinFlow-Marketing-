// The product's own records, as the owner's facts read them. One
// reading for every source (the live store, a test fixture store), so
// that a fixture proves the same code the live screens run.
import type {
  CostFact, DecisionFact, EntryFact, OrderFact, RunFact, SupportFact,
} from "./facts";

/** The record kinds the owner's screens read. */
export const KINDS = ["signup-order", "agent-run", "cost-entry",
  "help-ticket", "support-entry", "support-reply", "owner-decision",
  "owner-answer", "web-use"] as const;
export type Kind = (typeof KINDS)[number];

type Rec = Record<string, unknown>;
const str = (v: unknown): string => typeof v === "string" ? v : "";
const strOr = (v: unknown): string | null =>
  typeof v === "string" && v !== "" ? v : null;
const num = (v: unknown): number => Number(v ?? 0) || 0;
const day = (iso: unknown) => str(iso).slice(0, 10);
const period = (r: Rec) => (r.period ?? {}) as { start?: string;
  end?: string };

export function orderFact(r: Rec): OrderFact {
  return { id: str(r.id), client: str(r.client), tier: str(r.tier),
    service: strOr(r.service), start: str(period(r).start),
    end: str(period(r).end), state: str(r.state),
    paidAt: strOr(r.paidAt), stage: strOr(r.stage) };
}

export function runFact(client: string, r: Rec): RunFact {
  return { id: str(r.id), client, task: str(r.task), agent: str(r.agent),
    model: str(r.model), state: str(r.state), day: day(r.startedAt),
    costMicros: num(r.actualCost), failed: r.state === "failed" };
}

/** One usage record: a paid call or fee, in millionths of a dollar. */
export function costFact(client: string, r: Rec): CostFact {
  return { client, order: strOr(r.order), kind: strOr(r.kind),
    agent: strOr(r.agent), provider: str(r.provider),
    day: day(r.recordedAt), costMicros: num(r.cost) };
}

/** One read or search of an intake chat's browser (5dq), or null for
 * another agent's: a free read is counted with no cost. */
export function chatReadCost(client: string, r: Rec): CostFact | null {
  const order = /^intake:(.+)$/.exec(str(r.task))?.[1];
  return order === undefined ? null : { client, order, kind: null,
    agent: "client-onboarding", provider: `intake chat ${str(r.tool)}`,
    day: day(r.at), costMicros: num(r.micros) };
}

/** A help ticket (LEDGER 4np, 4rt): "stuck" or a complaint from the
 * client's help widget. The words are the client's own, cut short. */
export function supportFact(client: string, r: Rec): SupportFact {
  const words = str(r.words);
  return { id: str(r.id), client, kind: r.kind === "complaint"
    ? "complaint" : "stuck",
  subject: words.length > 140 ? `${words.slice(0, 139)}…` : words,
  state: str(r.state) || "open", at: str(r.at), channel: strOr(r.page) };
}

const cut = (s: string) => s.length > 140 ? `${s.slice(0, 139)}…` : s;

/** A support-form entry, with where it stands from the replies filed
 * for it (an answer, or the owner's queue). */
export function entryFact(client: string, r: Rec, replies: Rec[]):
EntryFact {
  const mine = replies.filter((x) => x["entry"] === r["id"])
    .map((x) => str(x["outcome"]));
  return { id: str(r["id"]), client, topic: str(r["topic"]),
    at: str(r["at"]), seat: str(r["seat"]), forward: str(r["forward"]),
    subject: cut(str(r["message"])),
    stands: mine.includes("owner") ? "owner"
      : mine.some((o) => o === "answered" || o === "held") ? "answered"
        : "open" };
}

/** A decision of the owner's queue; decided once an answer is filed. */
export const decisionFact = (client: string, r: Rec,
  answers: Rec[] = []): DecisionFact =>
  ({ id: str(r["id"]), client, topic: str(r["topic"]), at: str(r["at"]),
    promisedDays: num(r["promisedDays"]), subject: cut(str(r["message"])),
    state: answers.some((a) => a["decision"] === r["id"]) ? "decided"
      : "open" });
