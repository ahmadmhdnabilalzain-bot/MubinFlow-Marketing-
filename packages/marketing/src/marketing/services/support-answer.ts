// The seats answer support entries (LEDGER 4rm, 4qp, 4rd, 4td). Each
// open entry is given to its seat agent, who drafts a reply in both
// languages; the reply is queued in the outbox for the client's
// address. A seat that cannot settle the matter passes it to the seat
// above (`escalatesTo`). The last seat cannot spend the owner's money
// or make an exception: its draft goes to the client, worded honestly
// with the line that management decides and in how many working days,
// and the matter is filed in the owner's queue. Nothing is ever held
// with only a plain line, and no person is waited for in between. A
// drafter that fails leaves the entry open for the next pass.
import {
  marketingClientLine, MARKETING_TALK_ASKS,
  type MarketingSupportEntry, type MarketingSupportReply,
} from "@payroll/contract";
import type { MarketingNotify } from "../ports/notify";
import type { MarketingStore } from "../ports/store";
import { marketingKeyedId } from "./common";
import { marketingTalkHeldAlarm } from "./talks-held";
import { marketingTalkPeriod, marketingTalkTell } from "./talks-s";

/** What a seat is asked to settle. */
export type MarketingSupportAsk = { seat: string; round: number;
  matter: string; topic: string; lang: "en" | "ar"; email: string;
  order?: string | undefined; message: string; from?: string;
  /** The last seat: nobody above it, so a matter it cannot settle goes
   * to the owner. */
  final?: boolean };
/** What a seat answers: the reply in both languages, and whether it
 * settles the matter. */
export type MarketingSupportDraft =
  | { ok: true; en: string; ar: string; settled: boolean }
  /** `over-cap`: refused before the call, for its spend cap. */
  | { ok: false; message: string; code?: "over-cap" };
export type MarketingSupportDrafter =
  (a: MarketingSupportAsk) => Promise<MarketingSupportDraft>;

export type MarketingSupportPass = { answered: number; escalated: number;
  held: number; owner: number; failed: number; deferred: number };

/** The working days a client is told to wait for management. */
export const MARKETING_OWNER_REPLY_DAYS = 2;
/** "within 2 working days" in each language (Arabic has the dual). */
const daysWords = (n: number) => marketingClientLine(
  n === 1 ? "support-answer.daysOne" : n === 2 ? "support-answer.daysTwo"
    : n <= 10 ? "support-answer.daysFew" : "support-answer.daysMany",
  { n });
/** The honest line added to the last seat's draft (LEDGER 4td). */
export const marketingManagementLine = (days: number) => {
  const d = daysWords(days);
  return { en: marketingClientLine("support-answer.management",
    { days: d.en }).en, ar: marketingClientLine("support-answer.management",
    { days: d.ar }).ar };
};
/** A reply on one line, every word kept (4za). */
const line = (s: string) => s.replace(/\s+/g, " ").trim();
const MAX_PER_PASS = 20;
const HOUR = 3_600_000;
/** A reply over its cap is tried again after 1, 2, 4 and 8 hours; after
 * that the entry goes to the owner with the honest line alone. */
const MAX_DEFERRALS = 4;

type Env = { store: MarketingStore; now: () => string;
  /** Where the one notice of a capped reply goes (the operations
   * queue); absent: none is sent. */
  notify?: MarketingNotify;
  /** Working days promised for the owner's decision; 2 if unset. */
  ownerDays?: number };

const none = (): MarketingSupportPass => ({ answered: 0, escalated: 0,
  held: 0, owner: 0, failed: 0, deferred: 0 });

/** One pass over every open entry. */
export async function marketingAnswerSupport(env: Env,
  draft: MarketingSupportDrafter): Promise<MarketingSupportPass> {
  const out = none();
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
      // unread replies are not no replies: the next pass looks again
      if (!rs.ok) continue;
      const prior = rs.records.map((x) => x.record);
      if (prior.some((r) => ["answered", "held", "owner"]
        .includes(r.outcome))) continue;
      const waits = prior.filter((r) => r.outcome === "deferred")
        .map((r) => r.until ?? "").sort().at(-1);
      if (waits && waits > env.now()) continue;
      left -= 1;
      await settle(env, draft, e, prior, out);
    }
  }
  return out;
}

const said = (d: { en: string; ar: string }) =>
  line(d.en) !== "" && line(d.ar) !== "";

/** A seat that answers with no words is asked again, three times in
 * all; nothing is drafted for it. */
async function asked(draft: MarketingSupportDrafter,
  ask: MarketingSupportAsk) {
  let d = await draft(ask);
  for (let n = 1; n < MARKETING_TALK_ASKS && d.ok && !said(d); n += 1) {
    d = await draft(ask);
  }
  return d;
}

/** Rounds of one entry until it is answered, with the owner, or a
 * drafter fails. A matter passed up is told back to the seat that
 * passed it, which confirms. */
