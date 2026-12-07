// The readers of figures, joined: each linked platform's day, and each
// public post at 1, 24 and 72 hours and 7 days. A failed read is kept as
// a failed reading with its reason (the service tries it again on its
// own back-off); a day or mark that was read is not read again.
import {
  MARKETING_MARK_HOURS, type MarketingPlatformId, type MarketingReadMark,
} from "@payroll/contract";
import {
  marketingDayFromAnswer, marketingPostFromAnswer,
} from "@payroll/engine/marketing";
import { afterDay, afterPost72 } from "./figures-after";
import type { FigureDeps } from "./figures-deps";
import { upsert } from "./figures-store";
import { gulfDay } from "./figures-time";
import type { JobPorts, JobResult } from "./types";

const fail = (code: "not-connected" | "failed", message: string):
JobResult => ({ ok: false, code, message: message.slice(0, 280) });

type Why = { code: string; reason: string };

async function ask(d: FigureDeps, client: string, platform: string,
  from: string, to: string) {
  return d.read(client, { client, platform, question: "results", from, to,
    params: { maxPosts: "50" } });
}

const via = (platform: MarketingPlatformId) => ({ platform,
  via: `${platform} results read` });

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
  const a = await ask(d, client, platform, day, day);
  const readAt = await d.now();
  let why: Why | undefined;
  if (!a.ok) why = { code: a.code, reason: a.message };
  const figures = a.ok ? marketingDayFromAnswer(a.answer.data, day,
    platform) : undefined;
  if (a.ok && !figures) why = { code: "no-row",
    reason: `${platform} gave no figures for ${day}` };
  const record = why ? { client, platform: p, day, state: "failed" as const,
    failure: { code: why.code.slice(0, 60),
      reason: why.reason.slice(0, 300), attempts }, readAt, source: via(p) }
    : { client, platform: p, day, state: "read" as const,
      figures: figures!, readAt, source: via(p) };
  await upsert(d.store, client, "daily-reading", key, record);
  await afterDay(d, client, platform, day);
  if (!why) return { ok: true, note: `day ${day}` };
  return fail(a.ok ? "failed" : a.code === "not-linked"
    ? "not-connected" : "failed", `${platform} ${day}: ${why.reason}`);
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
  const figures = a.ok ? marketingPostFromAnswer(a.answer.data,
    platformPostId, p.platform) : undefined;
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
  if (why) return fail("failed", `post ${post} ${mark}: ${why.reason}`);
  if (mark === "72h") await afterPost72(d, client, post);
  return { ok: true, note: `post ${post} at ${mark}` };
}

/** The joined readers; the others of `JobPorts` stay as they were. */
export function figuresJobs(d: FigureDeps): Pick<JobPorts,
  "platforms" | "readDay" | "posts"> & { readPost: (client: string,
    post: string, mark?: MarketingReadMark) => Promise<JobResult> } {
  return {
    platforms: async (client) => {
      const l = await d.store.list(client, "connection",
        (c) => c.state === "linked");
      return l.ok ? l.records.map((x) => x.record.platform) : [];
    },
    readDay: (client, platform, day) => readDay(d, client, platform, day),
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
