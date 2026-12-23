// The demo platform's writing operations: each carries the worker
// capability, which is checked before anything else, and an
// idempotency key, and acts once for each key. Where a capability
// says a total is enforced, spend can never pass it.
import {
  MarketingAudienceSpec, MarketingCampaignSpec, MarketingPlatformCampaign,
  MarketingPlatformId, MarketingPositiveMoney, MarketingPost, Money,
  type MarketingOperation,
} from "@payroll/contract";
import { marketingLowerIdsOnly } from "@payroll/contract";
import {
  marketingFilsToMoney, marketingMoneyToFils,
} from "@payroll/engine/marketing";
import {
  marketingHolds, marketingIsKey, marketingIsPlainText, marketingOk,
  marketingParse, marketingRefuse,
  type MarketingConnector,
} from "../ports";
import {
  marketingOffered, marketingRunOp, marketingShape,
  type MarketingConnectorCtx,
} from "./connector-ctx";

type Writes = Pick<MarketingConnector, "publish" | "removePost"
  | "createCampaign" | "updateCampaign" | "raiseTotal" | "createAudience"
  | "activate" | "pause" | "setAccountLimit" | "boost" | "reply"
  | "moderate">;

/** The platforms whose posts each advertising platform may boost. */
const FAMILY: Record<string, string[]> = {
  "meta-ads": ["instagram", "facebook"], "tiktok-ads": ["tiktok"],
  "google-ads": ["youtube", "google-business-profile"],
  "linkedin-ads": ["linkedin"], "snapchat-ads": ["snapchat"],
  "x-ads": ["x"], "pinterest-ads": ["pinterest"],
};

const bad = (m: string) => marketingRefuse("invalid-input", m);
const other = () => marketingRefuse("client-mismatch", "another client's");
const missing = () => marketingRefuse("not-found", "no such thing here");
const KEYED = marketingIsKey;
const lowerId = (v: unknown) => typeof v !== "string"
  || marketingLowerIdsOnly(v);
const fils = (m: string) => marketingMoneyToFils(m) ?? 0;

async function now(ctx: MarketingConnectorCtx): Promise<string> {
  const t = await ctx.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** The writing operations of the demo platform. */
export function marketingWrites(ctx: MarketingConnectorCtx): Writes {
  const s = ctx.state;
  const run = (client: string, platform: unknown, op: MarketingOperation,
    cap: unknown, i: { idempotencyKey: string }, act: () => Promise<any>,
    more: { kind?: any; label?: string } = {}): Promise<any> => {
    const p = MarketingPlatformId.safeParse(platform);
    if (!p.success || !KEYED(i?.idempotencyKey)) {
      return Promise.resolve(bad("platform or idempotency key"));
    }
    return marketingRunOp(ctx, { client, platform: p.data, op, cap,
      key: i.idempotencyKey, shape: marketingShape(i), ...more }, act);
  };
  const campaign = (client: string, id: unknown) => {
    if (!lowerId(id)) return undefined;
    const c = typeof id === "string" ? s.campaigns.get(id) : undefined;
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
  const ops: Writes = {
    publish: async (cap, client, i) => {
      const p = marketingParse(MarketingPost, i?.post, "invalid-input");
      if (!p.ok) return p;
      if (p.value.client !== client) return other();
      if (p.value.words !== undefined && !marketingIsPlainText(p.value.words)) {
        return bad("words that could hold a card number");
      }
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
      }, { kind: p.value.kind });
    },
    removePost: async (cap, client, i) => {
      if (!lowerId(i?.platformPostId)) return bad("an id is lower case");
      const x = typeof i?.platformPostId === "string"
        ? s.posts.get(i.platformPostId) : undefined;
      if (!x) return missing();
      if (x.client !== client) return other();
      return run(client, x.post.platform, "removePost", cap, i, async () => {
        x.state = "removed";
        return marketingOk();
      });
    },
    ...campaigns(ctx, run, campaign),
    createAudience: async (cap, client, i) => {
      const p = marketingParse(MarketingAudienceSpec, i?.audience,
        "invalid-input");
      if (!p.ok) return p;
      if (p.value.client !== client) return other();
      if (!marketingIsPlainText(p.value.name)) return bad("name");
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
    boost: async (cap, client, i) => boost(ctx, run, cap, client, i),
    reply: async (cap, client, i) => talk(ctx, "reply", cap, client, i),
    moderate: async (cap, client, i) => talk(ctx, "moderate", cap, client,
      i),
  };
  return Object.fromEntries(Object.entries(ops).map(([name, f]) => [name,
    (cap: unknown, ...a: unknown[]) => marketingHolds(cap, "worker")
      ? (f as (...x: unknown[]) => unknown)(cap, ...a)
      : Promise.resolve(marketingRefuse("not-permitted",
        "the action worker alone writes"))])) as Writes;
}

type Run = (client: string, platform: unknown, op: MarketingOperation,
  cap: unknown, i: { idempotencyKey: string }, act: () => Promise<any>,
  more?: { kind?: any; label?: string }) => Promise<any>;

function campaigns(
  ctx: MarketingConnectorCtx, run: Run,
  campaign: (c: string, id: unknown) => any,
): Pick<Writes, "createCampaign" | "updateCampaign" | "raiseTotal"> {
  const s = ctx.state;
  return {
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
      if (fils(p.value.common.total) > fils(c.record.total)) {
        return bad("raising a total is its own operation");
      }
      return run(client, c.record.platform, "updateCampaign", cap, i,
        async () => {
          c.spec = p.value;
          c.record = { ...c.record, total: p.value.common.total };
          return marketingOk({ campaign: structuredClone(c.record) });
        });
    },
    raiseTotal: async (cap, client, i) => {
      const c = campaign(client, i?.campaignId);
      if (!MarketingPositiveMoney.safeParse(i?.total).success) {
        return bad("a total");
      }
      if (!c) return missing();
      if (fils(i.total) <= fils(c.record.total)) {
        return bad("a raised total is above the total now");
      }
      return run(client, c.record.platform, "updateCampaign", cap, i,
        async () => {
          const total = i.total;
          c.spec = { ...c.spec, common: { ...c.spec.common, total } };
          c.record = { ...c.record, total };
          return marketingOk({ campaign: structuredClone(c.record) });
        }, { label: "raiseTotal" });
    },
  };
}

