// The reading side: `readResults` and `read` (question `results`). The
// answer is the platform's data, passed on as data, with what could not
// be read named and never shown as 0.
import { MarketingPlatformReadInput } from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
  type MarketingReadAnswer,
} from "@payroll/marketing/marketing";
import type { Ans } from "./call";
import { PLATFORM, type YtCtx } from "./ctx";
import { dayBefore, daysBetween, isDay, minusDays } from "./days";
import {
  accountDays, DAY_METRICS, totals, videoFigures, type NotRead,
} from "./figures";
import { PAGE, READ_ON } from "./pages";
import { authed, nowIso } from "./session";

type Reads = Pick<MarketingConnector, "read" | "readResults">;
/** A bound on the answer; the pages give none for a report. */
const MAX_SPAN = 90;
const bad = (m: string) => marketingRefuse("invalid-input", m);

async function results(ctx: YtCtx, client: string, from: string,
  to: string, max: number, only?: readonly string[]):
  Ans<{ answer: MarketingReadAnswer }> {
  return authed(ctx, client, async (token, s) => {
    const d = await accountDays(ctx, client, token, from, to, only);
    if (!d.ok) return d;
    const t = await totals(ctx, client, token, s);
    if (!t.ok) return t;
    const p = await videoFigures(ctx, client, token, s, from, to, max);
    if (!p.ok) return p;
    const notRead: NotRead[] = [...d.notRead, ...t.notRead, ...p.notRead,
      { what: "audience (age, gender, country) and impressions",
        why: "not built in this release" }];
    if (!p.complete) notRead.push({ what: "older uploads",
      why: `only the latest ${max} uploads were looked at` });
    return marketingOk({ answer: { asData: true, platform: PLATFORM,
      data: { platform: PLATFORM, readAt: await nowIso(ctx),
        span: { from, to }, source: { page: PAGE.channelReports,
          readOn: READ_ON }, account: { id: s.channel, title: s.title },
        days: d.days, totals: t.totals, posts: p.posts,
        postsComplete: p.complete, notRead } } });
  });
}

function spanOk(from: unknown, to: unknown): string | undefined {
  if (!isDay(from) || !isDay(to) || from > to) return "platform or days";
  return daysBetween(from, to).length > MAX_SPAN
    ? `at most ${MAX_SPAN} days in one read` : undefined;
}

/** The reading operations. */
export function youtubeReads(ctx: YtCtx): Reads {
  return {
    readResults: async (client, i) => {
      const e = spanOk(i?.from, i?.to);
      if (e || i?.platform !== PLATFORM) return bad(e ?? "platform");
      return results(ctx, client, i.from, i.to, 25);
    },
    read: async (client, input) => {
      const p = marketingParse(MarketingPlatformReadInput, input,
        "invalid-input");
      if (!p.ok) return bad("a read-only question");
      const v = p.value;
      if (v.platform !== PLATFORM) return bad("platform");
      if (v.question !== "results") return marketingRefuse(
        "operation-not-offered", `the question "${v.question}" is not `
        + "one this connector answers in this release");
      const to = v.to ?? dayBefore(await nowIso(ctx));
      const from = v.from ?? minusDays(to, 27);
      const e = spanOk(from, to);
      const bad_ = (v.metrics ?? []).filter((m) =>
        !(DAY_METRICS as readonly string[]).includes(m));
      if (e || bad_.length) return bad(e ?? `unknown metrics: ${bad_}`);
      const max = Math.min(50, Number(v.params?.maxPosts) || 25);
      return results(ctx, client, from, to, max, v.metrics?.length
        ? v.metrics : undefined);
    },
  };
}
