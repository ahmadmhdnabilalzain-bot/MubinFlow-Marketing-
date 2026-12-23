// The ads plan's forecast: sourced estimate ranges, never promises; a
// platform's share under its own minimum is refused; the order carries
// the forecast on the plan it shows (parity-ads-forecast, C05).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  FORECAST_ROWS, forecastLines, forecastPlan, pauseCheck, refusals,
} from "../src/ads-forecast";
import type { AdsPlatformPlan } from "../src/ads-ports";
import { memoryRecords } from "../src/records";
import { adsPreviewOver, standInCreatives } from "../src/ads-preview";
import { queuedMessages } from "../src/client-messages";
import { makePlan } from "../src/ads-core";
import { at as hrs, C, FORM, ORDER, own, rig, START } from "./ads-kit";

const pp = (platform: AdsPlatformPlan["platform"], dailyAed: number,
  days = 30): AdsPlatformPlan => ({ platform, adAccountId: "a", dailyAed,
  days, totalAed: dailyAed * days });
const at = "2026-12-21T09:00:00.000Z";
const ROOT = new URL("../../../", import.meta.url);

/** Every object in a value that holds a planning figure. */
function figures(v: unknown, out: Record<string, unknown>[] = []) {
  if (Array.isArray(v)) v.forEach((x) => figures(x, out));
  else if (v && typeof v === "object") {
    if ("planning" in v || "dailyAed" in v && "sources" in v) {
      out.push(v as Record<string, unknown>);
    }
    Object.values(v).forEach((x) => figures(x, out));
  }
  return out;
}

describe("no number without a source line", () => {
  const f = forecastPlan({ platforms: [pp("meta", 100), pp("tiktok", 300),
    pp("linkedin", 80), pp("snapchat", 40)] }, at);
  it("every figure is an estimate with a source", () => {
    const all = figures(f);
    expect(all.length).toBeGreaterThanOrEqual(5);
    for (const x of all) {
      expect(x.label).toBe("estimate");
      expect((x.sources as string[]).length).toBeGreaterThan(0);
    }
  });
  it("each source line names a source of the pack that holds it", () => {
    const seen = new Set(figures(f).flatMap((x) => x.sources as string[]));
    expect(seen.size).toBeGreaterThanOrEqual(5);
    for (const s of seen) {
      const [file, id] = s.split("#");
      const text = readFileSync(new URL(file!, ROOT), "utf8");
      expect(text, s).toMatch(new RegExp(`^## ${id}$`, "m"));
    }
  });
  it("a platform the pack has no rate for shows no reach figure", () => {
    const t = f.platforms.find((p) => p.platform === "tiktok")!;
    expect(t.impressions).toBeUndefined();
    expect(t.clicks).toBeUndefined();
    expect(t.notes.join(" ")).toContain("no sourced rate");
  });
  it("Meta's range is crossed: fewest at the high rate", () => {
    const m = f.platforms[0]!;
    // AED 3,000 at AED 63.90 to 24.61 per thousand
    expect(m.impressions).toMatchObject({ low: 46948, high: 121901 });
    expect(m.impressions!.low).toBeLessThan(m.impressions!.planning);
    expect(m.impressions!.planning).toBeLessThan(m.impressions!.high);
    expect(m.clicks!.low).toBeLessThan(m.clicks!.high);
  });
  it("the table holds the same rows the pack gives", () => {
    expect(FORECAST_ROWS.meta!.cpm!.planning).toBe(38.56);
    expect(FORECAST_ROWS.meta!.cpc!.planning).toBe(2.61);
  });
});

describe("a budget under the platform's minimum is refused", () => {
  it("TikTok at AED 50 a day is under its USD 50 minimum", () => {
    const f = forecastPlan({ platforms: [pp("tiktok", 50)] }, at);
    expect(refusals(f)).toHaveLength(1);
    expect(refusals(f)[0]).toContain("under the platform's own minimum");
  });
  it("is accepted at the minimum, and Snapchat's is AED 5", () => {
    expect(refusals(forecastPlan({ platforms: [pp("tiktok", 184)] }, at)))
      .toEqual([]);
    expect(refusals(forecastPlan({ platforms: [pp("snapchat", 4)] }, at)))
      .toHaveLength(1);
    expect(refusals(forecastPlan({ platforms: [pp("snapchat", 5)] }, at)))
      .toEqual([]);
  });
  it("a platform with no sourced minimum is not refused on a guess", () => {
    expect(refusals(forecastPlan({ platforms: [pp("meta", 1),
      pp("google", 1)] }, at))).toEqual([]);
  });
});

