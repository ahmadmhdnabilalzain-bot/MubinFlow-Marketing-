// The home's one moving figure says what is counted and since when, and
// its line runs the whole width from the first day read to the last.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeTrend } from "../src/components/client/home-trend";

const series = [null, null, 10, 20, null, 40].map((actual, i) =>
  ({ day: `2026-12-0${i + 1}`, actual }));
const html = (locale: "en" | "ar", measure = "reach") =>
  renderToStaticMarkup(<HomeTrend locale={locale} name="Reach"
    trend={{ measure, actual: 40, series }} />);
const text = (s: string) => s.replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ");

describe("the figure on the home", () => {
  it("says what was counted and between which days", () => {
    expect(text(html("en"))).toContain("People reached, 3 to 6 December");
  });
  it("names any other measure with the same days", () => {
    expect(text(html("en", "saves")))
      .toContain("Reach, 3 to 6 December");
  });
  it("puts the first and last day read under the line", () => {
    const after = html("en").split("</svg>")[1]!;
    expect(text(after)).toContain("3 Dec 6 Dec");
  });
  it("runs the line from edge to edge", () => {
    const points = /points="([^"]+)"/.exec(html("en"))![1]!.split(" ");
    expect(points[0]!.split(",")[0]).toBe("0");
    expect(points.at(-1)!.split(",")[0]).toBe("300");
  });
  it("keeps the gated Arabic name in Arabic", () => {
    expect(text(html("ar"))).toContain("Reach");
    expect(text(html("ar"))).not.toContain("People reached");
  });
});
