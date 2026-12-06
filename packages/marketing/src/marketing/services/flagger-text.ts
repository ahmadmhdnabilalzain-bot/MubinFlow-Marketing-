// Words from outside: classified before any agent sees a task for
// them. The text is data. It goes to the classifier and nowhere else,
// and what comes back is a closed class and flags, never words.
import {
  MarketingCallbackEvent, type MarketingNeverId,
} from "@payroll/contract";
import {
  marketingFlagFromAnswers, MARKETING_FLAG_QUESTIONS,
  type MarketingRaise, type MarketingReplyClass,
} from "@payroll/engine/marketing";
import { marketingRefuse } from "../ports";
import {
  marketingRaiseAll, marketingReplyOwner, type MarketingFlaggerOptions,
  type MarketingFlaggerPorts, type MarketingRaisedFlag,
} from "./flagger-raise";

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
};

async function classes(
  ports: MarketingFlaggerPorts, o: MarketingFlaggerOptions,
  client: string, textData: string,
) {
  const r = await ports.classifier.classify(client, { textData,
    questions: MARKETING_FLAG_QUESTIONS });
  return marketingFlagFromAnswers({ answers: r.ok ? r.answers : undefined,
    minSure: o.minSure ?? "high" });
}

const DELETION: MarketingNeverId = "delete-live-data-or-accounts";
const REPLY: MarketingNeverId = "reply-to-complaint-or-regulated-question";

type Plan = { replyClass: MarketingReplyClass | null;
  raises: MarketingRaise[] };

async function planOf(
  ports: MarketingFlaggerPorts, o: MarketingFlaggerOptions,
  e: MarketingCallbackEvent,
): Promise<Plan | null> {
  if (e.kind === "data-deletion") {
    return { replyClass: null,
      raises: [{ id: DELETION, evidence: "data-deletion-event" }] };
  }
  if (e.textData === undefined) return { replyClass: null, raises: [] };
  const c = await classes(ports, o, e.client, e.textData);
  return c.ok ? { replyClass: c.replyClass, raises: c.raises } : null;
}

/** Whether a comment or message was classified: its marker is audited. */
export async function marketingTextMarked(
  ports: MarketingFlaggerPorts, client: string, event: string,
): Promise<boolean | null> {
  const r = await ports.audit.list(client);
  if (!r.ok) return null;
  return r.entries.some((x) => x.kind === "move"
    && x.refersTo.length === 1 && x.refersTo[0] === event);
}

/** Classifies a comment or message, raises its flags, tells the client
 * when the client handles it, and says whether an agent gets a task. */
export async function marketingFlagText(
  ports: MarketingFlaggerPorts, o: MarketingFlaggerOptions, input: unknown,
) {
  const p = MarketingCallbackEvent.safeParse(
    (input as { event?: unknown } | null)?.event);
  if (!p.success) return marketingRefuse("invalid-input",
    "the event is not valid");
  const e = p.data;
  const plan = await planOf(ports, o, e);
  const raises = plan?.raises
    ?? [{ id: REPLY, evidence: "not-classified" }];
  const made = await marketingRaiseAll(ports, e.client, e.id, raises,
    marketingReplyOwner(), "to-read");
  if (!made.ok) return made;
  const was = await marketingTextMarked(ports, e.client, e.id);
  if (was === null) return marketingRefuse("audit-failed", "unreadable");
  if (!was) {
    const now = await ports.clock.now();
    if (!now.ok) return marketingRefuse("no-clock", "the clock is down");
    const a = await ports.audit.append(e.client, { who: marketingReplyOwner(),
      at: now.instant, kind: "move", refersTo: [e.id] });
    if (!a.ok) return marketingRefuse("audit-failed", a.message);
  }
  return finish(ports, e, plan, made.flags, !was);
}

async function finish(
  ports: MarketingFlaggerPorts, e: MarketingCallbackEvent,
  plan: Plan | null, flags: MarketingRaisedFlag[], first: boolean,
): Promise<MarketingTextOutcome> {
  const s = await ports.store.get(e.client, "settings", e.client);
  const agents = s.ok && s.record.replies === "agents";
  const talks = e.kind === "comment" || e.kind === "message";
  const replyTask = talks && agents && plan?.replyClass === "routine"
    && flags.length === 0;
  const clientHandles = talks && !agents;
  if (clientHandles && first && flags.length === 0) {
    const sw = await ports.store.get(e.client, "switch", e.client);
    // contract: missing. The client's users are not listed.
    const to = sw.ok ? { kind: "user" as const,
      userId: sw.record.changedBy.userId,
      role: "client-owner" as const } : { kind: "operator" as const };
    await ports.notify.put(e.client, { to, kind: "to-read",
      refersTo: [e.id] });
  }
  return { ok: true, replyClass: plan?.replyClass ?? null, replyTask,
    clientHandles, flags };
}
