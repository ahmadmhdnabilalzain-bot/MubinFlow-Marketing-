// The seats answer support entries (LEDGER 4rm, 4qp, 4rd). Each open
// entry is given to its seat agent, who drafts a reply in both
// languages; the reply is queued in the outbox for the client's
// address. A seat that cannot settle the matter passes it to the seat
// above (`escalatesTo`); the last seat sends a holding line. Nothing
// waits on a person, and a drafter that fails leaves the entry open
// for the next pass. Run by the clock (the service's tick).
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import type { MarketingNotify } from "../ports/notify";
import type { MarketingStore } from "../ports/store";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../../../org/client-arabic/groups/services-support-answer.json";
const arIn = marketingArabicIn("services-support-answer", arGroup);

/** What a seat is asked to settle. */
export type MarketingSupportAsk = { seat: string; round: number;
  matter: string; topic: string; lang: "en" | "ar"; email: string;
  order?: string | undefined; message: string; from?: string };
/** What a seat answers: the reply in both languages, and whether it
 * settles the matter. */
export type MarketingSupportDraft =
  | { ok: true; en: string; ar: string; settled: boolean }
  /** `over-cap`: refused before the call, for its spend cap. */
  | { ok: false; message: string; code?: "over-cap" };
export type MarketingSupportDrafter =
  (a: MarketingSupportAsk) => Promise<MarketingSupportDraft>;

export type MarketingSupportPass = { answered: number; escalated: number;
  held: number; failed: number; deferred: number };

const HOLD = {
  en: "We are looking into this and will write to you again soon.",
  ar:
    arIn("k001",
      "We are looking into this and will write to you again soon.") };
const line = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 1200);
const MAX_PER_PASS = 20;
const HOUR = 3_600_000;
/** A reply over its cap is tried again after 1, 2, 4 and 8 hours; after
 * that the entry is held with the plain line. */
const MAX_DEFERRALS = 4;

type Env = { store: MarketingStore; now: () => string;
  /** Where the one notice of a capped reply goes (the operations
   * queue); absent: none is sent. */
  notify?: MarketingNotify };

/** One pass over every open entry. */
export async function marketingAnswerSupport(env: Env,
  draft: MarketingSupportDrafter): Promise<MarketingSupportPass> {
  const out: MarketingSupportPass = { answered: 0, escalated: 0, held: 0,
    failed: 0, deferred: 0 };
  const all = await env.store.operatorViewClientIds();
  if (!all.ok) return out;
  let left = MAX_PER_PASS;
  for (const client of all.clients) {
    const es = await env.store.list(client, "support-entry");
    if (!es.ok) continue;
    for (const { record: e } of es.records) {
      if (left <= 0) return out;
      const rs = await env.store.list(client, "support-reply",
        (x) => x.entry === e.id);
      const prior = rs.ok ? rs.records.map((x) => x.record) : [];
      if (prior.some((r) => r.outcome === "answered"
        || r.outcome === "held")) continue;
      const waits = prior.filter((r) => r.outcome === "deferred")
        .map((r) => r.until ?? "").sort().at(-1);
      if (waits && waits > env.now()) continue;
      left -= 1;
      await settle(env, draft, e, prior, out);
    }
  }
  return out;
}

/** Rounds of one entry until it is answered, held, or a drafter fails. */
async function settle(env: Env, draft: MarketingSupportDrafter,
  e: MarketingSupportEntry, prior: MarketingSupportReply[],
  out: MarketingSupportPass) {
  const deferrals = prior.filter((r) => r.outcome === "deferred").length;
  let round = prior.length - deferrals + 1;
  let seat: string | null = round === 1 ? e.seat : e.escalatesTo;
  while (seat !== null && round <= 2) {
    const d = await draft({ seat, round, matter: e.matter, topic: e.topic,
      lang: e.lang, email: e.email, order: e.order, message: e.message,
      ...(round > 1 ? { from: e.seat } : {}) });
    if (!d.ok && d.code === "over-cap" && deferrals < MAX_DEFERRALS) {
      return defer(env, e, seat, round, deferrals, out);
    }
    if (!d.ok && d.code !== "over-cap") { out.failed += 1; return; }
    const last = !d.ok || round === 2 || e.escalatesTo === null;
    const outcome = d.ok && d.settled ? "answered" : last ? "held"
      : "escalated";
    const text = d.ok && d.settled ? { en: line(d.en), ar: line(d.ar) }
      : last ? HOLD : null;
    const id = `reply-${e.id}-r${round}`;
    if (text) {
      const m = await env.store.create(e.client, "client-message", {
        id, client: e.client, direction: "out", state: "queued",
        reason: "support-reply", text, to: e.email, at: env.now() });
      if (!m.ok && m.code !== "exists") { out.failed += 1; return; }
    }
    const w = await env.store.create(e.client, "support-reply", {
      id: `${e.id}/r${round}`, entry: e.id, client: e.client, round, seat,
      outcome, ...(text ? { message: id } : {}), at: env.now() });
    if (!w.ok && w.code !== "exists") { out.failed += 1; return; }
    out[outcome === "answered" ? "answered" : outcome] += 1;
    if (outcome !== "escalated") return;
    round += 1;
    seat = e.escalatesTo;
  }
}

/** A reply refused over its cap: not retried each tick. It waits
 * (1, 2, 4, 8 hours), and the operations queue is told once. */
async function defer(env: Env, e: MarketingSupportEntry, seat: string,
  round: number, deferrals: number, out: MarketingSupportPass) {
  const n = deferrals + 1;
  const until = new Date(Date.parse(env.now())
    + Math.min(24, 2 ** deferrals) * HOUR).toISOString();
  const w = await env.store.create(e.client, "support-reply", {
    id: `${e.id}/c${n}`, entry: e.id, client: e.client, round, seat,
    outcome: "deferred", until, at: env.now() });
  if (!w.ok && w.code !== "exists") { out.failed += 1; return; }
  if (n === 1) {
    await env.notify?.put(e.client, { to: { kind: "operator" },
      kind: "operator-advice", refersTo: [e.id],
      idempotencyKey: `support-capped-${e.id}` });
  }
  out.deferred += 1;
}
