// Words from outside: classified before any agent sees a task for
// them. The text is data. It goes to the classifier and nowhere else,
// and what comes back is a closed class and flags, never words. The
// first sight of an event is recorded (a hash, never the words); a
// later sight of the same id with other words is itself flagged.
import { createHash } from "node:crypto";
import {
  MarketingCallbackEvent, type MarketingNeverId,
} from "@payroll/contract";
import {
  marketingFlagFromAnswers, MARKETING_FLAG_QUESTIONS,
  type MarketingRaise, type MarketingReplyClass,
} from "@payroll/engine/marketing";
import { marketingRefuse, type MarketingRefusal } from "../ports";
import {
  marketingAuditOnce, marketingRaiseAll, marketingReplyOwner, marketingSettle,
  marketingTellOnce, marketingRecipient, marketingSureness,
  marketingWithin,
  type MarketingFlaggerCode, type MarketingFlaggerEnv,
  type MarketingRaisedFlag,
} from "./flagger-raise";
import {
  marketingFlagKey, marketingReadMarker, marketingWriteMarker,
  type MarketingMarker,
} from "./flagger-store";

/** What became of a comment or a message. No outside words in it. */
export type MarketingTextOutcome = {
  ok: true;
  /** The class the words fell in; none for an event with no words. */
  replyClass: MarketingReplyClass | null;
  /** Whether an agent may be given a reply task for it. */
  replyTask: boolean;
  /** Whether the client is the one to handle it. */
  clientHandles: boolean;
  flags: MarketingRaisedFlag[];
  /** Whether every person a flag names has been told. */
  told: boolean;
};

const DELETION: MarketingNeverId = "delete-live-data-or-accounts";
const REPLY: MarketingNeverId = "reply-to-complaint-or-regulated-question";
const incoming = (e: { id: string }) =>
  ({ type: "incoming" as const, id: e.id });
const sha = (t: string) => createHash("sha256").update(t).digest("hex");

type Plan = { replyClass: MarketingReplyClass; raises: MarketingRaise[];
  failed: boolean };

/** Asks the classifier; a throw, a silence, a refusal, an answer for
 * another text or with keys the schema does not know: no answer. */
async function ask(env: MarketingFlaggerEnv, client: string,
  textData: string): Promise<unknown[] | undefined> {
  const textHash = sha(textData);
  try {
    const r = await marketingWithin(
      env.options.classifierTimeoutMs ?? 20_000,
      env.ports.classifier.classify(client, { textData, textHash,
        questions: MARKETING_FLAG_QUESTIONS }));
    const keys = Object.keys(r ?? {}).sort().join();
    return r.ok && keys === "answers,ok,textHash" && r.textHash === textHash
      && Array.isArray(r.answers) ? r.answers : undefined;
  } catch {
    return undefined;
  }
}

async function planOf(env: MarketingFlaggerEnv,
  e: MarketingCallbackEvent): Promise<Plan> {
  if (e.kind === "data-deletion") {
    return { replyClass: "routine", failed: false,
      raises: [{ id: DELETION, evidence: "data-deletion-event" }] };
  }
  if (e.textData === undefined) {
    return { replyClass: "routine", raises: [], failed: false };
  }
  const answers = await ask(env, e.client, e.textData);
  const c = marketingFlagFromAnswers({ answers,
    minSure: await marketingSureness(env) });
  if (!c.ok) return { replyClass: "unclear", failed: true,
    raises: [{ id: REPLY, evidence: "not-classified" }] };
  // Any question without a usable answer makes the whole of it unusable.
  const unusable = answers === undefined
    || Object.values(c.verdicts).some((v) => v === "unclear");
  const why = answers === undefined ? "classifier-unavailable"
    : "answer-unusable";
  return { replyClass: c.replyClass, failed: unusable, raises: unusable
    ? c.raises.map((r) => ({ ...r, evidence: `${r.evidence} ${why}` }))
    : c.raises };
}

type Known = Extract<MarketingMarker, { kind: "ok" }> | { kind: "bad" };

/** The first sight: classify, raise the flags, then record it, so a
 * record on file means its flags are on file too. */
