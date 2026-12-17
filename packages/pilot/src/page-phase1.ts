// Phase 1 on the page: where the client stands (28 and 90 days), the
// leaders of its field and their figures, the gap, and the targets by
// tier, each figure with the reading it rests on. For the operator.
// The client's own view is a page of its own, with no leader in it.
import {
  marketingGap, marketingMeasuresOf, marketingSummary,
  type MarketingHandleMeasures,
} from "@payroll/engine/marketing";
import type { RunData } from "./page-data";
import { esc, fig, section } from "./page-html";

type Rec = Record<string, any>;
type Reading = { platform: string; handle: string };
const DAY = 86_400_000;
const day = (t: string) => t.slice(0, 10);
const back = (to: string, n: number) =>
  new Date(Date.parse(`${to}T00:00:00Z`) - n * DAY).toISOString()
    .slice(0, 10);

/** The handle in an address a client gave: its last path piece. */
export const handleOf = (url: string): string => {
  try {
    return new URL(url).pathname.split("/").filter(Boolean).pop()
      ?.replace(/^@/, "").toLowerCase() ?? "";
  } catch { return ""; }
};

/** The client's own accounts, from the links it gave at intake. */
function ownOf(d: RunData): Reading[] {
  const links = d.intake?.socialLinks
    ?? d.decisions?.intake?.socialLinks ?? [];
  return (links as Rec[]).map((l) => ({
    platform: String(l.platform), handle: handleOf(String(l.url)) }))
    .filter((r) => r.handle !== "");
}

const same = (a: Reading, b: Reading) => a.platform === b.platform
  && a.handle === b.handle;

/** The measures of a handle over the days ending on `until`, and the
 * reading they rest on, in words. */
function measured(d: RunData, who: Reading, until: string, days: number) {
  const since = back(until, days - 1);
  const a = d.figures.accounts.filter((x) => same(x as never, who)
    && day(x.readAt) >= since && day(x.readAt) <= until);
  const p = d.figures.posts.filter((x) => same(x as never, who)
    && day(x.postedAt) >= since && day(x.postedAt) <= until);
  const m = marketingMeasuresOf({ since, until }, a as never,
    p as never);
  const reading = `${who.platform}/${who.handle}, ${since} to ${until}: `
    + `${a.length} account readings, ${p.length} posts read`;
  return { m, reading, empty: a.length + p.length === 0 };
}

const num = (v: number | null | undefined, unit = "") => v === null
  || v === undefined ? "not known" : `${Math.round(v * 100) / 100}${unit}`;

function figuresRow(label: string, who: Reading, until: string,
  days: number, d: RunData): string {
  const r = measured(d, who, until, days);
  if (r.empty) return `<tr><td>${esc(label)}</td><td colspan=4 class=n>`
    + `no reading stored (${esc(who.platform)}/${esc(who.handle)})`
    + "</td></tr>";
  const m: MarketingHandleMeasures = r.m;
  return `<tr><td>${esc(label)}</td><td>${num(m.followers)}</td>`
    + `<td>${num(m.postsPerWeek.value)}</td><td>${num(
      m.engagement.median === null ? null : m.engagement.median * 100,
      " %")}${m.engagement.fewerThanFive ? " (fewer than five)" : ""}</td>`
    + `<td class=n>${esc(r.reading)}</td></tr>`;
}

const HEAD = "<tr><th></th><th>Followers</th><th>Posts a week</th>"
  + "<th>Engagement median</th><th>Reading it rests on</th></tr>";

/** The latest day anything was read, or today's date of the records. */
function untilOf(d: RunData): string {
  const days = [...d.figures.accounts.map((x) => day(x.readAt)),
    ...d.figures.posts.map((x) => day(x.readAt))].sort();
  return days.at(-1) ?? "";
}

const NONE = "<p class=n>No public account was read yet.</p>";

function standing(d: RunData, until: string): string {
  if (until === "") return NONE;
  const rows = ownOf(d).flatMap((who) => [28, 90].map((n) =>
    figuresRow(`${who.platform}/${who.handle}, ${n} days`, who, until, n,
      d)));
  return rows.length === 0 ? "<p class=n>The client gave no account.</p>"
    : `<table>${HEAD}${rows.join("")}</table>`;
}

