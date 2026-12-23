// Carries out the sends a person released, with no agent: beside the
// action worker, and by the same path as `message_send`. A send is
// claimed before it goes, so two passes send it once; one whose outcome
// is not known is tried again under the same key, which the sender
// keeps; one that cannot go ends where a person sees it, with why.
import type {
  MarketingAction, MarketingMessageSendInput,
} from "@payroll/contract";
import { marketingOk, type MarketingPorts } from "../ports";
import type { MarketingFlagger } from "./flagger";
import { marketingSendEnd } from "./send-end";
import { marketingCarrySend } from "./toolhost-message";
import type { MarketingMessagePart } from "./toolhost-parts-types";
import type { MarketingToolEnv } from "./toolhost-types";

export type MarketingSendPassDeps = { ports: MarketingPorts;
  flagger: MarketingFlagger;
  messages?: MarketingMessagePart | undefined };

/** How long a claim holds before another pass may try. */
const CLAIM_MS = 5 * 60_000;
/** Answers that say "not now": the send stays released. */
const LATER = ["facts-unreadable", "internal", "store-failed"];

type Held = { period?: string; claimedUntil?: string };
const held = (a: MarketingAction) => (a.answerData ?? {}) as Held;

/** The send as the person saw it, rebuilt from its stored payload. */
async function inputOf(d: MarketingSendPassDeps, a: MarketingAction) {
  const got = await d.ports.store.get(a.client, "payload", a.payload.ref);
  const b = got.ok ? got.record.body : undefined;
  if (b?.type !== "send") return undefined;
  const version = Number(b.campaign.slice(b.campaign.lastIndexOf("-") + 1));
  return { client: a.client, key: b.key, channel: b.channel,
    campaign: { artifact: "email-campaign", version },
    audience: b.audience, body: b.words,
    flow: a.classId === "send-in-approved-flow",
    ...(b.subject === undefined ? {} : { subject: b.subject }),
    ...(b.template === undefined ? {} : { template: b.template }),
    ...(b.standingRelease === undefined ? {}
      : { standingRelease: b.standingRelease }) } as
    MarketingMessageSendInput;
}

/** Takes the send for this pass, or not when another has it or the
 * release no longer stands. */
async function claim(d: MarketingSendPassDeps, a: MarketingAction,
  now: string): Promise<boolean> {
  const t = await d.ports.store.transaction(a.client, async (tx) => {
    const got = await tx.get(a.client, "action", a.id);
    if (!got.ok) return got;
    const x = got.record;
    if (x.state !== "held" || x.allowedBy.by !== "person"
      || (held(x).claimedUntil ?? "") > now) return marketingOk({ no: 1 });
    const w = await tx.replace(a.client, "action", { ...x, answerData: {
      ...held(x), claimedUntil: new Date(Date.parse(now) + CLAIM_MS)
        .toISOString() } }, got.version);
    return w.ok ? marketingOk({ no: 0 }) : w;
  });
  return t.ok && (t as unknown as { no: number }).no === 0;
}

async function carry(d: MarketingSendPassDeps, a: MarketingAction,
  i: MarketingMessageSendInput) {
  const env = { ports: d.ports, flagger: d.flagger, run: {
    client: a.client, agent: a.agent, step: {}, task: { agent: a.agent,
      period: held(a).period ?? "" } },
  opts: d.messages ? { parts: { messages: d.messages } } : {} };
  return marketingCarrySend(env as unknown as MarketingToolEnv, i);
}

async function one(d: MarketingSendPassDeps, a: MarketingAction,
  now: string): Promise<"sent" | "ended" | "kept"> {
  if (a.notAfter !== undefined && Date.parse(now) > Date.parse(a.notAfter)) {
    return await marketingSendEnd(d.ports, a, now,
      "its time to go has passed") ? "ended" : "kept";
  }
  const i = await inputOf(d, a);
  if (!i || !await claim(d, a, now)) return "kept";
  const got = await carry(d, a, i);
  if (got.ok) {
    return (got as unknown as { output: { sent?: boolean } }).output.sent
      ? "sent" : "kept";
  }
  // "code: the reason in words"
  const [code = "", ...rest] = got.message.split(": ");
  if (LATER.includes(code)) return "kept";
  return await marketingSendEnd(d.ports, a, now, rest.join(": ") || code)
    ? "ended" : "kept";
}

/** The pass over one client's released sends. */
export function marketingSendPass(d: MarketingSendPassDeps) {
  return {
    async runClient(client: string) {
      const now = await d.ports.clock.now();
      const l = await d.ports.store.list(client, "action", (a) =>
        a.payload.type === "send" && a.state === "held"
        && a.allowedBy.by === "person");
      const out = { sent: 0, ended: 0, kept: 0 };
      if (!now.ok || !l.ok) return out;
      for (const { record } of l.records) {
        out[await one(d, record, now.instant)] += 1;
      }
      return out;
    },
  };
}
