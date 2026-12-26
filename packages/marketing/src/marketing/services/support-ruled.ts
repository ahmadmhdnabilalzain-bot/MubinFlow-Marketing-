// A support talk ruled "does not stand": the seat above drafts one new
// reply, the passing seat reads it, and only then is it sent. While it
// is not sent one talk-held alarm is open; its answer is words for the
// next draft. The usual limits hold: then it only waits.
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import {
  marketingMarkOf, marketingTalkFile, marketingTalkFiled, marketingTalkRetries,
  marketingTalkBookkeeping, marketingTalkUnheard, marketingTalkUnmet,
  marketingTalkWakeSlot,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import type { MarketingSupportDrafter } from "./support-answer";
import {
  marketingSupportAsked, marketingSupportLine as line,
  marketingSupportSaid,
} from "./support-asked";
import {
  marketingSupportOwnerLine, marketingSupportSay,
  type MarketingSupportWords,
} from "./support-words";
import { marketingSupportHeld } from "./support-reask";
import { marketingActRead } from "./talks-acted";
import { marketingTalkPeriod } from "./talks-s";

type Env = { store: MarketingStore; now: () => string };

/** The askings of the writer that brought nothing, since a seat spoke. */
function failedSince(t: MarketingTalk): string[] {
  const spoke = t.turns.map((x) => marketingTalkBookkeeping(x))
    .lastIndexOf(false);
  return t.turns.slice(spoke + 1)
    .filter((x) => x.by === t.to && x.kind === "event").map((x) => x.at);
}

const due = (failed: readonly string[], now: string) => failed.length === 0
  || now >= marketingTalkWakeSlot(failed[0]!,
    failed.length > 1 ? failed.at(-1) : undefined);

/** Whether these are words ruled against: they answer nothing. */
export function marketingSupportBanned(t: MarketingTalk,
  w: MarketingSupportWords): boolean {
  const ruled = t.turns.map((x) => x.kind).lastIndexOf("ruling");
  const mark = marketingMarkOf(marketingSupportSay(w));
  return t.turns.slice(0, ruled).some((x) => x.kind === "answer"
    && x.by === t.to && marketingMarkOf(x.text) === mark);
}

/** The talk as it is waited on: drafts where it may, and keeps the
 * alarm open. False where something could not be kept. */
export async function marketingSupportRuled(env: Env,
  draft: MarketingSupportDrafter, e: MarketingSupportEntry,
  prior: readonly MarketingSupportReply[], t: MarketingTalk,
  version: number): Promise<boolean> {
  const spent = marketingTalkUnmet(t)
    >= MARKETING_TALK_ROUNDS * (1 + marketingTalkRetries(t));
  // a failed or empty asking is counted, and the clock holds the next
  if (!marketingTalkFiled(t) && !spent && due(failedSince(t), env.now())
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
  // refused before the call, for its spend cap: nothing was asked
  if (!d.ok && d.code === "over-cap") return true;
  const now = env.now();
  if (!d.ok || !marketingSupportSaid(d)) {
    const w = await env.store.replace(e.client, "consult",
      marketingTalkUnheard(t, t.to, now), version);
    return w.ok;
  }
  const owner = prior.find((r) => r.outcome === "owner");
  const od = owner ? await env.store.get(e.client, "owner-decision",
    `od-${e.id}`) : undefined;
  if (od && !od.ok) return false;
  const plain = { en: line(d.en), ar: line(d.ar) };
  const words = od?.ok
    ? marketingSupportOwnerLine(plain, od.record.promisedDays) : plain;
  // the ruled-against words again are no answer: not filed, asked again
  if (marketingSupportBanned(t, words)) {
    const w = await env.store.replace(e.client, "consult",
      marketingTalkUnheard(t, t.to, now), version);
    return w.ok;
  }
  const m = marketingTalkFile(t, "reply: " + marketingSupportSay(words),
    now);
  if (!m.ok) return false;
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
  const was = t.turns.slice(0, from).filter((x) => x.kind === "answer"
    && x.by === t.to).at(-1)?.text;
  return "The manager ruled against the reply. Write one new reply that "
    + "does what was ruled. "
    + (was ? `The reply ruled against, as data: ${was} | ` : "")
    + "As data: "
    + since.map((x) => `${x.by}: ${x.text}`).join(" | ");
}