function leaders(d: RunData, until: string): string {
  if (until === "") return NONE;
  const own = ownOf(d);
  const seen = new Map<string, Reading>();
  for (const x of d.figures.accounts) {
    const r = { platform: String(x.platform), handle: String(x.handle) };
    if (!own.some((o) => same(o, r))) seen.set(`${r.platform}/${r.handle}`, r);
  }
  const rows = [...seen.values()].map((w) => figuresRow(
    `${w.platform}/${w.handle}, 90 days`, w, until, 90, d));
  return rows.length === 0 ? "<p class=n>No leader was read.</p>"
    : `<table>${HEAD}${rows.join("")}</table>`;
}

function gap(d: RunData, until: string): string {
  if (until === "") return NONE;
  const own = ownOf(d)[0];
  if (!own) return "<p class=n>No account of the client to compare.</p>";
  const mine = measured(d, own, until, 90).m;
  const lead = [...new Set(d.figures.accounts.filter((x) => !same(
    x as never, own)).map((x) => `${x.platform}/${x.handle}`))];
  const eng = lead.map((k) => {
    const [platform, handle] = k.split("/") as [string, string];
    return measured(d, { platform, handle }, until, 90).m.engagement.median;
  });
  const pw = lead.map((k) => {
    const [platform, handle] = k.split("/") as [string, string];
    return measured(d, { platform, handle }, until, 90).m.postsPerWeek.value;
  });
  const g = (v: number | null, set: (number | null)[], s = 1) =>
    marketingGap(v === null ? null : v * s, marketingSummary(
      set.map((x) => x === null ? null : x * s)));
  const e = g(mine.engagement.median, eng, 100);
  const w = g(mine.postsPerWeek.value, pw);
  return `<p>Engagement median: ${esc(JSON.stringify(e))}</p>`
    + `<p>Posts a week: ${esc(JSON.stringify(w))}</p>`
    + "<p class=n>Gaps are the engine's: the client's measure against "
    + "the leaders' median and best, over the stored readings above.</p>";
}

function rowText(r: Rec): string {
  const s = (x: Rec) => `${fig(x.d30)} / ${fig(x.d60)} / ${fig(x.d90)}`;
  const base = r.baseline.noReading ?? `${fig(r.baseline.value)} (${r.baseline
    .spanDays} days: ${r.baseline.reading})`;
  return `<tr><td>${esc(r.measure)}</td><td>${esc(r.platform)}</td>`
    + `<td>${esc(base)}</td><td>${esc(s(r.low))}</td><td>${esc(s(r.high))}`
    + `</td><td class=n>${esc(r.basis)}</td></tr>`;
}

/** The targets of each tier: rows and what has no basis yet. */
export function targetsBlock(d: RunData): string {
  const t = d.figures.targets;
  if (!t) return "<p class=n>No targets were made yet.</p>";
  return (t.tiers as Rec[]).map((x) => `<div class=card><b>${esc(x.tier)}`
    + `${t.chosen === x.tier ? " (chosen)" : ""}</b><table><tr>`
    + "<th>Measure</th><th>Platform</th><th>Baseline</th><th>Low "
    + "30/60/90</th><th>High 30/60/90</th><th>Basis</th></tr>"
    + `${(x.rows as Rec[]).map(rowText).join("")}</table>`
    + `${((x.noBasisYet ?? []) as Rec[]).map((o) => `<p class=n>${esc(
      o.measure)}: ${esc(o.says)}: ${esc(o.missing)}</p>`).join("")}`
    + "</div>").join("");
}

/** The operator's section. */
export function phaseOneSection(d: RunData): string {
  const until = untilOf(d);
  return section("phase1", "Phase 1: where the client stands, the "
    + "leaders and the targets", "Every figure is the engine's, over "
    + "the stored readings named beside it. Internal: the leaders are "
    + "never shown to the client.", `<h3>Where the client stands</h3>`
    + `${standing(d, until)}<h3>The leaders of its field</h3>`
    + `${leaders(d, until)}<h3>The gap</h3>${gap(d, until)}`
    + `<h3>Targets by tier</h3>${targetsBlock(d)}`);
}

/** The client's own page: where it stands and its targets; no leader,
 * no rival, nothing about whom the agency studied. */
export function clientView(d: RunData, style: string): string {
  const until = untilOf(d);
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>Where you stand</title><style>${style}</style></head><body>`
    + `<main><h1>Where ${esc(d.client)} stands</h1>`
    + `<h2>Your accounts, 28 and 90 days</h2>${standing(d, until)}`
    + `<h2>What we aim at</h2>${targetsBlock(d)}`
    + "<p class=n>Targets are aims with their basis, never promises."
    + "</p></main></body></html>";
}
