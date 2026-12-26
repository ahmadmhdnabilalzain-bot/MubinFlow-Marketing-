// The words a client is sent are the last ones passed. Where the seat
// above answered again after a no, they are put into both languages
// again, verbatim in their own one, and kept as a later reply record.
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import type { MarketingTalk } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import {
  marketingManagementLine, type MarketingSupportDrafter,
} from "./support-answer";
import {
  marketingSupportAsked, marketingSupportLine as line,
  marketingSupportSaid,
} from "./support-asked";

export type MarketingSupportWaiting = { store: MarketingStore;
  now: () => string };
type Pair = { en: string; ar: string };

const ARABIC = /[\u0600-\u06FF]/;

/** The pair of `words`: theirs verbatim, the other language drafted. */
export async function marketingSupportPair(draft: MarketingSupportDrafter,
  e: MarketingSupportEntry, t: MarketingTalk, words: string):
  Promise<Pair | null> {
  const d = await marketingSupportAsked(draft, { seat: t.to, round: 2,
    matter: e.matter, topic: e.topic, lang: e.lang, email: e.email,
    order: e.order, message: e.message, from: t.asker, final: true,
    note: "Send exactly these words, which your colleague has passed, "
      + `in both languages: ${words}` });
  if (!d.ok || !marketingSupportSaid(d)) return null;
  return ARABIC.test(words) ? { en: line(d.en), ar: line(words) }
    : { en: line(words), ar: line(d.ar) };
}

/** Keeps `pair` as the reply that now waits, after the ones before. */
export async function marketingSupportKept(env: MarketingSupportWaiting,
  e: MarketingSupportEntry, held: MarketingSupportReply, pair: Pair):
  Promise<MarketingSupportReply | null> {
  const round = held.round + 1;
  const next: MarketingSupportReply = { ...held,
    id: `${e.id}/r${round}`, round, message: `reply-${e.id}-r${round}`,
    waits: pair, at: env.now() };
  const w = await env.store.create(e.client, "support-reply", next);
  return w.ok ? next : null;
}

/** The reply that holds the words last passed: `held` where it does. */
export async function marketingSupportPassed(env: MarketingSupportWaiting,
  draft: MarketingSupportDrafter, e: MarketingSupportEntry,
  held: MarketingSupportReply, t: MarketingTalk):
  Promise<MarketingSupportReply | null> {
  const said = t.turns.filter((x) => x.kind === "answer" && x.by === t.to);
  const words = said.at(-1)?.text;
  // never refused and answered anew: what was drafted is what was passed
  if (words === undefined || words === said[0]!.text
    || [held.waits!.en, held.waits!.ar].some((x) =>
      x.startsWith(line(words)))) return held;
  const pair = await marketingSupportPair(draft, e, t, words);
  if (pair === null) return null;
  if (held.outcome !== "owner") {
    return marketingSupportKept(env, e, held, pair);
  }
  // the owner's line about management stays on what the client reads
  const od = await env.store.get(e.client, "owner-decision", `od-${e.id}`);
  if (!od.ok) return null;
  const ml = marketingManagementLine(od.record.promisedDays);
  const full = { en: line(`${pair.en} ${ml.en}`),
    ar: line(`${pair.ar} ${ml.ar}`) };
  const w = await env.store.replace(e.client, "owner-decision",
    { ...od.record, draft: full }, od.version);
  return w.ok ? marketingSupportKept(env, e, held, full) : null;
}
