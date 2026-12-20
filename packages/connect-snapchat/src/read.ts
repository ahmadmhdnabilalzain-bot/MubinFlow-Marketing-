// The reading side: `readResults` and `read` (questions `results` and
// `audiences`). From the Metrics page (read 2026-12-07): the profile's
// stats by day (`GET .../stats`, granularity DAY, start and end within
// the past 90 days), each Spotlight's lifetime figures
// (`assetType=SPOTLIGHT`, paged by `next_page_id`), and the audience
// (`SUBSCRIBERS` with `breakdownDimensions`). A figure Snapchat did not
// give is absent and named in `notRead`, never 0.
import { MarketingPlatformReadInput } from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
  type MarketingReadAnswer,
} from "@payroll/marketing/marketing";
import { biz, isCursor, send, type Ans, type Json } from "./api";
import type { SnapCtx } from "./ctx";
import { dayBefore, daysBetween, isDay, minusDays } from "./days";
import { PAGE, READ_ON } from "./pages";
import { clockMs, liveSession, noClock } from "./session";

type Reads = Pick<MarketingConnector, "read" | "readResults">;
export type NotRead = { what: string; why: string };
const MAX_SPAN = 90;
const MAX_PAGES = 5;
/** Figures every day should carry; one missing is shown as not given. */
export const EXPECTED = ["VIEWS", "SHARES", "SUBSCRIBES", "UNSUBSCRIBES"];
const bad = (m: string) => marketingRefuse("invalid-input", m);

const num = (v: unknown) => typeof v === "string" || typeof v === "number"
  ? (v === "" ? NaN : Number(v)) : NaN;

/** Days of figures from one asset's timeseries. */
export function daysOf(asset: Json, nr: NotRead[]) {
  const out: { day: string; figures: Record<string, number> }[] = [];
  for (const t of asset?.timeseries ?? []) {
    const figures: Record<string, number> = {};
    for (const f of t.fields ?? []) {
      const n = num(f?.stats?.[0]?.value);
      if (Number.isNaN(n)) nr.push({ what: `${f?.field?.field_name}`
        + ` on ${String(t.start_time).slice(0, 10)}`, why: "Snapchat "
        + "gave no number for it" });
      else figures[String(f.field.field_name)] = n;
    }
    const day = String(t.start_time).slice(0, 10);
    for (const e of EXPECTED) if (!(e in figures)) nr.push({
      what: `${e} on ${day}`, why: "not in Snapchat's answer" });
    out.push({ day, figures });
  }
  return out;
}

const stamp = (d: string) => `${d}T00:00:00Z`;

async function profileDays(ctx: SnapCtx, client: string, from: string,
  to: string): Ans<{ days: ReturnType<typeof daysOf>; notRead: NotRead[] }> {
  const live = await liveSession(ctx, client);
  if (!live.ok) return live;
  const nowAt = await clockMs(ctx);
  if (nowAt === undefined) return noClock();
  const today = new Date(nowAt).toISOString().slice(0, 10);
  const end = new Date(Date.parse(to) + 86_400_000).toISOString()
    .slice(0, 10);
  const endAt = end > today ? today : end;
  if (endAt <= from) return bad("days: nothing complete yet in the span");
  const r = await send(ctx, { client, platform: "snapchat" },
    live.session.access, { method: "GET", url: biz(["v1",
      "public_profiles", live.session.profile, "stats"], {
      granularity: "DAY", startTime: stamp(from), endTime: stamp(endAt) }) });
  if (!r.ok) return r;
  const notRead: NotRead[] = r.json.request_status === "PARTIAL"
    ? [{ what: "some figures", why: "Snapchat answered PARTIAL" }] : [];
  return marketingOk({ days: daysOf(r.json.assets?.[0], notRead),
    notRead });
}

async function spotlights(ctx: SnapCtx, client: string, max: number):
  Ans<{ posts: unknown[]; complete: boolean; notRead: NotRead[] }> {
  const live = await liveSession(ctx, client);
  if (!live.ok) return live;
  const posts: unknown[] = [];
  const notRead: NotRead[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const r = await send(ctx, { client, platform: "snapchat" },
      live.session.access, { method: "GET", url: biz(["v1",
        "public_profiles", live.session.profile, "stats"], {
        assetType: "SPOTLIGHT", granularity: "LIFETIME", limit: 100,
        ...(cursor ? { cursor } : {}) }) });
    if (!r.ok) return r;
    for (const a of r.json.assets ?? []) {
      if (posts.length >= max) break;
      if (a.sub_request_status === "ERROR") notRead.push({ what:
        `Spotlight ${a.asset_id}`, why: String(a.error_message ?? "error")
        .slice(0, 200) });
      else posts.push({ id: a.asset_id, days: daysOf(a, notRead) });
    }
    cursor = r.json.paging?.next_page_id ?? r.json.page?.next_page_id;
    if (!isCursor(cursor) || posts.length >= max) break;
  }
  return marketingOk({ posts, notRead, complete: !isCursor(cursor)
    && posts.length < max });
}

