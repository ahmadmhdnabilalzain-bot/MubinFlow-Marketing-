// The audience of an Instagram account: where followers are, how old
// they are, and the hours they are online. Demographics come from
// `follower_demographics` (one call for each breakdown); the page says
// only the top 45 come back and it is not returned under 100 followers.
import { marketingOk } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { graph, type Ans, type Json, type Who } from "./graph";
import type { NotRead } from "./ig-account";

export type Share = { key: string; value: number };
export type Audience = {
  timeframe: "this_month";
  country?: Share[]; city?: Share[]; age?: Share[]; gender?: Share[];
  onlineFollowers?: Record<string, number>;
};
const BREAKDOWNS = ["country", "city", "age", "gender"] as const;

function shares(json: Json): Share[] | undefined {
  const rows = json?.data?.[0]?.total_value?.breakdowns?.[0]?.results;
  if (!Array.isArray(rows) || rows.length === 0) return undefined;
  return rows.map((r: Json) => ({ key: String(r.dimension_values?.at(-1)),
    value: Number(r.value) }));
}

function hours(json: Json): Record<string, number> | undefined {
  const v = json?.data?.[0]?.values?.at?.(-1)?.value;
  return v && typeof v === "object" ? v as Record<string, number>
    : undefined;
}

async function online(ctx: MetaCtx, w: Who, token: string, ig: string):
Ans<{ hours?: Record<string, number>; note?: NotRead }> {
  const r = await graph(ctx, w, token, `${ig}/insights`,
    { metric: "online_followers", period: "lifetime" });
  if (!r.ok && r.code !== "platform-error") return r;
  const h = r.ok ? hours(r.json) : undefined;
  return marketingOk({ ...(h ? { hours: h } : { note: { what:
    "the hours followers are online", why: r.ok
      ? "Meta returned no data (the metric needs 100 followers; the "
        + "Account Insights page names it but lists no row for it)"
      : r.message } }) });
}

/** The audience, and what could not be read of it. */
export async function audience(ctx: MetaCtx, w: Who, token: string,
  ig: string): Ans<{ audience: Audience; notRead: NotRead[] }> {
  const out: Audience = { timeframe: "this_month" };
  const notRead: NotRead[] = [];
  for (const b of BREAKDOWNS) {
    const r = await graph(ctx, w, token, `${ig}/insights`, {
      metric: "follower_demographics", period: "lifetime",
      timeframe: "this_month", breakdown: b, metric_type: "total_value" });
    if (!r.ok && r.code !== "platform-error") return r;
    const s = r.ok ? shares(r.json) : undefined;
    if (s) out[b] = s;
    else notRead.push({ what: `followers by ${b}`, why: r.ok
      ? "Meta returned no data (not given under 100 followers)"
      : r.message });
  }
  const o = await online(ctx, w, token, ig);
  if (!o.ok) return o;
  if (o.hours) out.onlineFollowers = o.hours;
  if (o.note) notRead.push(o.note);
  return marketingOk({ audience: out, notRead });
}
