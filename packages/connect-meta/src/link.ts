// Linking: the client's token is checked with the platform, the Page
// and Instagram account behind it are found, the permissions it holds
// are compared with what reading needs, and the connection is kept
// with what is missing named. The token is sealed at once.
import {
  MarketingConnection, MarketingPlatformId, marketingData,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import {
  choosePage, granted, missingFor, pagesOf, sessionOf,
} from "./discover";
import type { Ans } from "./graph";
import { metaRest } from "./link-rest";
import { openSession, sealSession } from "./session";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink"
  | "accountState" | "capabilities">;
type P = "instagram" | "facebook";
const bad = (m: string) => marketingRefuse("invalid-input", m);
const mine = (p: unknown): p is P => p === "instagram" || p === "facebook";

async function now(ctx: MetaCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** The label a link keeps: the client's words, the account, and what
 * is missing. At most 200 characters. */
function label(given: string, s: { pageName?: string; igName?: string },
  missing: string[]): string {
  const who = [s.pageName, s.igName ? `@${s.igName}` : ""]
    .filter(Boolean).join(" ");
  const gap = missing.length ? ` | missing: ${missing.join(", ")}` : "";
  const head = [given, who].filter(Boolean).join(" - ");
  return head.slice(0, Math.max(0, 200 - gap.length)) + gap;
}

type Found = { s: ReturnType<typeof sessionOf>; missing: string[] };
async function inspect(ctx: MetaCtx, client: string, platform: P,
  token: string, pageId?: string): Ans<Found> {
  const g = await granted(ctx, client, platform, token);
  if (!g.ok) return g;
  const pg = await pagesOf(ctx, client, platform, token);
  if (!pg.ok) return pg;
  const pick = choosePage(platform, pg.pages, pageId);
  if (!pick.ok) return pick;
  return marketingOk({ s: sessionOf(token, pick.page),
    missing: missingFor(platform, g.granted) });
}

/** The linking operations of the Meta connector. */
export function metaLinks(ctx: MetaCtx): Links {
  const keep = async (client: string, rec: unknown, version?: number) => {
    const w = version === undefined
      ? await ctx.o.store.create(client, "connection", rec)
      : await ctx.o.store.replace(client, "connection", rec, version);
    return w.ok ? marketingOk({ connection: rec as MarketingConnection })
      : bad(w.message);
  };
  const link: Links["link"] = async (_cap, client, i) => {
    const given = marketingData(200).refine(marketingIsPlainText)
      .safeParse(i?.accountLabelData);
    if (!mine(i?.platform) || !given.success
      || typeof i.credential !== "string" || i.credential.length < 8
      || !MarketingPlatformId.safeParse(i.platform).success) {
      return bad("platform, label or credential");
    }
    const f = await inspect(ctx, client, i.platform, i.credential,
      (i as { pageId?: string }).pageId);
    if (!f.ok) return f;
    const sealed = await sealSession(ctx, client, f.s);
    if (!sealed.ok) return sealed;
    const old = await ctx.o.store.get(client, "connection", i.platform);
    const rec = MarketingConnection.safeParse({ client,
      platform: i.platform, wayIn: i.wayIn, state: "linked",
      accountLabelData: label(given.data, f.s, f.missing),
      secretRef: sealed.ref, consents: i.consents,
      updatedAt: await now(ctx),
      ...(i.wayIn === "client-key" ? { ownKey: { savedAt: await now(ctx),
        lastFour: i.credential.replace(/[^A-Za-z0-9]/g, "").slice(-4),
        lastTest: "passed" } } : {}) });
    if (!rec.success) return bad("the connection fails its schema");
    const out = await keep(client, rec.data, old.ok ? old.version
      : undefined);
    const spare = out.ok ? (old.ok ? old.record.secretRef : undefined)
      : sealed.ref;
    if (spare) await ctx.o.secrets.forget(client, spare, ctx.o.adapter);
    return out.ok ? { ...out, missing: f.missing } : out;
  };
  const refresh: Links["refresh"] = async (_cap, client, platform) => {
    const o = await openSession(ctx, client, platform);
    if (!o.ok) return o;
    const c = await ctx.o.store.get(client, "connection", platform);
    if (!c.ok || !mine(platform)) return bad("platform");
    const f = await inspect(ctx, client, platform, o.session.user,
      o.session.page);
    if (!f.ok) return markLapsed(ctx, client, c, f);
    const sealed = await sealSession(ctx, client, f.s);
    if (!sealed.ok) return sealed;
    const rec = { ...c.record, secretRef: sealed.ref,
      accountLabelData: label("", f.s, f.missing),
      updatedAt: await now(ctx) };
    const out = await keep(client, rec, c.version);
    const spare = out.ok ? c.record.secretRef : sealed.ref;
    if (spare) await ctx.o.secrets.forget(client, spare, ctx.o.adapter);
    return out.ok ? { ...out, missing: f.missing } : out;
  };
  const rest = metaRest(ctx, keep);
  const ops = { link, refresh, unlink: rest.unlink } as Record<string,
    (...x: unknown[]) => unknown>;
  const gated = (name: string) => (cap: unknown, ...a: unknown[]) =>
    marketingHolds(cap, "link") ? ops[name]!(cap, ...a)
      : Promise.resolve(marketingRefuse("not-permitted",
        "the linking service alone links"));
  return { ...rest, link: gated("link") as Links["link"],
    refresh: gated("refresh") as Links["refresh"],
    unlink: gated("unlink") as Links["unlink"] };
}

async function markLapsed(ctx: MetaCtx, client: string,
  c: { record: MarketingConnection; version: number },
  why: { ok: false; code: string; message: string }) {
  if (why.code === "token-lapsed") {
    await ctx.o.store.replace(client, "connection",
      { ...c.record, state: "lapsed", updatedAt: await now(ctx) },
      c.version);
  }
  return why as never;
}
