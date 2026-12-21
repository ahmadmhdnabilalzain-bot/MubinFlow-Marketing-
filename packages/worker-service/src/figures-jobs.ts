// The readers of figures, joined: each linked platform's day, and each
// public post at 1, 24 and 72 hours and 7 days. A failed read is kept as
// a failed reading with its reason (the service tries it again on its
// own back-off); a day or mark that was read is not read again.
import {
  MARKETING_DAY_FIGURES, MARKETING_MARK_HOURS, MARKETING_POST_FIGURES,
  type MarketingDayFigure, type MarketingDerived,
  type MarketingFigureValue, type MarketingPlatformId,
  type MarketingReadMark, type MarketingReadTotals,
} from "@payroll/contract";
import {
  marketingDifference, marketingFullDay, marketingFullPost,
  marketingIsTotalsOnly, marketingShapeOf, marketingTotalsOf,
} from "@payroll/engine/marketing";
import { afterDay, afterPost72 } from "./figures-after";
import type { FigureDeps } from "./figures-deps";
import { pacingFor } from "./figures-pacing";
import { upsert } from "./figures-store";
import { dayPlus, gulfDay } from "./figures-time";
import type { JobPorts, JobResult } from "./types";

const fail = (code: "not-connected" | "failed", message: string):
JobResult => ({ ok: false, code, message: message.slice(0, 280) });

/** Codes a retry cannot mend today: the platform cannot be read at all.
 * Kept as a day not read with its reason, once, and not tried again
 * until the next day. */
const CANNOT = ["operation-not-offered", "not-linked", "invalid-input",
  "not-permitted", "token-lapsed", "client-mismatch"];

type Why = { code: string; reason: string };
type Figs = Record<MarketingDayFigure, MarketingFigureValue>;

async function ask(d: FigureDeps, client: string, platform: string,
  from: string, to: string) {
  return d.read(client, { client, platform, question: "results", from, to,
    params: { maxPosts: "50" } });
}

const via = (platform: MarketingPlatformId, more = "results read") =>
  ({ platform, via: `${platform} ${more}` });

const said = (data: unknown) => (data as { notRead?: { what: string;
  why: string }[] } | null)?.notRead;

type Ok = { figures: Figs; derived?: MarketingDerived;
  totals?: MarketingReadTotals };

/** The day's figures of a platform that gives only totals: its
 * followers as of the reading, and the differences from the reading
 * the day before. */
async function fromTotals(d: FigureDeps, client: string, platform: string,
  day: string, data: unknown, key: string):
  Promise<Ok | Why> {
  const totals = marketingTotalsOf(platform, data);
  if (!totals) return { code: "no-totals", reason: `${platform} gave no `
    + "totals in its answer" };
  const prevKey = `${platform}/${dayPlus(day, -1)}`;
  const prev = await d.store.get(client, "daily-reading", prevKey);
  const earlier = prev.ok && prev.record.state === "read"
    ? prev.record.totals : undefined;
  const diff = earlier ? marketingDifference(earlier, totals) : undefined;
  const given: Partial<Record<MarketingDayFigure, number>> = {
    ...(totals.followers === undefined ? {}
      : { followers: totals.followers }), ...(diff?.given ?? {}) };
  const g = diff?.given;
  if (g && g.likes !== undefined && g.comments !== undefined
    && g.shares !== undefined) {
    given.interactions = g.likes + g.comments + g.shares;
  }
  const none = earlier ? "" : `no earlier reading (${prevKey}) to `
    + "difference against";
  const names = MARKETING_DAY_FIGURES;
  const figures = {} as Figs;
  for (const n of names) {
    const v = given[n];
    figures[n] = v !== undefined ? v : { notGiven: (diff?.why as
      Record<string, string> | undefined)?.[n] ?? (none || `${platform} `
      + `gives no ${n} figure: only totals as of now`) };
  }
  const derivedNames = names.filter((n) => n !== "followers"
    && given[n] !== undefined);
  return { figures, totals, ...(derivedNames.length === 0 ? {}
    : { derived: { figures: [...derivedNames], between: [prevKey, key] as
      [string, string], how: "the gain of each listed video between the "
      + "two readings, summed; a video new since the earlier reading "
      + "counts all of its figure" } }) };
}