async function audience(ctx: SnapCtx, client: string):
  Ans<{ audience: Json }> {
  const live = await liveSession(ctx, client);
  if (!live.ok) return live;
  const r = await send(ctx, { client, platform: "snapchat" },
    live.session.access, { method: "GET", url: biz(["v1",
      "public_profiles", live.session.profile, "stats"], {
      fields: "SUBSCRIBERS", granularity: "LIFETIME",
      breakdownDimensions: "COUNTRY,AGE,GENDER" }) });
  if (!r.ok) return r;
  const by: Record<string, unknown[]> = {};
  for (const t of r.json.assets?.[0]?.timeseries ?? []) {
    for (const f of t.fields ?? []) {
      by[String(f.field?.report_dimension)] = (f.stats ?? []).map(
        (s: Json) => ({ value: s.dimension_breakdown, subscribers:
          num(s.value), ...(s.percentage_value === undefined ? {}
          : { percent: num(s.percentage_value) }) }));
    }
  }
  return marketingOk({ audience: by });
}

const wrap = (data: Record<string, unknown>): { answer: MarketingReadAnswer } =>
  ({ answer: { asData: true, platform: "snapchat", data } });

type Parts = { from: string; to: string; parts: string[]; max: number };

/** Fills `data` and `notRead` from each part asked for. */
async function gather(ctx: SnapCtx, client: string, s: Parts,
  data: Record<string, unknown>, notRead: NotRead[]) {
  if (s.parts.includes("days")) {
    const d = await profileDays(ctx, client, s.from, s.to);
    if (!d.ok) return d;
    data.days = d.days; notRead.push(...d.notRead);
  }
  if (s.parts.includes("posts")) {
    const p = await spotlights(ctx, client, s.max);
    if (!p.ok) return p;
    Object.assign(data, { spotlights: p.posts,
      spotlightsComplete: p.complete }); notRead.push(...p.notRead);
  }
  if (s.parts.includes("audience")) {
    const a = await audience(ctx, client);
    if (!a.ok) return a;
    data.audience = a.audience;
  }
  return undefined;
}

/** The reading operations. */
export function snapReads(ctx: SnapCtx): Reads {
  const run = async (client: string, from: string, to: string,
    parts: string[], max = 25) => {
    const span = from > to || daysBetween(from, to).length > MAX_SPAN
      || !isDay(from) || !isDay(to)
      ? `days: ${MAX_SPAN} at most; Snapchat keeps stats 90 days` : "";
    if (span) return bad(span);
    const nowAt = await clockMs(ctx);
    if (nowAt === undefined) return noClock();
    const data: Record<string, unknown> = { platform: "snapchat",
      readAt: new Date(nowAt).toISOString(), span: { from, to },
      source: { page: PAGE.metrics, readOn: READ_ON } };
    const notRead: NotRead[] = [...STORY_NOT];
    const err = await gather(ctx, client, { from, to, parts, max },
      data, notRead);
    return err ?? marketingOk(wrap({ ...data, notRead }));
  };
  return {
    readResults: async (client, i) => i?.platform !== "snapchat"
      ? bad("platform") : run(client, i.from, i.to,
        ["days", "posts", "audience"]),
    read: async (client, input) => {
      const p = marketingParse(MarketingPlatformReadInput, input,
        "invalid-input");
      if (!p.ok) return bad("a read-only question");
      const v = p.value;
      if (v.platform !== "snapchat") return bad("platform");
      if (v.question !== "results" && v.question !== "audiences") {
        return marketingRefuse("operation-not-offered",
          `the question "${v.question}" is not one this connector answers`);
      }
      const nowAt = v.to === undefined ? await clockMs(ctx) : 0;
      if (nowAt === undefined) return noClock();
      const to = v.to ?? dayBefore(new Date(nowAt).toISOString());
      const from = v.from ?? minusDays(to, 27);
      const max = Math.min(100, Number(v.params?.maxPosts) || 25);
      return run(client, from, to, v.question === "audiences"
        ? ["audience"] : ["days", "posts"], max);
    },
  };
}

const STORY_NOT: NotRead[] = [{ what: "figures of each Story and Saved "
  + "Story", why: "not read in this unit: their per-asset calls may time "
  + "out without the story's own times (the page says so)" }];
