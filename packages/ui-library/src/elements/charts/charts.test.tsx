// What only the chart family promises: its maths, that each chart says
// its numbers in a table, that it reads right to left, and that a maker
// asking for charts is offered them.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MarketingProvider } from "../../context";
import { ELEMENT_CATALOGUE, elementFamilies, pickElements }
  from "../catalogue";
import { CHART_ELEMENTS } from "./specs";
import { areaPath, linePath, linePoints, niceMax, pct, polar,
  sliceAngles, slicePath } from "./scale";

const html = (id: string, lang: "en" | "ar") => renderToStaticMarkup(
  <MarketingProvider lang={lang} mode="light">
    {CHART_ELEMENTS.find((s) => s.id === id)!.sample(lang)}
  </MarketingProvider>);

describe("the chart maths", () => {
  it("picks a tidy top for an axis", () => {
    expect([0, 3, 7, 14, 120, 275, 1040].map(niceMax))
      .toEqual([1, 5, 10, 20, 200, 500, 2000]);
  });
  it("places points across, tallest value at the top", () => {
    const p = linePoints([0, 50, 100], 300, 100, 100);
    expect(p).toEqual([[50, 100], [150, 50], [250, 0]]);
    expect(linePoints([0, 50, 100], 300, 100, 100, true)[0]![0]).toBe(250);
    expect(linePath(p)).toBe("M50 100 L150 50 L250 0");
    expect(areaPath(p, 100)).toBe(
      "M50 100 L150 50 L250 0 L250 100 L50 100 Z");
    expect(areaPath([], 100)).toBe("");
  });
  it("turns shares into angles that end at a full turn", () => {
    const a = sliceAngles([1, 1, 2]);
    expect(a).toEqual([[0, 90], [90, 180], [180, 360]]);
    expect(pct(46, 100)).toBe(46);
    expect(pct(1, 0)).toBe(0);
    expect(polar(50, 50, 10, 0)).toEqual([50, 40]);
    expect(slicePath(50, 50, 30, 46, 0, 90)).toMatch(/^M50 4 A46 46 0 0 1/);
  });
});

describe.each(CHART_ELEMENTS.map((s) => [s.id] as const))("%s", (id) => {
  it("says every figure in a table, in both languages", () => {
    for (const lang of ["en", "ar"] as const) {
      const out = html(id, lang);
      expect(out).toContain("<figure");
      expect(out).toMatch(
        /<div class="mf-sr"><table><caption>[^<]+<\/caption>/);
      expect(out).toMatch(/<th scope="row">/);
      expect(out).toContain('aria-hidden="true"');
    }
  });
  it("writes numbers in Western digits, even in Arabic", () => {
    expect(html(id, "ar")).not.toMatch(/[\u0660-\u0669]/);
  });
});

describe("a maker can ask for charts", () => {
  const FAMILIES = ["bar-charts", "bullet-charts", "funnels",
    "stacked-charts", "line-charts", "area-charts", "sparklines",
    "donut-charts", "gauges", "heatmaps", "scatter-charts", "radar-charts"];
  it("lists twelve chart families and thirteen chart elements", () => {
    const ours = ELEMENT_CATALOGUE.filter((e) => e.unit === "charts");
    expect(ours.length).toBe(13);
    for (const f of FAMILIES) expect(elementFamilies()).toContain(f);
  });
  it("answers by family and by mood", () => {
    expect(pickElements({ family: "bar-charts" }).map((e) => e.id).sort())
      .toEqual(["charts.column-chart", "charts.ranked-bars"]);
    expect(pickElements({ family: "line-charts", mood: "precise" })
      .map((e) => e.id)).toEqual(["charts.line-chart"]);
  });
  it("every chart has no money in it (no price anywhere)", () => {
    for (const lang of ["en", "ar"] as const) for (const s of CHART_ELEMENTS)
      expect(html(s.id, lang)).not.toMatch(/AED|\$|£|€|درهم/);
  });
});