/** Reads and keeps one platform's figures for one Gulf day. */
async function readDay(d: FigureDeps, client: string, platform: string,
  day: string): Promise<JobResult> {
  const key = `${platform}/${day}`;
  const had = await d.store.get(client, "daily-reading", key);
  if (had.ok && had.record.state === "read") return { ok: true,
    note: `day ${day} was read` };
  const p = platform as MarketingPlatformId;
  const attempts = (had.ok && had.record.failure
    ? had.record.failure.attempts : 0) + 1;
  const totalsOnly = marketingIsTotalsOnly(platform);
  const a = await ask(d, client, platform,
    totalsOnly ? dayPlus(day, -27) : day, day);
  const readAt = await d.now();
  let why: Why | undefined, got: Ok | undefined;
  if (!a.ok) why = { code: a.code, reason: a.message };
  else if (totalsOnly) {
    const t = await fromTotals(d, client, platform, day, a.answer.data, key);
    if ("code" in t) why = t; else got = t;
  } else {
    const row = marketingShapeOf(platform, a.answer.data).days
      .find((x) => x.day === day);
    if (!row) why = { code: "no-row", reason:
      `${platform} gave no figures for ${day}` };
    else got = { figures: marketingFullDay(platform, row.figures,
      MARKETING_DAY_FIGURES, said(a.answer.data)) };
  }
  const record = why || got === undefined
    ? { client, platform: p, day, state: "failed" as const, failure: {
      code: (why?.code ?? "no-row").slice(0, 60), reason: (why?.reason
        ?? "no figures").slice(0, 300), attempts }, readAt, source: via(p) }
    : { client, platform: p, day, state: "read" as const,
      figures: got.figures,
      ...(got.derived ? { derived: got.derived } : {}),
      ...(got.totals ? { totals: got.totals } : {}), readAt,
      source: via(p, totalsOnly ? "totals read" : "results read") };
  await upsert(d.store, client, "daily-reading", key, record);
  await afterDay(d, client, platform, day);
  if (!why) return { ok: true, note: `day ${day}` };
  const text = `${platform} ${day}: ${why.reason}`;
  // a platform that cannot be read at all is a day not read, once
  return CANNOT.includes(why.code) || why.code === "no-totals"
    ? { ok: true, note: `not read: ${text}`.slice(0, 280) }
    : fail("failed", text);
}

/** Reads and keeps one post at one mark. */
async function readPost(d: FigureDeps, client: string, post: string,
  mark: MarketingReadMark): Promise<JobResult> {
  const key = `${post}/${mark}`;
  const had = await d.store.get(client, "post-reading", key);
  if (had.ok && had.record.state === "read") return { ok: true };
  const rec = await d.store.get(client, "post", post);
  if (!rec.ok || !rec.record.platformPostId) {
    return fail("failed", `post ${post} has no platform id`);
  }
  const p = rec.record;
  const platformPostId = p.platformPostId!;
  const postedAt = p.publishedAt ?? p.dueAt;
  const dueAt = new Date(Date.parse(postedAt)
    + MARKETING_MARK_HOURS[mark] * 3_600_000).toISOString();
  const readAt = await d.now();
  const a = await ask(d, client, p.platform, gulfDay(postedAt),
    gulfDay(readAt));
  const found = a.ok ? marketingShapeOf(p.platform, a.answer.data).posts
    .find((x) => x.id === platformPostId) : undefined;
  const figures = found ? marketingFullPost(p.platform, found.figures,
    MARKETING_POST_FIGURES, a.ok ? said(a.answer.data) : undefined)
    : undefined;
  const why = a.ok ? (figures ? undefined : { code: "no-row", reason:
    `${p.platform} did not list the post` })
    : { code: a.code, reason: a.message };
  const attempts = (had.ok && had.record.failure
    ? had.record.failure.attempts : 0) + 1;
  const base = { client, post, platform: p.platform, kind: p.kind,
    postedAt, mark, dueAt, readAt, source: via(p.platform) };
  await upsert(d.store, client, "post-reading", key, why
    ? { ...base, state: "failed" as const, failure: { code:
      why.code.slice(0, 60), reason: why.reason.slice(0, 300), attempts } }
    : { ...base, state: "read" as const, figures: figures! });
  if (why) {
    return CANNOT.includes(why.code)
      ? { ok: true, note: `not read: ${p.platform}: ${why.reason}`
        .slice(0, 280) } : fail("failed", `post ${post} ${mark}: `
        + why.reason);
  }
  if (mark === "72h") await afterPost72(d, client, post);
  return { ok: true, note: `post ${post} at ${mark}` };
}

/** The joined readers; the others of `JobPorts` stay as they were. */
export function figuresJobs(d: FigureDeps): Pick<JobPorts,
  "platforms" | "readDay" | "posts" | "pacing"> & { readPost: (client: string,
    post: string, mark?: MarketingReadMark) => Promise<JobResult> } {
  return {
    platforms: async (client) => {
      const l = await d.store.list(client, "connection",
        (c) => c.state === "linked");
      return l.ok ? l.records.map((x) => x.record.platform) : [];
    },
    readDay: (client, platform, day) => readDay(d, client, platform, day),
    pacing: (client, today) => pacingFor(d, client, today),
    posts: async (client) => {
      const l = await d.store.list(client, "post",
        (p) => p.state === "public");
      return l.ok ? l.records.map((x) => ({ post: x.record.id,
        platform: x.record.platform,
        publishedAt: x.record.publishedAt ?? x.record.dueAt })) : [];
    },
    readPost: (client, post, mark = "72h") =>
      readPost(d, client, post, mark),
  };
}
