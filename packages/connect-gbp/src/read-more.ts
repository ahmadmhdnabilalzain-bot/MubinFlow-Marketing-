// The rest of a results answer: the review summary and the figures of
// the latest posts, from the review list and `reportInsights` pages
// (read 2026-12-07). A value Google left out is "not given".
import { marketingOk } from "@payroll/marketing/marketing";
import { asClient, under } from "./api";
import type { Ans, Json } from "./call";
import { HOSTS, type GbpCtx } from "./ctx";
import { LIMITS } from "./pages";
import { ownName } from "./publish";
import type { Session } from "./session";

export type NotRead = { what: string; why: string };
const POST_METRICS = ["LOCAL_POST_VIEWS_SEARCH",
  "LOCAL_POST_ACTIONS_CALL_TO_ACTION"] as const;

/** The average rating and the count of reviews, as Google gives. */
export async function reviewSummary(ctx: GbpCtx, client: string,
  s: Session): Ans<{ reviews: Json }> {
  const r = await asClient(ctx, client, s, { method: "GET",
    url: `${under(HOSTS.v4, s, "reviews")}?pageSize=1` });
  if (!r.ok) return r;
  const num = (v: unknown) => typeof v === "number" ? v : null;
  return marketingOk({ reviews: { averageRating: num(r.json.averageRating),
    totalReviewCount: num(r.json.totalReviewCount) } });
}

/** The figures of the latest posts over the span. */
export async function postFigures(ctx: GbpCtx, client: string,
  s: Session, from: string, to: string, max: number):
  Ans<{ posts: Json[]; notRead: NotRead[] }> {
  const size = Math.max(1, Math.min(max, LIMITS.postReportMax));
  const l = await asClient(ctx, client, s, { method: "GET",
    url: `${under(HOSTS.v4, s, "localPosts")}?pageSize=${size}` });
  if (!l.ok) return l;
  const posts: Json[] = (Array.isArray(l.json.localPosts)
    ? l.json.localPosts : []).filter((p: Json) =>
    ownName(s, p.name, "localPosts"));
  if (!posts.length) return marketingOk({ posts: [], notRead: [] });
  const end = new Date(Date.parse(to) + 86_400_000).toISOString();
  const r = await asClient(ctx, client, s, { method: "POST",
    url: `${under(HOSTS.v4, s, "localPosts")}:reportInsights`, json: {
      localPostNames: posts.map((p) => p.name),
      basicRequest: { metricRequests: POST_METRICS.map((metric) => ({
        metric, options: ["AGGREGATED_TOTAL"] })), timeRange: {
        startTime: `${from}T00:00:00Z`,
        endTime: `${end.slice(0, 19)}Z` } } } });
  if (r.ok) return marketingOk(figuresOf(posts, r.json));
  if (r.code === "rate-limited" || r.code === "token-lapsed") return r;
  // Google's sunset table (read 2026-12-23) retired this call on
  // 2023-02-20: a refusal leaves the rest of the results standing.
  const f = figuresOf(posts, {});
  return marketingOk({ posts: f.posts, notRead: [{ what: "post figures",
    why: `Google no longer gives them: ${r.message}` }, ...f.notRead] });
}

function figuresOf(posts: Json[], json: Json) {
  const notRead: NotRead[] = [];
  const by = new Map<string, Json>((json.localPostMetrics ?? []).map(
    (m: Json) => [m.localPostName, m]));
  const out = posts.map((p) => {
    const figures: Record<string, number> = {};
    const m = by.get(p.name);
    for (const metric of POST_METRICS) {
      const v = (m?.metricValues ?? []).find((x: Json) =>
        x.metric === metric)?.totalValue?.value;
      if (v === undefined || !Number.isFinite(Number(v))) {
        notRead.push({ what: `${p.name} ${metric}`, why: "Google gave "
          + "no value for it" });
      } else figures[metric] = Number(v);
    }
    return { name: p.name, state: p.state ?? null, topicType:
      p.topicType ?? null, createTime: p.createTime ?? null,
    searchUrl: p.searchUrl ?? null, figures };
  });
  return { posts: out, notRead };
}
