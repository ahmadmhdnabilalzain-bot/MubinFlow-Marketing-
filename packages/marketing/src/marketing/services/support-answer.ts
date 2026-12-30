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
import { marketingApart } from "./record-apart";
import {
  type MarketingSupportEntry, type MarketingSupportReply,
} from "@payroll/contract";
import type { MarketingNotify } from "../ports/notify";
import type { MarketingStore } from "../ports/store";
import {
  marketingManagementLine, MARKETING_OWNER_REPLY_DAYS,
} from "./support-line";
import {
  marketingSupportOwnerLine, marketingSupportPassedBy as passedBy,
  marketingSupportRead, marketingSupportSay,
} from "./support-words";
import {
  marketingSupportAsked as asked, marketingSupportKeyed as keyed,
  marketingSupportLine as line, marketingSupportNotAsked as notAsked,
  marketingSupportSaid as said,
} from "./support-asked";
import {
  marketingSupportHeld, marketingSupportReask, marketingSupportUnheard
    as unheard,
} from "./support-reask";
import { marketingSupportSilent as silent } from "./support-silent";
import {
  marketingSupportClose as closeAll, marketingSupportDeclared as declared,
  marketingSupportEnd as end,
  marketingSupportNo as no, marketingSupportFinish as finish,
  marketingSupportUnsay as unsay,
  type MarketingSupportDeclared,
} from "./support-matter";
import {
  marketingSupportQueue as queue, marketingSupportRelease as release,
} from "./support-release";
import { marketingSupportRewrite } from "./support-old";
import { marketingSupportReader as readerOf } from "./support-seats";
import { marketingSupportTell as tell } from "./support-tell";

/** What a seat is asked to settle. */
export type MarketingSupportAsk = { seat: string; round: number;
  client: string; matter: string; topic: string; lang: "en" | "ar";
  email: string;
  order?: string | undefined; message: string; from?: string;
  /** The last seat: nobody above it, so a matter it cannot settle goes
   * to the owner. */
  final?: boolean;
  /** The account manager's words, where a held talk is asked again. */
  note?: string };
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
  const seat = keyed(env, draft);
  const all = await env.store.operatorViewClientIds();
  if (!all.ok) return out;
  let left = MAX_PER_PASS;
  const at = (client: string, id: string, work: () => Promise<unknown>) =>
    marketingApart({ store: env.store, now: env.now, holder: client },
      client, { kind: "support", id }, () => work().catch(notAsked));
  for (const client of all.clients) {
    await at(client, client, async () => {
    const es = await env.store.list(client, "support-entry");
    if (!es.ok) throw new Error(es.message);
    for (const { record: e } of es.records) {
      if (left <= 0) return;
      await at(client, e.id, async () => {
      const rs = await env.store.list(client, "support-reply",
        (x) => x.entry === e.id);
      // unread replies are not no replies: the next pass looks again
      if (!rs.ok) return;
      const prior = rs.records.map((x) => x.record);
      if (!await unsay(env.store, e) || !await finish(env.store, e)) {
        out.failed += 1;
        return;
      }
      // one matter on all its rows: what was declared counts first
      const said = await declared(env.store, e);
      if (no(said)) {
        // a draft stopped leaves one row; anything else ends the matter
        const ok = said!.drafted
          ? await release(env, seat, e, prior) && await closeAll(env, e)
          : await end(env, e, said!);
        if (!ok) out.failed += 1;
        return;
      }
      if (said?.silent && said.reply?.do === "own-reply") {
        if (!await ownReply(env, e, prior, said)) out.failed += 1;
        return;
      }
      await marketingSupportReask(env, seat, e);
      await marketingSupportRewrite(env, seat, e, prior);
      if (!await release(env, seat, e, prior)) out.failed += 1;
      if (prior.some((r) => ["answered", "held", "owner"]
        .includes(r.outcome))) return;
      const waits = prior.filter((r) => r.outcome === "deferred")
        .map((r) => r.until ?? "").sort().at(-1);
      if (waits && waits > env.now()) return;
      left -= 1;
      await settle(env, seat, e, prior, out);
      });
    }
    });
  }
  return out;
}

/** Rounds of one entry until it is answered, with the owner, or a
 * drafter fails. A matter passed up is told back to the seat that
 * passed it, which confirms. */
