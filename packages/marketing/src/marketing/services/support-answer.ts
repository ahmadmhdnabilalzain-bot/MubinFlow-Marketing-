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
import type { MarketingStore } from "../ports/store";

/** What a seat is asked to settle. */
export type MarketingSupportAsk = { seat: string; round: number;
  matter: string; topic: string; lang: "en" | "ar"; email: string;
  order?: string | undefined; message: string; from?: string };
/** What a seat answers: the reply in both languages, and whether it
 * settles the matter. */
export type MarketingSupportDraft =
  | { ok: true; en: string; ar: string; settled: boolean }
  | { ok: false; message: string };
export type MarketingSupportDrafter =
  (a: MarketingSupportAsk) => Promise<MarketingSupportDraft>;

export type MarketingSupportPass = { answered: number; escalated: number;
  held: number; failed: number };

const HOLD = {
  en: "We are looking into this and will write to you again soon.",
  ar: "ننظر في طلبك وسنراسلك مجددًا قريبًا." };
const line = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 1200);
const MAX_PER_PASS = 20;

type Env = { store: MarketingStore; now: () => string };

/** One pass over every open entry. */
export async function marketingAnswerSupport(env: Env,
  draft: MarketingSupportDrafter): Promise<MarketingSupportPass> {
  const out: MarketingSupportPass = { answered: 0, escalated: 0, held: 0,
    failed: 0 };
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
      if (prior.some((r) => r.outcome !== "escalated")) continue;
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
  let round = prior.length + 1;
  let seat: string | null = round === 1 ? e.seat : e.escalatesTo;
  while (seat !== null && round <= 2) {
    const d = await draft({ seat, round, matter: e.matter, topic: e.topic,
      lang: e.lang, email: e.email, order: e.order, message: e.message,
      ...(round > 1 ? { from: e.seat } : {}) });
    if (!d.ok) { out.failed += 1; return; }
    const last = round === 2 || e.escalatesTo === null;
    const outcome = d.settled ? "answered" : last ? "held" : "escalated";
    const text = d.settled ? { en: line(d.en), ar: line(d.ar) }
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
