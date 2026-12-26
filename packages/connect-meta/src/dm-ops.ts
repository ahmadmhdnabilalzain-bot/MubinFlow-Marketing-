// The direct-message operations, gated like the writes of the
// connector: the worker capability first, then a key; each acts once
// for its key. Reading needs no key. Hosts call `metaDm(ctx)`; the
// lead joins it to the index.
import {
  marketingHolds, marketingIsKey, marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import type { Ans } from "./graph";
import { once } from "./ledger";
import { openSession } from "./session";
import { listDms, type DmPlat, type DmThread } from "./dm-read";
import { privateReply, replyDm } from "./dm-send";

const mine = (p: unknown): p is DmPlat => p === "instagram"
  || p === "facebook";
const bad = (m: string) => marketingRefuse("invalid-input", m);

type In = { idempotencyKey: string; platform: unknown;
  words: unknown; conversationId?: unknown; commentId?: unknown };

/** What the host can call. */
export type MetaDm = {
  listDms(client: string, platform: unknown):
  Ans<{ conversations: DmThread[] }>;
  replyDm(cap: unknown, client: string, i: In): Ans<object>;
  privateReply(cap: unknown, client: string, i: In): Ans<object>;
};

export function metaDm(ctx: MetaCtx): MetaDm {
  const act = (op: "reply" | "private") =>
    async (cap: unknown, client: string, i: In) => {
      if (!marketingHolds(cap, "worker")) return marketingRefuse(
        "not-permitted", "the action worker alone writes");
      if (!marketingIsKey(i?.idempotencyKey)) return bad("idempotency key");
      if (!mine(i.platform)) return bad("platform");
      const p = i.platform;
      const o = await openSession(ctx, client, p);
      if (!o.ok) return o;
      return once(ctx, client, i.idempotencyKey, `dm-${op}`, i,
        (steps) => op === "reply"
          ? replyDm(ctx, client, o.session, p, i.conversationId, i.words,
            steps)
          : privateReply(ctx, client, o.session, p, i.commentId, i.words,
            steps));
    };
  return {
    listDms: async (client, platform) => {
      if (!mine(platform)) return marketingOk({ conversations: [] });
      const o = await openSession(ctx, client, platform);
      return o.ok ? listDms(ctx, client, o.session, platform) : o;
    },
    replyDm: act("reply"), privateReply: act("private"),
  };
}

// LEDGER 4hr: a comment or message reaches the worker as a webhook
// event, which is routed here at once: answered by the social media
// manager within the details the client confirmed (4gj), or sent to
// the client and the account manager, or ignored (loop guard).
export const ANSWER_WITHIN_MS = 15 * 60_000;

export type HookEvent = { id: string; kind: "comment" | "message";
  platform: DmPlat; senderId: string; ownId: string; text: string;
  echo?: boolean; receivedAt: string };
export type HookRoute =
  | { action: "answer"; dueBy: string }
  | { action: "escalate"; why: string; dueBy: string }
  | { action: "ignore"; why: "own-message" | "echo" | "duplicate"
    | "our-reply" };

const ESCALATE: [string, RegExp][] = [
  ["complaint", /complain|unacceptable|worst|scam|شكوى|شكوي|احتيال/i],
  ["refund", /refund|money back|chargeback|استرجاع|استرداد/i],
  ["health", /medical|doctor|allerg|side effect|pregnan|طبي|حساسية/i],
  ["legal",
    /lawyer|legal|\b(sue|sued|suing|court)\b|محامي|قانون|محكمة/i],
  ["price-or-offer",
    /\b(price|cost|discount|offer|how much)\b|كم السعر|سعر|خصم|عرض/i],
  ["angry", /!{3,}|\b(angry|furious|disgusting|terrible)\b|غاضب|سيء/i],
];

/** Where an event goes. `seen` holds event ids already routed; `sent`
 * holds the ids of the messages the agency itself sent. Both are
 * updated here. The deadline is 15 minutes after receipt, any hour. */
export function routeHook(e: HookEvent, seen: Set<string>,
  sent: ReadonlySet<string>): HookRoute {
  if (e.senderId === e.ownId) return { action: "ignore", why: "own-message" };
  if (e.echo === true) return { action: "ignore", why: "echo" };
  if (sent.has(e.id)) return { action: "ignore", why: "our-reply" };
  if (seen.has(e.id)) return { action: "ignore", why: "duplicate" };
  seen.add(e.id);
  const dueBy = new Date(Date.parse(e.receivedAt) + ANSWER_WITHIN_MS)
    .toISOString();
  const hit = ESCALATE.find(([, re]) => re.test(e.text));
  return hit ? { action: "escalate", why: hit[0], dueBy }
    : { action: "answer", dueBy };
}

/** True when an answer is owed and the 15 minutes have passed. */
export const answerLate = (dueBy: string, now: string) =>
  Date.parse(now) > Date.parse(dueBy);
