// The demo platform's reads, linking and call-backs. A read returns
// its answer as data; a call-back with a bad signature is refused.
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  MarketingPlatformId, MarketingPlatformReadInput, type MarketingOperation,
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

/** A signature the demo platform would put on a call-back body. */
export function marketingSignCallback(
  ctx: MarketingConnectorCtx, body: string,
) {
  return createHmac("sha256", ctx.callbackSecret).update(body).digest("hex");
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
    handleCallback: async (platform, { body, signature }) => {
      const p = MarketingPlatformId.safeParse(platform);
      const want = Buffer.from(marketingSignCallback(ctx, String(body)));
      const got = Buffer.from(String(signature));
      if (!p.success) return bad("platform");
      if (want.length !== got.length || !timingSafeEqual(want, got)) {
        return marketingRefuse("bad-signature", "not signed by the platform");
      }
      return callback(p.data, body);
    },
  };
}

function callback(platform: MarketingPlatformId, body: string) {
  try {
    const e = JSON.parse(body) as Record<string, string>;
    const client = String(e.client);
    if (e.kind === "comment") {
      return marketingOk({ callback: { kind: "comment" as const, client,
        platform, commentId: String(e.commentId),
        textData: String(e.textData) } });
    }
    if (e.kind === "deauthorisation") {
      return marketingOk({ callback: { kind: "deauthorisation" as const,
        client, platform } });
    }
    if (e.kind === "deletion") {
      return marketingOk({ callback: { kind: "deletion" as const, client,
        platform, ref: String(e.ref) } });
    }
  } catch { /* falls through to the refusal */ }
  return bad("not a call-back");
}
