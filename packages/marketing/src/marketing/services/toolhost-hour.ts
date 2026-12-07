// `hour_to_post`: the social media manager asks for the hours to post
// on for a platform, in Gulf time, and the route that gave them: the
// audience's own hours where the platform gives them, else the
// account's own posts' results, the leaders', or the pack's default.
import type { MarketingHourToPostInput } from "@payroll/contract";
import { marketingPostHour } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { PARTS_NOTICE, partsDoor } from "./toolhost-parts-gate";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const GULF_MS = 4 * 3_600_000;
const gulfHour = (iso: string) =>
  new Date(Date.parse(iso) + GULF_MS).getUTCHours();
type Online = { audience?: { onlineFollowers?: Record<string, number> } };

/** `hour_to_post`. */
export async function marketingToolHour(env: MarketingToolEnv,
  i: MarketingHourToPostInput): Promise<MarketingToolAnswer> {
  const early = partsDoor(env, "hour_to_post", i.client);
  if (early) return early;
  const { store, connector } = env.ports;
  const { platform } = i;
  const a = await connector.read(i.client, { client: i.client, platform,
    question: "audiences" });
  const online = a.ok ? (a.answer.data as Online | null)?.audience
    ?.onlineFollowers : undefined;
  // The platform's hour keys are UTC hours: shifted to Gulf time.
  const audience = online ? Object.entries(online).map(([h, v]) => ({
    hour: (Number(h) + 4) % 24, active: v })) : [];
  const posts = await store.list(i.client, "post",
    (p) => p.platform === platform && p.state === "public");
  const reads = await store.list(i.client, "post-reading",
    (r) => r.platform === platform && r.mark === "72h"
      && r.state === "read");
  const pub = await store.list(i.client, "public-post",
    (p) => p.platform === platform);
  if (!posts.ok || !reads.ok || !pub.ok) {
    return marketingToolNo("facts-unreadable", "the records cannot be read");
  }
  const when = new Map(posts.records.map((p) =>
    [p.record.id, p.record.publishedAt ?? p.record.dueAt]));
  const own = reads.records.flatMap((r) => {
    const at = when.get(r.record.post);
    const v = r.record.figures?.reach;
    return at ? [{ hour: gulfHour(at),
      result: typeof v === "number" ? v : null }] : [];
  });
  const leaders = pub.records.map((p) => ({
    hour: gulfHour(p.record.postedAt),
    result: p.record.views ?? p.record.likes ?? null }));
  const h = marketingPostHour({ platform, audience, own, leaders });
  return marketingOk({ output: { platform, route: h.route,
    hours: h.hours, rests: h.rests, zone: "Gulf time (UTC+4)",
    notice: PARTS_NOTICE } });
}
