// The figures chart is drawn on the server as plain SVG, so a page as
// captured (no script run) shows it; a day with no figure breaks the
// line and is never drawn as zero; the latest reading has one dot.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FiguresChart, runsOf } from "../src/components/client/chart";

const day = (i: number, actual: number | null) => ({
  day: `2026-12-${String(i + 1).padStart(2, "0")}`, low: 90 + i,
  high: 120 + i, actual });
const days = [day(0, 100), day(1, 105), day(2, null), day(3, 110),
  day(4, 112)];
const draw = (d = days) => renderToStaticMarkup(<FiguresChart days={d}
  low="low" high="high" actual="actual" locale="en" label="Reach" />);

describe("the figures chart", () => {
  it("is plain SVG on the page, with no script needed", () => {
    const src = readFileSync("src/components/client/chart.tsx", "utf8");
    expect(src).not.toMatch(/use client|recharts/);
    const html = draw();
    expect(html).toContain("<svg");
    expect(html).toContain('class="chart-draw"');
  });
  it("breaks the line at a day with no figure, never a zero", () => {
    expect(runsOf([1, 2, null, 4, 5])).toEqual([[0, 1], [3, 4]]);
    const line = /<path d="([^"]*)" fill="none"/.exec(draw())![1]!;
    expect(line.match(/M/g)).toHaveLength(2);
  });
  it("puts one dot on the latest reading", () => {
    expect(draw().match(/ r="6"/g)).toHaveLength(1);
  });
  it("draws nothing when no day has a figure or a path", () => {
    expect(draw([])).toBe("");
  });
});
