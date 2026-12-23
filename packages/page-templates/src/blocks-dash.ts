// Dashboard blocks: four layouts over the same shell, drawn in code.
import type { MarketingBlock, MarketingBlockCtx } from "./types";
import { bars, donut, esc, icon, lineChart, series, sparkline }
  from "./html";

const SIDE = ["home", "chart", "box", "card", "user"];
const GLYPH: Record<string, string> = { chart: "clock", box: "box" };

const shell = (c: MarketingBlockCtx, body: string): string =>
  `<div class="mt-dash"><aside class="mt-side"><b style="margin-bottom:`
  + `10px">${esc(c.t.brand)}</b>${c.t.nav.concat(c.t.footer[0]?.head
    ?? "").map((n, i) => `<span class="mt-link"${i === 0
    ? " aria-current=page" : ""}>${icon(GLYPH[SIDE[i] ?? ""]
      ?? SIDE[i] ?? "star")}`
    + `${esc(n)}</span>`).join("")}</aside><main class="mt-main">`
  + `<div style="display:flex;justify-content:space-between;`
  + `align-items:center;flex-wrap:wrap;gap:12px"><h2>${esc(c.t.city)}`
  + `</h2><div class="mt-tabs" role="group">${c.t.nav.slice(0, 3)
    .map((n, i) => `<button type="button" aria-pressed="${i === 0}">`
      + `${esc(n)}</button>`).join("")}</div></div>${body}</main></div>`;

const dir = (d = ""): string => d.startsWith("-") ? "mt-down" : "mt-up";

const kpis = (c: MarketingBlockCtx): string =>
  `<div class="mt-kpis">${c.t.stats.map((s, i) =>
    `<div class="mt-card mt-kpi"><span class="mt-muted">${esc(s.label)}`
    + `</span><b>${esc(s.value)}</b>`
    + `<span class="${dir(c.t.rows[i]?.delta)}">${esc(
      c.t.rows[i]?.delta ?? "")}</span>`
    + `</div>`).join("")}</div>`;

const table = (c: MarketingBlockCtx): string =>
  `<div class="mt-card"><table class="mt-tbl"><tbody>${c.t.rows.map(
    (r, i) => `<tr><td>${esc(r.name)}</td><td><span class="mt-meter" `
      + `style="--w:${88 - i * 14}%"><i></i></span></td>`
      + `<td>${esc(r.value)}</td>`
      + `<td class="${r.delta.startsWith("-") ? "mt-down" : "mt-up"}">`
      + `${esc(r.delta)}</td></tr>`).join("")}</tbody></table></div>`;

const cap = (t: string): string =>
  `<span class="mt-cap mt-muted">${esc(t)}</span>`;

const labels = (c: MarketingBlockCtx): string[] =>
  c.t.rows.map((r) => r.name);

const rowNums = (n: number): number[] =>
  Array.from({ length: n }, (_, i) => 40 + ((i * 37) % 55));

const lab = (c: MarketingBlockCtx, i: number): string =>
  cap(c.t.stats[i]?.label ?? "");

const analytics = (c: MarketingBlockCtx): string => shell(c, kpis(c)
  + `<div class="mt-panels"><div class="mt-card">${lab(c, 0)}`
  + `${sparkline(series(24, 1), 480, 96)}</div><div class="mt-card">`
  + `${lab(c, 1)}${donut(82, c.t.stats[1]?.value ?? "82%")}</div></div>`
  + table(c));

const sales = (c: MarketingBlockCtx): string => shell(c, kpis(c)
  + `<div class="mt-panels"><div class="mt-card">${lab(c, 0)}`
  + `${bars(rowNums(c.t.rows.length), labels(c))}</div>${table(c)}</div>`);

const ops = (c: MarketingBlockCtx): string => shell(c,
  `<div class="mt-panels"><div class="mt-card">${lab(c, 1)}`
  + `${donut(98, c.t.stats[1]?.value ?? "98%")}</div><div class="mt-card">`
  + `${lab(c, 0)}${sparkline(series(16, 3), 320, 96)}</div></div>`
  + `${kpis(c)}${table(c)}`);

const finance = (c: MarketingBlockCtx): string => shell(c,
  `<div class="mt-card mt-head">${lab(c, 1)}<b>${esc(
    c.t.stats[1]?.value ?? "")}</b><span class="mt-up">${esc(
    c.t.rows[0]?.delta ?? "")}</span>${lineChart(series(12, 2),
    c.t.nav.concat(c.t.footer[1]?.links ?? []).slice(0, 6))}</div>`
  + `${kpis(c)}<div class="mt-panels">${table(c)}<div class="mt-card">`
  + `${lab(c, 2)}${bars(rowNums(4), labels(c).slice(0, 4))}</div></div>`);

const B = (id: string, name: string,
  render: MarketingBlock["render"]): MarketingBlock =>
  ({ id, name, controls: [], render });

export const DASH_BLOCKS: MarketingBlock[] = [
  B("dash-analytics", "Dashboard, analytics", analytics),
  B("dash-sales", "Dashboard, sales", sales),
  B("dash-ops", "Dashboard, operations", ops),
  B("dash-finance", "Dashboard, finance", finance),
];
