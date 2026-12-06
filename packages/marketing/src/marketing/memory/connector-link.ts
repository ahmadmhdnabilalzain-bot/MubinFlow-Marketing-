// Linking a platform: the credential is sealed at once, and only its
// reference is kept in the connection record.
import {
  MarketingConnection, MarketingPlatformId, MarketingWayIn, marketingData,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "../ports";
import type { MarketingConnectorCtx } from "./connector-ctx";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink"
  | "accountState">;

const bad = (m: string) => marketingRefuse("invalid-input", m);
const DAY_MS = 86_400_000;

async function now(ctx: MarketingConnectorCtx): Promise<string> {
  const t = await ctx.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** The linking operations of the demo platform. */
export function marketingLinks(ctx: MarketingConnectorCtx): Links {
  const current = async (client: string, platform: string) => {
    const p = MarketingPlatformId.safeParse(platform);
    if (!p.success) return bad("platform");
    const c = await ctx.store.get(client, "connection", p.data);
    return c.ok ? c : marketingRefuse("not-linked", "no connection");
  };
  const keep = async (client: string, rec: unknown, version?: number) => {
    const w = version === undefined
      ? await ctx.store.create(client, "connection", rec)
      : await ctx.store.replace(client, "connection", rec, version);
    return w.ok ? marketingOk({ connection: rec as MarketingConnection })
      : bad(w.message);
  };
  const ops: Links = {
    link: async (_cap, client, i) => {
      const label = marketingData(200).refine(marketingIsPlainText)
        .safeParse(i?.accountLabelData);
      const four = String(i?.credential).replace(/[^A-Za-z0-9]/g, "").slice(-4);
      if (!MarketingPlatformId.safeParse(i?.platform).success
        || !MarketingWayIn.safeParse(i?.wayIn).success || !label.success
        || typeof i.credential !== "string" || four.length < 4) {
        return bad("platform, way in, label or credential");
      }
      const old = await ctx.store.get(client, "connection", i.platform);
      const sealed = await ctx.secrets.seal(client,
        { purpose: "platform-token", value: i.credential });
      if (!sealed.ok) return bad("credential");
      const at = await now(ctx);
      const rec = MarketingConnection.safeParse({
        client, platform: i.platform, wayIn: i.wayIn, state: "linked",
        accountLabelData: label.data, secretRef: sealed.ref,
        consents: i.consents, updatedAt: at,
        ...(i.wayIn === "client-key" ? { ownKey: { lastFour: four,
          savedAt: at, lastTest: "not-run" } } : {}) });
      if (!rec.success) {
        await ctx.secrets.forget(client, sealed.ref, ctx.adapter);
        return bad("the connection fails its schema");
      }
      const version = old.ok ? old.version : undefined;
      const out = await keep(client, rec.data, version);
      if (old.ok && out.ok && old.record.secretRef) {
        await ctx.secrets.forget(client, old.record.secretRef, ctx.adapter);
      }
      if (!out.ok) await ctx.secrets.forget(client, sealed.ref, ctx.adapter);
      return out;
    },
    refresh: async (_cap, client, platform) => {
      const c = await current(client, platform);
      if (!c.ok) return c;
      const ref = c.record.secretRef;
      if (c.record.state !== "linked" || !ref) return bad("not linked");
      const o = await ctx.secrets.open(client, ref, ctx.adapter);
      if (!o.ok) return bad("no token");
      const fresh = await ctx.secrets.seal(client,
        { purpose: "platform-token", value: `${o.value}.r` });
      if (!fresh.ok) return bad("credential");
      const at = await now(ctx);
      const lapsesOn = new Date(Date.parse(at) + 90 * DAY_MS)
        .toISOString().slice(0, 10);
      const rec = { ...c.record, secretRef: fresh.ref, lapsesOn,
        updatedAt: at };
      const out = await keep(client, rec, c.version);
      if (out.ok) await ctx.secrets.forget(client, ref, ctx.adapter);
      return out;
    },
    unlink: async (_cap, client, platform) => {
      const c = await current(client, platform);
      if (!c.ok) return c;
      const { secretRef, lapsesOn: _l, ...rest } = c.record;
      const rec = { ...rest, state: "revoked" as const,
        updatedAt: await now(ctx) };
      const out = await keep(client, rec, c.version);
      if (out.ok && secretRef) {
        await ctx.secrets.forget(client, secretRef, ctx.adapter);
      }
      return out;
    },
    accountState: async (client, platform) => {
      const c = await current(client, platform);
      if (!c.ok) return c;
      if (c.record.state !== "linked") {
        return marketingRefuse("not-linked", "the platform is not linked");
      }
      const a = ctx.state.accounts.get(`${client}|${platform}`)
        ?? { paymentMethodPresent: true, restricted: false };
      return marketingOk({ state: { client, platform: c.record.platform,
        ...a, checkedAt: await now(ctx) } });
    },
  };
  const gated = (name: "link" | "refresh" | "unlink") =>
    (cap: unknown, ...a: unknown[]) => marketingHolds(cap, "link")
      ? (ops[name] as (...x: unknown[]) => unknown)(cap, ...a)
      : Promise.resolve(marketingRefuse("not-permitted",
        "the linking service alone links"));
  return { ...ops, link: gated("link"), refresh: gated("refresh"),
    unlink: gated("unlink") } as Links;
}
