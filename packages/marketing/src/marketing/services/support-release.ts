// A matter passed up is written to the client only once the seat that
// passed it has confirmed what the seat above did (the talk rule). Until
// then the words wait on the reply record. A talk ruled against sends
// nothing until a new reply is read (support-ruled.ts).
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import { marketingKeyedId } from "./common";
import type { MarketingStore } from "../ports/store";
import type { MarketingSupportDrafter } from "./support-answer";
import {
  marketingSupportBlank, marketingSupportPassedBy, marketingSupportRead,
  type MarketingSupportWords,
} from "./support-words";
import { marketingSupportHeld } from "./support-reask";
import {
  marketingSupportBanned, marketingSupportRuled,
} from "./support-ruled";
import { marketingSupportByPerson } from "./support-by-person";
import { marketingSupportStopped } from "./support-matter";
import {
  marketingTalkDue, type MarketingTalk,
} from "@payroll/engine/marketing";

export const marketingSupportQueue = async (env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry, id: string,
text: { en: string; ar: string }) => {
  // the door that sends: marks alone never reach a client, and the
  // matter is looked at right before anything is queued
  if (marketingSupportBlank(text)) return false;
  if (await marketingSupportStopped(env.store, e)) return true;
  const m = await env.store.create(e.client, "client-message", {
    id, client: e.client, direction: "out", state: "queued",
    reason: "support-reply", text, to: e.email, at: env.now() });
  return m.ok || m.code === "exists";
};

const PASSED = "reply: ";

/** The words the passing seat passed, never words ruled against: after
 * a ruling against, only the new reply filed after it. */
function passedOf(t: MarketingTalk): MarketingSupportWords | null {
  const ruled = t.turns.map((x) => x.kind).lastIndexOf("ruling");
  if (t.stands !== false) {
    const said = t.turns.filter((x) => x.kind === "answer" && x.by === t.to);
    return marketingSupportRead(said.at(-1)?.text ?? "");
  }
  const filed = t.turns.slice(ruled + 1)
    .filter((x) => x.kind === "event" && x.text.includes(PASSED)).at(-1);
  const w = filed && marketingSupportRead(
    filed.text.slice(filed.text.indexOf(PASSED) + PASSED.length));
  return w && !marketingSupportBanned(t, w) ? w : null;
}

/** The one record of what may go out, written once. */
async function record(env: { store: MarketingStore; now: () => string },
  e: MarketingSupportEntry, prior: readonly MarketingSupportReply[],
  t: MarketingTalk, w: MarketingSupportWords):
  Promise<MarketingSupportReply | null> {
  const id = `${e.id}/r9`;
  const had = prior.find((r) => r.id === id);
  if (had) return had;
  const owner = prior.some((r) => r.outcome === "owner");
  const next: MarketingSupportReply = { id, entry: e.id, client: e.client,
    round: 9, seat: t.to, outcome: "answered",
    message: `reply-${e.id}-passed`, at: env.now(),
    passed: marketingSupportPassedBy(w, e.lang, t.asker,
      owner ? `od-${e.id}` : undefined) };
  const made = await env.store.create(e.client, "support-reply", next);
  return made.ok ? next : null;
}

/** Queues what was passed, where its talk is confirmed; a talk ruled
 * against is first answered anew. */
export async function marketingSupportRelease(env: { store: MarketingStore;
  now: () => string }, draft: MarketingSupportDrafter,
e: MarketingSupportEntry, prior: readonly MarketingSupportReply[]):
Promise<boolean> {
  // a record whose message was not queued is queued now
  for (const r of prior) {
    if (r.passed && r.message && !await marketingSupportQueue(env, e,
      r.message, { en: r.passed.en, ar: r.passed.ar })) return false;
  }
  const t = await env.store.get(e.client, "consult",
    marketingKeyedId("talk-support", e.client, e.id));
  if (!t.ok) return t.code === "not-found";
  if (t.record.state !== "confirmed") {
    return marketingSupportByPerson(env, e, prior, t.record, t.version,
      { read: passedOf, record, closed });
  }
  if (marketingTalkDue(t.record)) {
    return marketingSupportRuled(env, draft, e, prior, t.record, t.version);
  }
  if (!prior.some((r) => r.waits || r.id.endsWith("/r9"))
    && t.record.stands !== false) return true;
  // the owner has answered: the line that says they will is out of date
  const told = await env.store.get(e.client, "owner-answer", `oa-${e.id}`);
  if (told.ok) return closed(env, e.client, t.record.id);
  if (told.code !== "not-found") return false;
  const w = passedOf(t.record);
  if (w === null) {
    return marketingSupportHeld(env.store, e, t.record.to, env.now(),
      "what was passed is not a reply in both languages; nothing is sent");
  }
  const r = await record(env, e, prior, t.record, w);
  if (!r?.passed || !await marketingSupportQueue(env, e, r.message!,
    { en: r.passed.en, ar: r.passed.ar })) return false;
  return closed(env, e.client, t.record.id);
}

/** The reply is sent: the alarm of an unsent one has no cause left. */
async function closed(env: { store: MarketingStore; now: () => string },
  client: string, talk: string): Promise<boolean> {
  const l = await env.store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && a.subject.startsWith(`talk ${talk}`)
    && a.answer === undefined && a.closedAt === undefined);
  if (!l.ok) return false;
  for (const { record, version } of l.records) {
    const w = await env.store.replace(client, "alarm",
      { ...record, closedAt: env.now() }, version);
    if (!w.ok) return false;
  }
  return true;
}
