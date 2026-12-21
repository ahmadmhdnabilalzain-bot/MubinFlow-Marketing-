import type { MarketingLang } from "../../theme";
import type { KitSpec } from "../kit";
import { CW } from "./words";
import { ElBullets, ElColumns, ElFunnel, ElRanked, ElStacked,
  type Datum } from "./bars";
import { ElArea, ElLine, ElSpark } from "./lines";
import { ElDonut, ElGauge } from "./rings";
import { ElHeat, ElRadar, ElScatter } from "./shapes";

const w = (l: MarketingLang) => CW[l] as Record<string, string>;
const wrap = (c: React.ReactNode) => <div style={{ padding: "1rem" }}>{c}
  </div>;
const months = (l: MarketingLang, v: number[]): Datum[] => v.map((n, i) => (
  { label: w(l)[`m${i + 1}`]!, value: n }));
const series = (l: MarketingLang, keys: string[], v: number[]): Datum[] =>
  keys.map((k, i) => ({ label: w(l)[k]!, value: v[i]! }));
const NONE = ["None: the figures are in a table for a screen reader"];
const DATA = "data*|list|label and value of each point";
const TITLE = "title*|string|names the chart, and its table";
const UNIT = "unit*|string|the name of the measure";

export const CHART_ELEMENTS: KitSpec[] = [
  { id: "column-chart", name: "Column chart", family: "bar-charts",
    mood: ["precise", "editorial"],
    summary: "Columns that grow from the floor, each value said above it.",
    props: [TITLE, UNIT, DATA], tune: ["data", "unit"], keyboard: NONE,
    motion: "columns rise in turn; full height when reduced",
    sample: (l) => wrap(<ElColumns title={w(l).visitsMonth!}
      unit={w(l).visits!} data={months(l, [120, 164, 150, 210, 238,
        275])} />) },
  { id: "ranked-bars", name: "Ranked bars", family: "bar-charts",
    mood: ["calm", "precise"],
    summary: "Bars sorted longest first, the leader in the strong colour.",
    props: [TITLE, UNIT, DATA], tune: ["data"], keyboard: NONE,
    motion: "bars fill from the reading start in turn",
    sample: (l) => wrap(<ElRanked title={w(l).ranked!} unit={w(l).visits!}
      data={series(l, ["p1", "p2", "p3", "p4", "p5"],
        [940, 720, 410, 330, 180])} />) },
  { id: "bullet-bars", name: "Bullet bars", family: "bullet-charts",
    mood: ["quiet", "precise"],
    summary: "Actual against target: a bar, and a mark where the target is.",
    props: [TITLE, "actual*|string|name of the bar",
      "target*|string|name of the mark",
      "rows*|list|label, value and goal of each"],
    tune: ["rows"], keyboard: NONE, motion: "bars fill in turn",
    sample: (l) => wrap(<ElBullets title={w(l).bullets!}
      actual={w(l).actual!} target={w(l).target!} rows={[
        { label: w(l).b1!, value: 84, goal: 100 },
        { label: w(l).b2!, value: 31, goal: 40 },
        { label: w(l).b3!, value: 22, goal: 20 }]} />) },
  { id: "funnel-stages", name: "Funnel stages", family: "funnels",
    mood: ["bold", "editorial"],
    summary: "Stages that narrow, each with its share of the first.",
    props: [TITLE, UNIT, "data*|list|stages, widest first"],
    tune: ["data"], keyboard: NONE, motion: "stages open outward in turn",
    sample: (l) => wrap(<ElFunnel title={w(l).funnel!} unit={w(l).visits!}
      data={series(l, ["fv", "fp", "fe", "fb"], [4800, 2100, 380, 96])} />) },
  { id: "share-bar", name: "Share bar", family: "stacked-charts",
    mood: ["calm", "playful"],
    summary: "One bar split into shares, with a key that says each one.",
    props: [TITLE, UNIT, "data*|list|up to five parts"],
    tune: ["data"], keyboard: NONE, motion: "the bar opens from the start",
    sample: (l) => wrap(<ElStacked title={w(l).channels!}
      unit={w(l).visits!} data={series(l, ["search", "social", "email",
        "referral", "direct"], [46, 28, 12, 8, 6])} />) },
  { id: "line-chart", name: "Line chart", family: "line-charts",
    mood: ["precise", "calm"],
    summary: "A line over equal steps with a dot on each reading.",
    props: [TITLE, UNIT, DATA], tune: ["data", "unit"], keyboard: NONE,
    motion: "the line draws itself; whole when reduced",
    sample: (l) => wrap(<ElLine title={w(l).enqTrend!}
      unit={w(l).enquiries!} data={months(l, [32, 41, 38, 57, 64,
        72])} />) },
  { id: "area-chart", name: "Area chart", family: "area-charts",
    mood: ["calm", "editorial"],
    summary: "The line filled to the floor, a dashed goal across it.",
    props: [TITLE, UNIT, "goal*|number|the target line",
      "goalText*|string|names the goal", DATA],
    tune: ["data", "goal"], keyboard: NONE,
    motion: "the fill fades in behind the line",
    sample: (l) => wrap(<ElArea title={w(l).enqTrend!} unit={w(l).enquiries!}
      goal={60} goalText={w(l).goalNote!} data={months(l, [32, 41, 38, 57,
        64, 72])} />) },
  { id: "stat-spark", name: "Stat with sparkline", family: "sparklines",
    mood: ["bold", "quiet"],
    summary: "A figure, how it moved, and a small line behind it.",
    props: [TITLE, UNIT, "move*|string|words after the percentage", DATA],
    tune: ["data"], keyboard: NONE, motion: "the small line draws itself",
    sample: (l) => wrap(<ElSpark title={w(l).bookings!} unit={w(l).bookings!}
      move={w(l).moved!} data={months(l, [14, 18, 17, 22, 25, 31])} />) },
  { id: "donut-chart", name: "Donut chart", family: "donut-charts",
    mood: ["playful", "calm"],
    summary: "A ring of shares, the total inside and each share in a key.",
    props: [TITLE, UNIT, "total*|string|the word under the total",
      "data*|list|up to five parts"],
    tune: ["data"], keyboard: NONE, motion: "slices fade in together",
    sample: (l) => wrap(<ElDonut title={w(l).channels!} unit={w(l).visits!}
      total={w(l).total!} data={series(l, ["search", "social", "email",
        "referral", "direct"], [460, 280, 120, 80, 60])} />) },
  { id: "half-gauge", name: "Half gauge", family: "gauges",
    mood: ["bold", "precise"],
    summary: "A half ring for one measure against its top, figure inside.",
    props: [TITLE, UNIT, "value*|number|the reading",
      "top*|number|the most it can be", "low*|string|the low end",
      "high*|string|the word before the top"],
    tune: ["value", "top"], keyboard: NONE,
    motion: "the arc draws from the reading start",
    sample: (l) => wrap(<ElGauge title={w(l).gauge!} unit={w(l).points!}
      value={72} top={100} low={w(l).from!} high={w(l).upTo!} />) },
  { id: "heat-grid", name: "Heat grid", family: "heatmaps",
    mood: ["quiet", "editorial"],
    summary: "Days by weeks; the figure sits in each cell, tint helps.",
    props: [TITLE, UNIT, "days*|list|column names", "weeks*|list|row names",
      "grid*|list|the figures, a row to a week"],
    tune: ["grid"], keyboard: NONE, motion: "cells fade in together",
    sample: (l) => wrap(<ElHeat title={w(l).heat!} unit={w(l).enquiries!}
      days={["d1", "d2", "d3", "d4", "d5"].map((k) => w(l)[k]!)}
      weeks={["w1", "w2", "w3", "w4"].map((k) => w(l)[k]!)}
      grid={[[4, 9, 12, 7, 3], [6, 11, 15, 9, 4], [5, 14, 18, 12, 6],
        [8, 13, 21, 10, 5]]} />) },
  { id: "bubble-scatter", name: "Bubble scatter", family: "scatter-charts",
    mood: ["playful", "editorial"],
    summary: "Dots by two measures, their size a third; all in the table.",
    props: [TITLE, "xName*|string|the across measure",
      "yName*|string|the up measure", "sizeName*|string|the size measure",
      "data*|list|label, x, y and size of each dot"],
    tune: ["data"], keyboard: NONE, motion: "dots fade in in turn",
    sample: (l) => wrap(<ElScatter title={w(l).scatter!} xName={w(l).reach!}
      yName={w(l).replies!} sizeName={w(l).size!} data={[
        { label: w(l).s1!, x: 9200, y: 140, size: 60 },
        { label: w(l).s2!, x: 5400, y: 220, size: 90 },
        { label: w(l).s3!, x: 3100, y: 60, size: 20 },
        { label: w(l).s4!, x: 2400, y: 90, size: 35 },
        { label: w(l).s5!, x: 6800, y: 310, size: 45 }]} />) },
  { id: "radar-chart", name: "Radar chart", family: "radar-charts",
    mood: ["precise", "bold"],
    summary: "A shape over five spokes; each spoke is valued in a list.",
    props: [TITLE, UNIT, "top*|number|the most a spoke can be",
      "data*|list|label and value of each spoke"],
    tune: ["data", "top"], keyboard: NONE,
    motion: "the shape fades in",
    sample: (l) => wrap(<ElRadar title={w(l).radar!} unit={w(l).score!}
      top={10} data={["r1", "r2", "r3", "r4", "r5"].map((k, i) => ({
        label: w(l)[k]!, value: [8, 6, 9, 5, 7][i]! }))} />) },
];