async function settle(env: Env, draft: MarketingSupportDrafter,
  e: MarketingSupportEntry, prior: MarketingSupportReply[],
  out: MarketingSupportPass) {
  const waited = prior.filter((r) => r.outcome === "deferred");
  const deferrals = waited.filter((r) => r.id.includes("/c")).length;
  let round = prior.length - waited.length + 1;
  let seat: string | null = round === 1 ? e.seat : e.escalatesTo;
  while (seat !== null && round <= 2) {
    const last = round === 2 || e.escalatesTo === null;
    const d = await asked(draft, { seat, round, client: e.client,
      matter: e.matter,
      topic: e.topic, lang: e.lang, email: e.email, order: e.order,
      message: e.message, ...(round > 1 ? { from: e.seat } : {}),
      ...(last ? { final: true } : {}) });
    if (!d.ok && d.code === "over-cap" && deferrals < MAX_DEFERRALS) {
      return defer(env, e, seat, round, deferrals, out);
    }
    // failed or empty: one counted ask; at the third the matter is told
    if (d.ok ? !said(d) : d.code !== "over-cap") {
      const got = await silent(env, e, seat, round, prior);
      if (!got) { out.failed += 1; return; }
      if (!got.held) { out.deferred += 1; return; }
      await toOwner(env, e, seat, round, null, out);
      if (!await unheard(env, e, got.held)) out.failed += 1;
      return;
    }
    const settled = d.ok && d.settled;
    if (!settled && last) {
      return toOwner(env, e, seat, round, d.ok ? d : null, out);
    }
    const id = `reply-${e.id}-r${round}`;
    const text = settled && d.ok ? { en: line(d.en), ar: line(d.ar) }
      : null;
    // no seat passes its own words: they wait until another has
    const reader = round === 1 ? readerOf(e) : e.seat;
    if (text
      && !await tell(env, e, reader, seat, marketingSupportSay(text))) {
      out.failed += 1;
      return;
    }
    const w = await env.store.create(e.client, "support-reply", {
      id: `${e.id}/r${round}`, entry: e.id, client: e.client, round, seat,
      outcome: settled ? "answered" : "escalated",
      ...(text ? { message: id } : {}),
      ...(text ? { waits: text } : {}), at: env.now() });
    if (!w.ok && w.code !== "exists") { out.failed += 1; return; }
    out[settled ? "answered" : "escalated"] += 1;
    if (settled) return;
    round += 1;
    seat = e.escalatesTo;
  }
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
  // nothing drafted leaves nothing to confirm: the line goes at once
  const waits = d !== null;
  const reader = round === 1 ? readerOf(e) : e.seat;
  // the passing seat reads all the client would, the line about
  // management included
  if ((waits || round > 1) && !await tell(env, e, reader, seat,
    waits ? marketingSupportSay(text) : undefined)) {
    out.failed += 1;
    return;
  }
  // nothing drafted: the talk is filed, stays open and holds
  if (!d && round === 1 && !await tell(env, e, reader, seat, undefined)) {
    out.failed += 1;
    return;
  }
  if (!d && !await marketingSupportHeld(env.store, e, seat, env.now())) {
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
    outcome: "owner", message: id, ...(waits ? { waits: text }
      : { passed: passedBy(text, e.lang, reader, `od-${e.id}`) }),
    at: env.now() });
  if (!w.ok && w.code !== "exists") { out.failed += 1; return; }
  if (!waits && !await queue(env, e, id, text)) {
    out.failed += 1;
    return;
  }
  out.owner += 1;
}

/** The person's own reply on the row of a silence: it goes, once. */
async function ownReply(env: Env, e: MarketingSupportEntry,
  prior: readonly MarketingSupportReply[],
  said: MarketingSupportDeclared) {
  const w = marketingSupportRead(said.words);
  if (!w) return false;
  const id = `reply-${e.id}-own`;
  if (!prior.some((r) => r.message === id)) {
    const made = await env.store.create(e.client, "support-reply", {
      id: `${e.id}/r9`, entry: e.id, client: e.client, round: 9,
      seat: said.by, outcome: "answered", message: id, at: env.now(),
      passed: passedBy(w, e.lang, said.by) });
    if (!made.ok && made.code !== "exists") return false;
  }
  if (!await queue(env, e, id, w)) return false;
  return end(env, e, said);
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

export { marketingManagementLine, MARKETING_OWNER_REPLY_DAYS };
