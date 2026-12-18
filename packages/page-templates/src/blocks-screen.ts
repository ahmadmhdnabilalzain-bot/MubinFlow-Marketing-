// Phone screens (one frame each) and the design-system sheet.
import type { MarketingBlock, MarketingBlockCtx } from "./types";
import { esc, icon } from "./html";

const TABS = ["home", "box", "card", "user"];

const frame = (c: MarketingBlockCtx, title: string, body: string,
  on: number): string => `<div class="mt-stagebg"><div class="mt-stage">`
  + `<div class="mt-copy mt-hero"><p class="mt-eyebrow">`
  + `${esc(c.t.eyebrow)}</p><h1>${esc(c.t.title)}</h1><p class="mt-lead `
  + `mt-muted">${esc(c.t.lead)}</p><p class="mt-proof mt-muted">`
  + `${esc(c.t.proof)}</p></div><div class="mt-phone"><div class="mt-top">`
  + `<span>${esc(title)}</span>${icon("menu")}</div><div class="mt-scr">`
  + `${body}</div><div class="mt-tab">${c.t.nav.map((n, i) =>
    `<span${i === on ? " aria-current=page" : ""}>${icon(TABS[i]
      ?? "star")}${esc(n)}</span>`).join("")}</div></div></div></div>`;

const card = (a: string, b: string): string =>
  `<div class="mt-card" style="padding:16px"><h3>${esc(a)}</h3>`
  + `<p class="mt-muted">${esc(b)}</p></div>`;

const home = (c: MarketingBlockCtx): string => frame(c, c.t.brand,
  `<h2>${esc(c.t.title)}</h2>${c.t.features.slice(0, 3).map((f) =>
    card(f.title, f.text)).join("")}`, 0);

const book = (c: MarketingBlockCtx): string => frame(c, c.t.cta,
  `<div class="mt-tabs" role="group">${c.t.nav.slice(0, 3).map((n, i) =>
    `<button type="button" aria-pressed="${i === 1}">${esc(n)}</button>`)
    .join("")}</div>${c.t.steps.map((s) => card(s.title, s.text))
    .join("")}<a class="mt-btn pri" href="#">${esc(c.t.cta)}</a>`, 1);

const wallet = (c: MarketingBlockCtx): string => frame(c, c.t.cta2,
  `<div class="mt-card"><span class="mt-muted">${esc(c.t.stats[0]
    ?.label ?? "")}</span><h2>${esc(c.t.plans[1]?.price ?? "")}</h2>`
  + `</div>${c.t.rows.slice(0, 4).map((r) => card(r.name,
    `${r.value} · ${r.delta}`)).join("")}`, 2);

const chat = (c: MarketingBlockCtx): string => frame(c, c.t.brand,
  `<div class="mt-bubble">${esc(c.t.faq[0]?.q ?? "")}</div>`
  + `<div class="mt-bubble me">${esc(c.t.faq[0]?.a ?? "")}</div>`
  + `<div class="mt-bubble">${esc(c.t.faq[1]?.q ?? "")}</div>`
  + `<form class="mt-form" onsubmit="return false"><input `
  + `aria-label="${esc(c.t.form.message)}" placeholder="${
    esc(c.t.form.message)}"></form>`, 1);

const profile = (c: MarketingBlockCtx): string => frame(c, c.t.nav[3]
  ?? "", `<div class="mt-card" style="text-align:center"><h2>`
  + `${esc(c.t.quotes[0]?.name ?? "")}</h2><p class="mt-muted">`
  + `${esc(c.t.quotes[0]?.role ?? "")}</p></div>${c.t.stats.map((s) =>
    card(s.value, s.label)).join("")}`, 3);

const system = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap"><h2>${esc(c.t.brand)}`
  + `</h2><div class="mt-sw" style="margin-block:24px">`
  + `${["--ink", "--paper", "--accent", "--surface"].map((v) =>
    `<i style="background:var(${v})" title="${v}"></i>`).join("")}</div>`
  + `<h1>${esc(c.t.title)}</h1><p class="mt-lead mt-muted">${
    esc(c.t.lead)}</p><div class="mt-acts" style="margin-block:24px">`
  + `<a class="mt-btn pri" href="#">${esc(c.t.cta)}</a>`
  + `<a class="mt-btn" href="#">${esc(c.t.cta2)}</a></div>`
  + `<div class="mt-grid" style="--cols:2">${c.t.features.slice(0, 2)
    .map((f) => card(f.title, f.text)).join("")}</div>`
  + `<form class="mt-form" style="margin-top:24px" `
  + `onsubmit="return false"><label>${esc(c.t.form.name)}<input>`
  + `</label></form></div></section>`;

const B = (id: string, name: string,
  render: MarketingBlock["render"]): MarketingBlock =>
  ({ id, name, controls: [], render });

export const SCREEN_BLOCKS: MarketingBlock[] = [
  B("screen-home", "Screen, home", home),
  B("screen-book", "Screen, booking", book),
  B("screen-wallet", "Screen, wallet", wallet),
  B("screen-chat", "Screen, chat", chat),
  B("screen-profile", "Screen, profile", profile),
  B("system-sheet", "Design-system sheet", system),
];
