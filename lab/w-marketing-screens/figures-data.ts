// Thirty days of the demo tea house's figures, both targets on their
// path: modest, believable numbers.
import { marketingStanding } from "../../packages/engine/src/marketing/index";
import { CLIENT } from "../../apps/web/tests/job-world";
import type { HostKit } from "../../apps/web/src/server/kit";

const DAY = 86_400_000;
const plus = (d: string, n: number) =>
  new Date(Date.parse(`${d}T00:00:00Z`) + n * DAY).toISOString()
    .slice(0, 10);
const steps = (a: number, b: number, c: number) =>
  ({ d30: a, d60: b, d90: c });
const row = (measure: string, base: number, lo: number, hi: number) =>
  ({ measure, platform: "instagram", unit: "count",
    baseline: { value: base, spanDays: 28, reading: "28 days read" },
    low: steps(lo, Math.round(lo * 1.08), Math.round(lo * 1.16)),
    high: steps(hi, Math.round(hi * 1.1), Math.round(hi * 1.2)),
    basis: "Your own last 28 days, and what accounts like yours reach.",
    readBy: "the daily reading of the account" });
const ROWS = [row("reach", 4000, 4200, 4800),
  row("profile visits", 440, 465, 540)];

function days(today: string) {
  return Array.from({ length: 29 }, (_x, k) => {
    const day = plus(today, k - 29);
    return { client: CLIENT, platform: "instagram", day,
      readAt: `${plus(day, 1)}T03:00:00.000Z`,
      source: { platform: "instagram", via: "scripted connector" },
      state: "read", figures: { reach: 142 + Math.round(k * 0.5)
        + (k % 3) * 3, views: 240 + k, profileVisits: 15 + (k % 4)
        + (k > 14 ? 1 : 0), followers: 1200 + k * 3, likes: 40,
      comments: 6, shares: 4, saves: 9, interactions: 59,
      linkTaps: { notGiven: "this platform gives no link taps" } } };
  });
}

export async function figures(kit: HostKit) {
  const put = async (c: string, r: unknown) => {
    const w = await (kit.ports.store as any).create(CLIENT, c, r);
    if (!w.ok) throw new Error(`${c}: ${w.message}`);
  };
  const t = new Date(Date.now() + 4 * 3_600_000).toISOString().slice(0, 10);
  const startsOn = plus(t, -29);
  await put("targets", { client: CLIENT, period: `${startsOn}-30d`,
    version: 1, startsOn, chosen: "standard", computedAt: `${t}T05:00:00Z`,
    tiers: [{ tier: "standard", rows: ROWS, noBasisYet: [] }] });
  const read = days(t);
  for (const d of read) await put("daily-reading", d);
  for (const r of ROWS) {
    const s = marketingStanding(r as never, startsOn, t, read as never);
    console.log("standing", r.measure, s.standing, s.actual, s.pathLow,
      s.pathHigh);
    await put("standing", { client: CLIENT, platform: r.platform,
      measure: r.measure, day: t, standing: s.standing, actual: s.actual,
      pathLow: s.pathLow, pathHigh: s.pathHigh, reason: s.reason });
  }
}