async function settle(env: Env, draft: MarketingSupportDrafter,
  e: MarketingSupportEntry, prior: MarketingSupportReply[],
  out: MarketingSupportPass) {
  const deferrals = prior.filter((r) => r.outcome === "deferred").length;
  let round = prior.length - deferrals + 1;
  let seat: string | null = round === 1 ? e.seat : e.escalatesTo;
  while (seat !== null && round <= 2) {
    const last = round === 2 || e.escalatesTo === null;
    const d = await asked(draft, { seat, round, matter: e.matter,
      topic: e.topic, lang: e.lang, email: e.email, order: e.order,
      message: e.message, ...(round > 1 ? { from: e.seat } : {}),
      ...(last ? { final: true } : {}) });
    if (!d.ok && d.code === "over-cap" && deferrals < MAX_DEFERRALS) {
      return defer(env, e, seat, round, deferrals, out);
    }
    if (!d.ok && d.code !== "over-cap") { out.failed += 1; return; }
    const settled = d.ok && said(d) && d.settled;
    if (!settled && last) {
      return toOwner(env, e, seat, round, d.ok && said(d) ? d : null, out);
    }
    const id = `reply-${e.id}-r${round}`;
    const text = settled && d.ok ? { en: line(d.en), ar: line(d.ar) }
      : null;
    if (text && !await queue(env, e, id, text)) { out.failed += 1; return; }
    if (text && round > 1
      && !await back(env, e, seat, text.en)) {
      out.failed += 1;
      return;
    }
    const w = await env.store.create(e.client, "support-reply", {
      id: `${e.id}/r${round}`, entry: e.id, client: e.client, round, seat,
      outcome: settled ? "answered" : "escalated",
      ...(text ? { message: id } : {}), at: env.now() });
    if (!w.ok && w.code !== "exists") { out.failed += 1; return; }
    out[settled ? "answered" : "escalated"] += 1;
    if (settled) return;
    round += 1;
    seat = e.escalatesTo;
  }
}

const queue = async (env: Env, e: MarketingSupportEntry, id: string,
  text: { en: string; ar: string }) => {
  const m = await env.store.create(e.client, "client-message", {
    id, client: e.client, direction: "out", state: "queued",
    reason: "support-reply", text, to: e.email, at: env.now() });
  return m.ok || m.code === "exists";
};

/** What the seat above did, told to the seat that passed the matter.
 * Where it drafted nothing, no answer is filed and the question stays
 * open. Written before the last reply record, so a failed pass tells
 * it. */
/** The account manager is told of the talk nobody drafted in. */
async function undrafted(env: Env, e: MarketingSupportEntry, seat: string) {
  const t = await env.store.get(e.client, "consult",
    marketingKeyedId("talk-support", e.client, e.id));
  return t.ok && marketingTalkHeldAlarm(env.store, e.client, t.record,
    `support entry ${e.id}: ${seat} drafted nothing`, env.now());
}

async function back(env: Env, e: MarketingSupportEntry, seat: string,
  answered: string | undefined): Promise<boolean> {
  const now = env.now();
  const r = await marketingTalkTell(env.store, {
    id: marketingKeyedId("talk-support", e.client, e.id), client: e.client,
    channel: "support", opener: e.seat, to: seat, answered,
    // what happened, and nobody's speech
    event: "answerer",
    question: `The support matter "${e.matter}" (entry ${e.id}) was `
      + "passed up." },
  { now, period: await marketingTalkPeriod(env.store, e.client, now) });
  return r.ok;
}

/** The last seat could not settle it: the client reads the seat's own
 * draft and the line about management; the owner's queue holds it. */
async function toOwner(env: Env, e: MarketingSupportEntry, seat: string,
  round: number, d: { en: string; ar: string } | null,
  out: MarketingSupportPass) {
  const days = env.ownerDays ?? MARKETING_OWNER_REPLY_DAYS;
  const ml = marketingManagementLine(days);
  const text = { en: line(`${d ? `${line(d.en)} ` : ""}${ml.en}`),
    ar: line(`${d ? `${line(d.ar)} ` : ""}${ml.ar}`) };
  const id = `reply-${e.id}-r${round}`;
  if (!await queue(env, e, id, text)) { out.failed += 1; return; }
  // the seat's draft only: the management line is the code's, for the client
  if (round > 1 && !await back(env, e, seat, d ? line(d.en) : undefined)) {
    out.failed += 1;
    return;
  }
  // passed up and nothing drafted: the talk stays open and holds
  if (round > 1 && !d && !await undrafted(env, e, seat)) {
    out.failed += 1;
    return;
  }
  const od = await env.store.create(e.client, "owner-decision", {
    id: `od-${e.id}`, entry: e.id, client: e.client, topic: e.topic,
    message: e.message, draft: text, promisedDays: days, at: env.now(),
    state: "open" });
  if (!od.ok && od.code !== "exists") { out.failed += 1; return; }
  const w = await env.store.create(e.client, "support-reply", {
    id: `${e.id}/r${round}`, entry: e.id, client: e.client, round, seat,
    outcome: "owner", message: id, at: env.now() });
  if (!w.ok && w.code !== "exists") { out.failed += 1; return; }
  out.owner += 1;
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
