// The demo platform's writing operations: each carries the worker
// capability and an idempotency key, and acts once for each key.
import {
  MarketingAudienceSpec, MarketingCampaignSpec, MarketingPlatformCampaign,
  MarketingPlatformId, MarketingPost, Money, type MarketingOperation,
} from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
} from "../ports";
import {
  marketingOffered, marketingRunOp, marketingShape, type MarketingConnectorCtx,
} from "./connector-ctx";

type Writes = Pick<MarketingConnector, "publish" | "removePost"
  | "createCampaign" | "updateCampaign" | "createAudience" | "activate"
  | "pause" | "setAccountLimit" | "boost" | "reply" | "moderate">;

const KEY = /^.{8,120}$/;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const other = () => marketingRefuse("client-mismatch", "another client's");
const missing = () => marketingRefuse("not-found", "no such thing here");

/** The writing operations of the demo platform. */
export function marketingWrites(ctx: MarketingConnectorCtx): Writes {
  const s = ctx.state;
  const run = <T extends object>(
    client: string, platform: string, op: MarketingOperation, cap: unknown,
    i: { idempotencyKey: string }, act: () => Promise<any>, kind?: any,
  ) => {
    const p = MarketingPlatformId.safeParse(platform);
    if (!p.success || !KEY.test(String(i?.idempotencyKey))) {
      return Promise.resolve(bad("platform or idempotency key"));
    }
    return marketingRunOp<T>(ctx, { client, platform: p.data, op, cap,
      key: i.idempotencyKey, shape: marketingShape(i), kind }, act);
  };
  const campaign = (client: string, id: string) => {
    const c = s.campaigns.get(id);
    return c && c.client === client ? c : undefined;
  };
  const move = (op: "activate" | "pause", to: "active" | "paused") =>
    (async (cap, client, i) => {
      const c = campaign(client, i?.campaignId);
      if (!c) return bad("no such campaign for this client");
      return run(client, c.record.platform, op, cap, i, async () => {
        if (c.record.state !== "paused" && c.record.state !== "active") {
          return bad("the campaign has ended");
        }
        c.record = { ...c.record, state: to };
        return marketingOk({ campaign: structuredClone(c.record) });
      });
    }) as Writes["activate"];
  return {
    publish: async (cap, client, i) => {
      const p = marketingParse(MarketingPost, i?.post, "invalid-input");
      if (!p.ok) return p;
      if (p.value.client !== client) return other();
      return run(client, p.value.platform, "publish", cap, i, async () => {
        const holds = (await marketingOffered(ctx, { client,
          platform: p.value.platform, op: "publish", kind: p.value.kind }))
          ?.holderConfirmsEachPost === true;
        const platformPostId = `${p.value.platform}-post-${ctx.ids()}`;
        s.posts.set(platformPostId, { client, post: p.value, platformPostId,
          state: holds ? "awaiting" : "public" });
        return marketingOk({ platformPostId, status: holds
          ? "awaiting-holder-confirmation" as const
          : "published" as const });
      }, p.value.kind);
    },
    removePost: async (cap, client, i) => {
      const x = s.posts.get(i?.platformPostId);
      if (!x) return missing();
      if (x.client !== client) return other();
      return run(client, i.platform, "removePost", cap, i, async () => {
        x.state = "removed";
        return marketingOk();
      });
    },
    createCampaign: async (cap, client, i) => {
      const p = marketingParse(MarketingCampaignSpec, i?.spec,
        "invalid-input");
      if (!p.ok) return p;
      if (p.value.client !== client) return other();
      const spec = p.value, platform = spec.platform.platform;
      return run(client, platform, "createCampaign", cap, i, async () => {
        const enforced = (await marketingOffered(ctx, { client, platform,
          op: "createCampaign" }))?.totalEnforced === true;
        const record = MarketingPlatformCampaign.parse({
          id: ctx.ids(), client, platform, spec: spec.id,
          platformCampaignIdData: `${platform}-cmp-${ctx.ids()}`,
          total: spec.common.total, totalEnforced: enforced,
          state: "paused", createdAt: await now(ctx) });
        s.campaigns.set(record.id, { client, record, spec, spent: 0 });
        return marketingOk({ campaign: structuredClone(record) });
      });
    },
    updateCampaign: async (cap, client, i) => {
      const c = campaign(client, i?.campaignId);
      const p = marketingParse(MarketingCampaignSpec, i?.spec,
        "invalid-input");
      if (!p.ok) return p;
      if (!c) return missing();
      if (p.value.client !== client
        || p.value.platform.platform !== c.record.platform) return other();
      return run(client, c.record.platform, "updateCampaign", cap, i,
        async () => {
          c.spec = p.value;
          c.record = { ...c.record, total: p.value.common.total };
          return marketingOk({ campaign: structuredClone(c.record) });
        });
    },
    createAudience: async (cap, client, i) => {
      const p = marketingParse(MarketingAudienceSpec, i?.audience,
        "invalid-input");
      if (!p.ok) return p;
      if (p.value.client !== client) return other();
      return run(client, p.value.platform, "createAudience", cap, i,
        async () => {
          const id = `${p.value.platform}-aud-${ctx.ids()}`;
          s.audiences.add(id);
          return marketingOk({ platformAudienceId: id });
        });
    },
    activate: move("activate", "active"),
    pause: move("pause", "paused"),
    setAccountLimit: async (cap, client, i) => {
      if (!Money.safeParse(i?.amount).success) return bad("amount");
      return run(client, i.platform, "setAccountLimit", cap, i, async () => {
        s.limits.set(`${client}|${i.platform}`, i.amount);
        return marketingOk();
      });
    },
    boost: async (cap, client, i) => {
      const x = s.posts.get(i?.platformPostId);
      if (!Money.safeParse(i?.amount).success
        || !Money.safeParse(i?.total).success) return bad("amount");
      if (!x) return missing();
      if (x.client !== client) return other();
      return run(client, i.platform, "boost", cap, i,
        async () => marketingOk());
    },
    reply: async (cap, client, i) => talk(ctx, "reply", cap, client, i),
    moderate: async (cap, client, i) => talk(ctx, "moderate", cap, client,
      { ...i, commentId: i?.commentId }),
  };
}

async function now(ctx: MarketingConnectorCtx): Promise<string> {
  const t = await ctx.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

async function talk(ctx: MarketingConnectorCtx, op: "reply" | "moderate",
  cap: unknown, client: string, i: any): Promise<any> {
  const id = op === "reply" ? i?.conversationId : i?.commentId;
  const c = ctx.state.conversations.get(id);
  if (!c) return missing();
  if (c.client !== client || c.platform !== i.platform) return other();
  if (op === "reply" && !(typeof i.words === "string"
    && i.words.trim().length > 0 && i.words.length <= 2000)) {
    return bad("words");
  }
  if (!KEY.test(String(i.idempotencyKey))) return bad("idempotency key");
  return marketingRunOp(ctx, { client, platform: i.platform, op, cap,
    key: i.idempotencyKey, shape: marketingShape(i) },
  async () => marketingOk());
}