async function boost(ctx: MarketingConnectorCtx, run: Run, cap: unknown,
  client: string, i: any): Promise<any> {
  if (!lowerId(i?.platformPostId)) return bad("an id is lower case");
  const x = typeof i?.platformPostId === "string"
    ? ctx.state.posts.get(i.platformPostId) : undefined;
  if (!MarketingPositiveMoney.safeParse(i?.amount).success
    || !MarketingPositiveMoney.safeParse(i?.total).success
    || fils(i.amount) > fils(i.total)) return bad("amount or total");
  if (!x) return missing();
  if (x.client !== client) return other();
  const family = Object.hasOwn(FAMILY, i.platform) ? FAMILY[i.platform]! : [];
  if (!family.includes(x.post.platform)
    || x.state !== "public") {
    return bad("that post cannot be boosted on this platform");
  }
  const tally = `${client}|${i.platform}|${i.platformPostId}`;
  return run(client, i.platform, "boost", cap, i, async () => {
    const enforced = (await marketingOffered(ctx, { client,
      platform: i.platform, op: "boost" }))?.totalEnforced === true;
    const t = ctx.state.boosts.get(tally)
      ?? { client, spent: 0, total: fils(i.total) };
    t.total = Math.min(t.total, fils(i.total));
    if (enforced && t.spent + fils(i.amount) > t.total) {
      return bad("the boost would pass the total");
    }
    t.spent += fils(i.amount);
    ctx.state.boosts.set(tally, t);
    return marketingOk({ spent: marketingFilsToMoney(t.spent)! });
  });
}

async function talk(ctx: MarketingConnectorCtx, op: "reply" | "moderate",
  cap: unknown, client: string, i: any): Promise<any> {
  const id = op === "reply" ? i?.conversationId : i?.commentId;
  if (!lowerId(id)) return bad("an id is lower case");
  const c = typeof id === "string" ? ctx.state.conversations.get(id)
    : undefined;
  if (!c) return missing();
  if (c.client !== client || c.platform !== i.platform) return other();
  if (op === "reply" && !(typeof i.words === "string"
    && i.words.trim().length > 0 && i.words.length <= 2000
    && marketingIsPlainText(i.words))) {
    return bad("words");
  }
  if (!KEYED(i.idempotencyKey)) return bad("idempotency key");
  return marketingRunOp(ctx, { client, platform: i.platform, op, cap,
    key: i.idempotencyKey, shape: marketingShape(i) },
  async () => marketingOk());
}
