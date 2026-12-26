// A support talk ruled "does not stand": the seat above drafts one new
// reply, the passing seat reads it, and only then is it sent. While it
// is not sent one talk-held alarm is open; its answer is words for the
// next draft. The usual limits hold: then it only waits.
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import {
  marketingTalkFile, marketingTalkFiled, marketingTalkRetries,
  marketingTalkSilent, marketingTalkUnheard, marketingTalkUnmet,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import type { MarketingSupportDrafter } from "./support-answer";
import {
  marketingSupportAsked, marketingSupportLine as line,
  marketingSupportSaid,
} from "./support-asked";
import {
  marketingSupportKept, type MarketingSupportWaiting,
} from "./support-passed";
import { marketingSupportHeld } from "./support-reask";
import { marketingActRead } from "./talks-acted";
import { marketingTalkPeriod } from "./talks-s";

type Env = MarketingSupportWaiting;

/** The talk as it is waited on: drafts where it may, and keeps the
 * alarm open. False where something could not be kept. */
export async function marketingSupportRuled(env: Env,
  draft: MarketingSupportDrafter, e: MarketingSupportEntry,
  prior: readonly MarketingSupportReply[], t: MarketingTalk,
  version: number): Promise<boolean> {
  const spent = marketingTalkSilent(t, t.to) || marketingTalkUnmet(t)
    >= MARKETING_TALK_ROUNDS * (1 + marketingTalkRetries(t));
  if (!marketingTalkFiled(t) && !spent
    && !await drafted(env, draft, e, prior, t, version)) return false;
  return marketingSupportHeld(env.store, e, t.to, env.now(),
    "ruled against, and no new reply is sent yet");
}

async function drafted(env: Env, draft: MarketingSupportDrafter,
  e: MarketingSupportEntry, prior: readonly MarketingSupportReply[],
  t: MarketingTalk, version: number): Promise<boolean> {
  const d = await marketingSupportAsked(draft, { seat: t.to, round: 2,
    matter: e.matter, topic: e.topic, lang: e.lang, email: e.email,
    order: e.order, message: e.message, from: t.asker, final: true,
    note: noted(t) });
  // refused before it was asked: the next pass asks
  if (!d.ok) return true;
  const now = env.now();
  if (!marketingSupportSaid(d)) {
    const w = await env.store.replace(e.client, "consult",
      marketingTalkUnheard(t, t.to, now), version);
    return w.ok;
  }
  const kept = await marketingSupportKept(env, e, latest(e, prior, now),
    { en: line(d.en), ar: line(d.ar) });
  const m = marketingTalkFile(t, `the reply "${line(d.en)}"`, now);
  if (!kept || !m.ok) return false;
  const period = await marketingTalkPeriod(env.store, e.client, now);
  const r = await env.store.transaction(e.client, async (tx) => {
    const talk = { ...m.talk };
    if (!await marketingActRead(tx, talk, { now, period })) {
      return marketingRefuse("store-failed", "no task to read the reply");
    }
    const w = await tx.replace(e.client, "consult", talk, version);
    return w.ok ? marketingOk({})
      : marketingRefuse("store-failed", w.message);
  });
  return r.ok;
}

/** The ruling, what was said since, and what the manager answered. */
function noted(t: MarketingTalk): string {
  const from = t.turns.map((x) => x.kind).lastIndexOf("ruling");
  const since = t.turns.slice(from).filter((x) => x.kind === "ruling"
    || x.kind === "ask" || (x.kind === "answer" && x.by === t.asker));
  return "The manager ruled against the reply. Write one new reply that "
    + "does what was ruled. As data: "
    + since.map((x) => `${x.by}: ${x.text}`).join(" | ");
}

/** The last reply record, or one to number the first from. */
function latest(e: MarketingSupportEntry,
  prior: readonly MarketingSupportReply[], at: string):
  MarketingSupportReply {
  const last = [...prior].filter((r) => r.outcome !== "deferred")
    .sort((a, b) => a.round - b.round).at(-1);
  return last ? { ...last, outcome: "answered" } : { id: `${e.id}/r1`,
    entry: e.id, client: e.client, round: 1, seat: e.seat,
    outcome: "answered", at };
}
