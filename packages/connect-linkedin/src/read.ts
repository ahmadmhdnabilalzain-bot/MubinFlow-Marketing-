// The reading side: `readResults` and `read` (questions `results`,
// `audiences`). The answer is LinkedIn's data, passed on as data,
// with what could not be read named, never made 0.
import { MarketingPlatformReadInput } from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
  type MarketingReadAnswer,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { LiCtx } from "./ctx";
import { dayBefore, daysBetween, isDay, minusDays } from "./days";
import { PAGE, READ_ON } from "./pages";
import { openSession } from "./session";
import {
  audience, followerDays, pageDays, postFigures, shareDays, type NotRead,
} from "./stats";

type Reads = Pick<MarketingConnector, "read" | "readResults">;
type Span = { client: string; from: string; to: string; max: number;
  parts: ("days" | "audience" | "posts")[] };
const MAX_SPAN = 90;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const NEVER: NotRead[] = [{ what: "video watch time and views",
  why: "not read in this unit: the video analytics page was not read" },
{ what: "reactions by type", why: "not read in this unit: only the "
  + "share statistics page's counts were read" }];

async function readAt(ctx: LiCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** A secondary call that failed for a reason of its own (a scope or
 * a role) becomes a named gap; throttling and a lapsed token stop. */
const soft = (r: { ok: boolean; code?: string; message?: string },
  what: string, notRead: NotRead[]): boolean => {
  if (r.ok) return false;
  if (r.code === "rate-limited" || r.code === "token-lapsed") return true;
  notRead.push({ what, why: r.message ?? "refused" });
  return false;
};

async function results(ctx: LiCtx, s: Span):
  Ans<{ answer: MarketingReadAnswer }> {
  const o = await openSession(ctx, s.client);
  if (!o.ok) return o;
  const x = o.session, c = s.client;
  const data: Record<string, unknown> = { platform: "linkedin",
    readAt: await readAt(ctx), span: { from: s.from, to: s.to },
    source: { page: PAGE.shareStats, readOn: READ_ON },
    account: { id: x.org, name: x.orgName } };
  const notRead: NotRead[] = [...NEVER];
  if (s.parts.includes("days")) {
    const days = new Map<string, Record<string, unknown>>();
    const a = await shareDays(ctx, c, x, s.from, s.to, days, notRead);
    if (!a.ok) return a;
    const f = await followerDays(ctx, c, x, s.from, s.to, days, notRead);
    if (soft(f, "follower gains", notRead)) return f as never;
    const p = await pageDays(ctx, c, x, s.from, s.to, days, notRead);
    if (soft(p, "page views", notRead)) return p as never;
    data.days = daysBetween(s.from, s.to).filter((d) => days.has(d))
      .map((d) => ({ day: d, ...days.get(d) }));
  }
  if (s.parts.includes("audience")) {
    const a = await audience(ctx, c, x);
    if (soft(a, "audience", notRead)) return a as never;
    if (a.ok) { data.audience = a.audience; notRead.push(...a.notRead); }
  }
  if (s.parts.includes("posts")) {
    const p = await postFigures(ctx, c, x, s.max);
    if (soft(p, "post figures", notRead)) return p as never;
    if (p.ok) { data.posts = p.posts; notRead.push(...p.notRead); }
  }
  return marketingOk({ answer: { asData: true, platform: "linkedin",
    data: { ...data, notRead } } });
}

async function lastWeeks(ctx: LiCtx) {
  const to = dayBefore(await readAt(ctx));
  return { from: minusDays(to, 27), to };
}

/** The share statistics page gives a rolling 12 months. */
async function spanOk(ctx: LiCtx, from: unknown, to: unknown):
  Promise<string | undefined> {
  if (!isDay(from) || !isDay(to) || from > to) return "platform or days";
  if (daysBetween(from, to).length > MAX_SPAN) return `at most ${
    MAX_SPAN} days at a time`;
  const today = (await readAt(ctx)).slice(0, 10);
  return from < minusDays(today, 365) ? "the share statistics page "
    + "gives only a rolling 12 months" : undefined;
}

/** The reading operations. */
export function liReads(ctx: LiCtx): Reads {
  return {
    readResults: async (client, i) => {
      const e = await spanOk(ctx, i?.from, i?.to);
      if (e || i?.platform !== "linkedin") return bad(e ?? "platform");
      return results(ctx, { client, from: i.from, to: i.to, max: 25,
        parts: ["days", "audience", "posts"] });
    },
    read: async (client, input) => {
      const p = marketingParse(MarketingPlatformReadInput, input,
        "invalid-input");
      if (!p.ok) return bad("a read-only question");
      const v = p.value;
      if (v.platform !== "linkedin") return bad("platform");
      if (v.question !== "results" && v.question !== "audiences") {
        return marketingRefuse("operation-not-offered", `the question `
          + `"${v.question}" is not one this connector answers`);
      }
      if (v.metrics?.length) return bad("LinkedIn's statistics are read "
        + "whole: no metric list is taken");
      const span = v.from && v.to ? { from: v.from, to: v.to }
        : await lastWeeks(ctx);
      const e = await spanOk(ctx, span.from, span.to);
      if (e) return bad(e);
      return results(ctx, { client, ...span, max: Math.min(50,
        Number(v.params?.maxPosts) || 25), parts: v.question
        === "audiences" ? ["audience"] : ["days", "audience", "posts"] });
    },
  };
}