describe("ranges never read as promises", () => {
  const f = forecastPlan({ platforms: [pp("meta", 100),
    pp("snapchat", 40)] }, at, "cafe");
  const lines = forecastLines(f);
  it("every line with a figure says estimate and cites its source", () => {
    const figured = lines.filter((l) => /\d/.test(l)
      && !l.startsWith("Forecast") && !l.startsWith("Pause rule"));
    expect(figured.length).toBeGreaterThanOrEqual(3);
    for (const l of figured) expect(l).toMatch(/estimate/);
    for (const l of figured.filter((x) => /impressions|clicks/.test(x))) {
      expect(l).toMatch(/source skills\//);
    }
  });
  it("no line guarantees or forecasts a result", () => {
    const bad = new RegExp("\\b(guarantee[ds]?|will (get|bring|deliver"
      + "|reach|earn)|assured|you('ll| will) (get|see)|promised)\\b", "i");
    for (const l of lines) expect(l).not.toMatch(bad);
    expect(lines.join(" ")).toContain("not a promise");
  });
  it("records the sector and says the pack has no sector rate", () => {
    expect(lines.join(" ")).toContain("sector cafe: the pack holds no "
      + "sector rate");
  });
});

describe("the pause rule", () => {
  const f = forecastPlan({ platforms: [pp("meta", 100), pp("tiktok", 300)] },
    at);
  it("pauses when the first days run above range", () => {
    const dear = { days: 3, spendAed: 300, clicks: 50, impressions: 9000 };
    expect(pauseCheck(f, "meta", dear)).toContain("cost per click");
    expect(pauseCheck(f, "meta", { ...dear, clicks: 0 })).not.toBeNull();
  });
  it("holds its fire in range, in the first two days, and unrated", () => {
    expect(pauseCheck(f, "meta", { days: 3, spendAed: 300, clicks: 150,
      impressions: 9000 })).toBeNull();
    expect(pauseCheck(f, "meta", { days: 2, spendAed: 300, clicks: 1,
      impressions: 9000 })).toBeNull();
    expect(pauseCheck(f, "tiktok", { days: 5, spendAed: 900, clicks: 1,
      impressions: 99 })).toBeNull();
  });
  it("pauses on a cost per thousand above the range", () => {
    expect(pauseCheck(f, "meta", { days: 4, spendAed: 400, clicks: 400,
      impressions: 4000 })).toContain("per thousand");
  });
});

describe("the order carries the forecast on the plan", () => {
  const ticked = (platform: "meta" | "tiktok", monthlyAed: number) =>
    ({ ...FORM, platforms: [{ platform, adAccount: "a" }],
      adBudget: { ...FORM.adBudget, monthlyAed } });
  it("a Meta order's plan holds a labelled, sourced forecast", async () => {
    const r = rig({ form: ticked("meta", 3000) });
    await r.pay(); r.st.linked = [own("meta")];
    expect((await r.tick(START))[0]!.slot).toBe("creatives");
    const s = (await r.records.get<{ plan: { forecast: ReturnType<
      typeof forecastPlan> } }>("ads-order", `${C}/${ORDER}`))!;
    const m = s.plan.forecast.platforms[0]!;
    expect(s.plan.forecast.label).toBe("estimate");
    expect(m.clicks!.sources.length).toBeGreaterThan(0);
    expect(m.clicks!.high).toBeGreaterThan(m.clicks!.low);
  });
  it("a TikTok share under its minimum is refused: the platform is held",
    async () => {
      const r = rig({ form: ticked("tiktok", 1500) });
      await r.pay(); r.st.linked = [own("tiktok")];
      await r.tick(START);
      r.act({ kind: "approve-creative", creative: "cr-tiktok" });
      await r.tick(hrs(1));
      const s = (await r.records.get<{ held: Record<string, string[]>;
        plan: { forecast: ReturnType<typeof forecastPlan> } }>(
        "ads-order", `${C}/${ORDER}`))!;
      expect(s.plan.forecast.platforms[0]!.refused).toContain("minimum");
      expect(refusals(s.plan.forecast)).toHaveLength(1);
      expect(s.held.tiktok![0]).toContain("minimum");
      expect(r.log.filter((l) => l.startsWith("build"))).toEqual([]);
    });
});

describe("the client's plan mail carries the forecast", () => {
  it("estimates only, and no source path", async () => {
    const records = memoryRecords();
    const e = { records, host: { ports: { notify: { put: async () =>
      ({ ok: true }) }, store: { get: async () => ({ ok: false }) } } } };
    const preview = adsPreviewOver(e as never, standInCreatives,
      () => START);
    const plan = makePlan(ORDER, { ...FORM, platforms: [{ platform:
      "meta", adAccount: "a" }] }, [own("meta")], "2026-12-02", START);
    await preview.show(C, ORDER, plan);
    const m = (await queuedMessages(records, C))[0]!;
    expect(m.en).toContain("Forecast (all figures are estimates");
    expect(m.en).toContain("clicks");
    expect(m.en).not.toMatch(/skills\/|sources\.md|S15/);
  });
});
