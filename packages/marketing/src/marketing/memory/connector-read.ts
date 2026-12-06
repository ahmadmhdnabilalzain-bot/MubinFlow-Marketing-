// The demo platform's reads, linking and call-backs. A read returns
// its answer as data; a call-back with a bad signature is refused.
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  MarketingCallbackEvent, MarketingPlatformId, MarketingPlatformReadInput,
  type MarketingOperation,
} from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
  type MarketingReadAnswer,
} from "../ports";
import {
  marketingRunOp, type MarketingConnectorCtx,
} from "./connector-ctx";

type Reads = Pick<MarketingConnector, "read" | "readResults" | "readSpend"
  | "readInvoices" | "listConversations" | "handleCallback"
  | "capabilities">;

const bad = (m: string) => marketingRefuse("invalid-input", m);
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A signature the demo platform would put on a call-back: it covers
 * the platform, the timestamp and the body. */
export function marketingSignCallback(
  ctx: MarketingConnectorCtx, platform: string, timestamp: string,
  body: string,
) {
  return createHmac("sha256", ctx.callbackSecret)
    .update(`${platform}.${timestamp}.${body}`).digest("hex");
}

/** The reading operations of the demo platform. */
export function marketingReads(ctx: MarketingConnectorCtx): Reads {
  const s = ctx.state;
  const answer = (platform: MarketingPlatformId, key: string,
    fallback: unknown): MarketingReadAnswer => ({
    asData: true, platform, data: s.readData.get(`${platform}|${key}`)
      ?? fallback });
  const span = (client: string, i: any, op: MarketingOperation,
    act: () => Promise<any>) => {
    const p = MarketingPlatformId.safeParse(i?.platform);
    if (!p.success || !DAY.test(String(i.from)) || !DAY.test(String(i.to))
      || i.from > i.to) return Promise.resolve(bad("platform or days"));
    return marketingRunOp(ctx, { client, platform: p.data, op }, act);
  };
  return {
    capabilities: async (client, platform) => {
      const all = await ctx.store.list(client, "capability",
        (c) => c.platform === platform);
      return all.ok ? marketingOk({
        capabilities: all.records.map((r) => r.record) }) : bad("store");
    },
    read: async (client, input) => {
      const p = marketingParse(MarketingPlatformReadInput, input,
        "invalid-input");
      const id = MarketingPlatformId.safeParse(
        (input as { platform?: unknown })?.platform);
      if (!p.ok || !id.success) return bad("a read-only question");
      return marketingRunOp(ctx, { client, platform: id.data, op: "read" },
        async () => marketingOk({ answer: answer(id.data,
          p.value.question, { question: p.value.question, items: [] }) }));
    },
    readResults: async (client, i) => span(client, i, "readResults",
      async () => marketingOk({ answer: answer(i.platform, "results",
        { rows: [] }) })),
    readInvoices: async (client, i) => span(client, i, "readInvoices",
      async () => marketingOk({ answer: answer(i.platform, "invoices",
        { invoices: [] }) })),
    readSpend: async (client, i) => span(client, i, "readSpend", async () => {
      const spend = [...s.campaigns.values()].filter((c) =>
        c.client === client && c.record.platform === i.platform
        && c.spent > 0).map((c) => ({ platform: c.record.platform,
        campaign: c.record.id, day: i.to,
        reported: { value: c.spent.toFixed(2), currency: "AED" } }));
      return marketingOk({ spend });
    }),
    listConversations: async (client, platform) => {
      const p = MarketingPlatformId.safeParse(platform);
      if (!p.success) return bad("platform");
      return marketingRunOp(ctx, { client, platform: p.data,
        op: "listConversations" }, async () => marketingOk({
        conversations: [...s.conversations].filter(([, c]) =>
          c.client === client && c.platform === platform)
          .map(([id, c]) => ({ id, platform: p.data,
            textData: c.textData })) }));
    },
    handleCallback: async (platform, input) => {
      const p = MarketingPlatformId.safeParse(platform);
      const { body, signature, timestamp } = input ?? {};
      if (!p.success || [body, signature, timestamp]
        .some((v) => typeof v !== "string")) return bad("a call-back");
      const want = Buffer.from(
        marketingSignCallback(ctx, p.data, timestamp, body));
      const got = Buffer.from(signature);
      if (want.length !== got.length || !timingSafeEqual(want, got)) {
        return marketingRefuse("bad-signature", "not signed by the platform");
      }
      const t = await ctx.clock.now();
      const age = t.ok ? Date.parse(t.instant) - Date.parse(timestamp) : 0;
      if (!(Math.abs(age) <= ctx.maxAgeMs && age > -60_000)) {
        return marketingRefuse("stale-callback",
          "the call-back is too old, or from the future");
      }
      return callback(ctx, p.data, body, t.ok ? t.instant : timestamp);
    },
  };
}

function callback(ctx: MarketingConnectorCtx, platform: MarketingPlatformId,
  body: string, receivedAt: string) {
  try {
    const e = JSON.parse(body) as Record<string, unknown>;
    const event = MarketingCallbackEvent.safeParse({ id: e.id,
      client: e.client, platform, kind: e.kind, accountData: e.account,
      textData: e.text, receivedAt, signatureVerified: true });
    if (!event.success) return bad("not a call-back");
    const key = `${platform}|${event.data.id}`;
    const duplicate = ctx.state.seenEvents.has(key);
    ctx.state.seenEvents.add(key);
    return marketingOk({ callback: event.data, duplicate });
  } catch {
    return bad("not a call-back");
  }
}