async function firstSight(env: MarketingFlaggerEnv,
  e: MarketingCallbackEvent, textKey: string): Promise<Known | Refusal> {
  const plan = await planOf(env, e);
  const who = marketingReplyOwner();
  const made = await marketingRaiseAll(env, e.client, incoming(e),
    plan.raises, who, "classification");
  if (!made.ok) return made;
  const now = await env.ports.clock.now();
  if (!now.ok) return marketingRefuse("no-clock", "the clock is down");
  const mine = { status: plan.failed ? "failed" as const : "ok" as const,
    replyClass: plan.replyClass, textKey };
  const w = await marketingWriteMarker(env.ports.store, e.client, e.id, mine,
    now.instant);
  if (w === "failed") return marketingRefuse("store-failed", "no record");
  const known = w === "exists" ? await reread(env, e)
    : { kind: "ok" as const, ...mine };
  if (known.kind !== "ok") return known;
  const a = await marketingAuditOnce(env.ports, e.client, who, now.instant,
    "move", [e.id, known.textKey], marketingFlagKey(e.client, "audit-text",
      e.id));
  return a ?? known;
}

type Refusal = MarketingRefusal<MarketingFlaggerCode>;

async function reread(env: MarketingFlaggerEnv,
  e: MarketingCallbackEvent): Promise<Known> {
  const m = await marketingReadMarker(env.ports.store, e.client, e.id);
  return m.kind === "ok" ? m : { kind: "bad" };
}

async function run(env: MarketingFlaggerEnv, e: MarketingCallbackEvent) {
  const textKey = marketingFlagKey(e.client, "text-hash", e.id,
    e.textData ?? "");
  const seen = await marketingReadMarker(env.ports.store, e.client, e.id);
  const known = seen.kind === "none" ? await firstSight(env, e, textKey)
    : seen;
  if ("ok" in known) return known;
  const extra: MarketingRaise[] = known.kind === "bad"
    ? [{ id: REPLY, evidence: "classification-unreadable" }]
    : known.textKey === textKey ? []
      : [{ id: REPLY, evidence: "event-changed" }];
  const more = await marketingRaiseAll(env, e.client, incoming(e), extra,
    marketingReplyOwner(), "classification");
  return more.ok ? { known, textKey } : more;
}

/** Classifies a comment or message, raises its flags, tells the client
 * when the client handles it, and says whether an agent gets a task.
 * The answer rests on every flag standing on the event. */
export async function marketingFlagText(
  env: MarketingFlaggerEnv, input: unknown,
) {
  const p = MarketingCallbackEvent.safeParse(
    (input as { event?: unknown } | null)?.event);
  if (!p.success) return marketingRefuse("invalid-input" as const,
    "the event is not valid");
  const e = p.data;
  if (e.id !== e.id.toLowerCase()) {
    return marketingRefuse("invalid-input" as const,
      "an id is in lower case");
  }
  const r = await run(env, e);
  if ("ok" in r) return r;
  const s = await marketingSettle(env, e.client, [incoming(e)], "to-read");
  return s.ok ? finish(env, e, r.known, r.textKey, s) : s;
}

async function finish(env: MarketingFlaggerEnv, e: MarketingCallbackEvent,
  known: Known, textKey: string,
  s: { flags: MarketingRaisedFlag[]; told: boolean }):
  Promise<MarketingTextOutcome> {
  const st = await env.ports.store.get(e.client, "settings", e.client);
  const agents = st.ok && st.record.replies === "agents";
  const talks = e.kind === "comment" || e.kind === "message";
  const sound = known.kind === "ok" && known.status === "ok"
    && known.textKey === textKey;
  const cls = known.kind === "ok" ? known.replyClass : "unclear";
  const replyTask = talks && agents && sound && cls === "routine"
    && s.flags.length === 0;
  const clientHandles = talks && !agents;
  let told = s.told;
  if (known.kind === "ok" && known.status === "failed") {
    // The classifier did not answer: the event needs a person, and the
    // inbox item says that is why.
    const to = await marketingRecipient(env.ports, e.client, "client");
    told = await marketingTellOnce(env, e.client, to, "failure-notice",
      [e.id, "classification-failed"]) && told;
  }
  if (clientHandles && s.flags.length === 0) {
    const to = await marketingRecipient(env.ports, e.client, "client");
    told = await marketingTellOnce(env, e.client, to, "to-read", [e.id]);
  }
  return { ok: true, replyClass: talks ? cls : null, replyTask,
    clientHandles, flags: s.flags, told };
}
