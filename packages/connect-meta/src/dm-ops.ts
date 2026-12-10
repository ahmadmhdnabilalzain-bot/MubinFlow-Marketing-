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
