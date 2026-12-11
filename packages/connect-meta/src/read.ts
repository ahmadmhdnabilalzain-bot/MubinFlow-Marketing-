// The reading side: `readResults` and `read` (question `results`,
// `audiences`, `account-state`). The answer is the platform's data,
// passed on as data, with current names, old names beside them, and
// what could not be read.
import {
  MarketingPlatformReadInput,
} from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
  type MarketingReadAnswer,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { dayBefore, daysBetween, isDay, minusDays } from "./days";
import { FB_RENAMED, pageDays } from "./fb-page";
import type { Ans } from "./graph";
import { rivalAds } from "./ad-library";
import { audience } from "./ig-audience";
import {
  accountDays, DAY_METRICS, IG_GONE, IG_RENAMED, type NotRead,
} from "./ig-account";
import { posts } from "./ig-posts";
import { PAGE, READ_ON } from "./pages";
import { openSession } from "./session";

type Reads = Pick<MarketingConnector, "read" | "readResults">;
type Span = { client: string; platform: "instagram" | "facebook";
  from: string; to: string; max: number; only?: readonly string[];
  parts: ("days" | "audience" | "posts")[] };
const MAX_SPAN = 90;
const bad = (m: string) => marketingRefuse("invalid-input", m);

async function readAt(ctx: MetaCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

async function results(ctx: MetaCtx, s: Span):
Ans<{ answer: MarketingReadAnswer }> {
  const o = await openSession(ctx, s.client, s.platform);
  if (!o.ok) return o;
  const w = { client: s.client, platform: s.platform };
  const { session: x } = o;
  const data: Record<string, unknown> = { platform: s.platform,
    readAt: await readAt(ctx), span: { from: s.from, to: s.to },
    source: { page: s.platform === "instagram" ? PAGE.account
      : PAGE.pageInsights, readOn: READ_ON } };
  const notRead: NotRead[] = [];
  if (s.platform === "facebook") {
    const d = await pageDays(ctx, w, x.pageToken, x.page, s.from, s.to);
    if (!d.ok) return d;
    Object.assign(data, { days: d.days, names: FB_RENAMED,
      account: { id: x.page, name: x.pageName } });
    notRead.push(...d.notRead, ...FB_NEVER);
  } else {
    const part = await igParts(ctx, w, x.user, x.ig!, s);
    if (!part.ok) return part;
    Object.assign(data, part.data, { names: IG_RENAMED,
      account: { id: x.ig, username: x.igName } });
    notRead.push(...part.notRead, ...IG_GONE);
  }
  return marketingOk({ answer: { asData: true, platform: s.platform,
    data: { ...data, notRead } } });
}

const FB_NEVER: NotRead[] = [{ what: "post figures and audience ages "
  + "of a Page", why: "not read in this unit: no page for them was read" }];

async function igParts(ctx: MetaCtx, w: { client: string; platform: string },
  token: string, ig: string, s: Span):
  Ans<{ data: Record<string, unknown>; notRead: NotRead[] }> {
  const data: Record<string, unknown> = {};
  const notRead: NotRead[] = [];
  if (s.parts.includes("days")) {
    const d = await accountDays(ctx, w, token, ig, s.from, s.to, s.only);
    if (!d.ok) return d;
    data.days = d.days; notRead.push(...d.notRead);
  }
  if (s.parts.includes("audience")) {
    const a = await audience(ctx, w, token, ig);
    if (!a.ok) return a;
    data.audience = a.audience; notRead.push(...a.notRead);
  }
  if (s.parts.includes("posts")) {
    const p = await posts(ctx, w, token, ig, s.from, s.to, s.max);
    if (!p.ok) return p;
    data.posts = p.posts; notRead.push(...p.notRead);
  }
  return marketingOk({ data, notRead });
}

/** The default span: the 28 days before today (UTC). */
async function lastWeeks(ctx: MetaCtx) {
  const to = dayBefore(await readAt(ctx));
  return { from: minusDays(to, 27), to };
}

function spanOk(from: unknown, to: unknown): string | undefined {
  if (!isDay(from) || !isDay(to) || from > to) return "platform or days";
  return daysBetween(from, to).length > MAX_SPAN
    ? `at most ${MAX_SPAN} days: Meta keeps account figures for 90 days`
    : undefined;
}

/** The reading operations. */
export function metaReads(ctx: MetaCtx): Reads {
  return {
    readResults: async (client, i) => {
      const e = spanOk(i?.from, i?.to);
      if (e || !isPlatform(i?.platform)) return bad(e ?? "platform");
      return results(ctx, { client, platform: i.platform, from: i.from,
        to: i.to, max: 25, parts: ["days", "audience", "posts"] });
    },
    read: async (client, input) => {
      const p = marketingParse(MarketingPlatformReadInput, input,
        "invalid-input");
      if (!p.ok) return bad("a read-only question");
      const v = p.value;
      if (!isPlatform(v.platform)) return bad("platform");
      const q = v.question;
      if (q === "rival-ads") {
        return rivalAds(ctx, client, v.platform, v.params);
      }
      if (q !== "results" && q !== "audiences") {
        return marketingRefuse("operation-not-offered",
          `the question "${q}" is not one this connector answers`);
      }
      const span = v.from && v.to ? { from: v.from, to: v.to }
        : await lastWeeks(ctx);
      const e = spanOk(span.from, span.to);
      const max = Math.min(50, Number(v.params?.maxPosts) || 25);
      const bad_ = (v.metrics ?? []).filter((m) =>
        !(DAY_METRICS as readonly string[]).includes(m));
      if (e || bad_.length) return bad(e ?? `unknown metrics: ${bad_}`);
      return results(ctx, { client, platform: v.platform, ...span, max,
        ...(v.metrics?.length ? { only: v.metrics } : {}),
        parts: q === "audiences" ? ["audience"]
          : ["days", "audience", "posts"] });
    },
  };
}

const isPlatform = (p: unknown): p is "instagram" | "facebook" =>
  p === "instagram" || p === "facebook";
