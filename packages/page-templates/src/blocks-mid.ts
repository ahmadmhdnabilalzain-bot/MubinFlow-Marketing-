// Body blocks: features, bento, quotes, pricing, steps, faq, contact,
// call to action and footers.
import type { MarketingBlock, MarketingBlockCtx } from "./types";
import { ICON_ORDER, esc, icon } from "./html";
import { SAMPLE_LABEL, isSampleQuote } from "./sample-quotes";

const COLS: MarketingBlock["controls"] = [{ kind: "range", key: "columns",
  label: "Columns", min: 2, max: 4, step: 1, default: 3 }];

const cols = (c: MarketingBlockCtx): number =>
  typeof c.s["columns"] === "number" ? c.s["columns"] : 3;

const feature = (f: { title: string; text: string }, i: number,
  pic = false): string =>
  `<article class="mt-card mt-rise${pic ? " pic" : ""}">`
  + `${icon(ICON_ORDER[i % 8] ?? "star")}`
  + `<h3>${esc(f.title)}</h3><p class="mt-muted">${esc(f.text)}</p>`
  + `</article>`;

const features = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec" id="${esc(c.t.nav[0] ?? "a")}"><div `
  + `class="mt-wrap"><h2>${esc(c.h.features)}</h2><div class="mt-grid" `
  + `style="--cols:${cols(c)}">`
  + `${c.t.features.map((f, i) => feature(f, i)).join("")}`
  + `</div></div></section>`;

const bento = (six: boolean) => (c: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap"><h2>${esc(c.h.bento)}`
  + `</h2><div class="mt-bento${six ? " six" : ""}">`
  + `${c.t.features.slice(0, six ? 6 : 4).map((f, i) =>
    feature(f, i, i === 0 && c.art)).join("")}`
  + `</div></div></section>`;

const initials = (n: string): string => n.replace(/\./g, "")
  .split(/\s+/).slice(0, 2).map((w) => [...w][0] ?? "").join("");

type Quote = { text: string; name: string; role: string };

/** Stars for the client's own quote; a sample one says what it is. */
const mark = (sample: boolean, c: MarketingBlockCtx): string => sample
  ? `<span class="mt-muted mt-sample">${esc(SAMPLE_LABEL[c.lang])}</span>`
  : `<span class="mt-stars" aria-label="5 / 5">\u2605\u2605`
    + `\u2605\u2605\u2605</span>`;

const quote = (c: MarketingBlockCtx, q: Quote, i = 1,
  big = false): string => {
  const sample = isSampleQuote(q.text);
  return `<figure class="mt-card mt-rise mt-quote${big ? " big" : ""}" `
    + `style="margin:0"${sample ? ` data-sample="testimonial"` : ""}>`
    + `<span class="mt-mark" aria-hidden="true">\u201c</span>`
    + `${mark(sample, c)}<blockquote class="mt-q" style="margin:0">`
    + `${esc(q.text)}</blockquote><figcaption class="mt-who">`
    + `<span class="mt-av" aria-hidden="true">${esc(initials(q.name))}`
    + `</span><span><b>${esc(q.name)}</b><br><span class="mt-muted">`
    + `${esc(q.role)}</span></span></figcaption></figure>`;
};

const wall = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap"><h2>${esc(c.h.quotes)}`
  + `</h2><div class="mt-wall">`
  + `${c.t.quotes.map((q, i) => quote(c, q, i, i === 0)).join("")}`
  + `</div></div></section>`;

const single = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap" style="max-width:760px">`
  + `${quote(c, c.t.quotes[0] ?? { text: "", name: "", role: "" }, 0, true)}`
  + `</div></section>`;

type Plan = MarketingBlockCtx["t"]["plans"][0];

const price = (hot: number, cta: string) => (p: Plan,
  i: number): string => `<article class="mt-card mt-price mt-rise${
  i === hot ? " hot" : ""}"><h3>${esc(p.name)}</h3><strong>`
  + `${esc(p.price)}</strong><span class="mt-muted">${esc(p.note)}`
  + `</span><ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}`
  + `</ul><a class="mt-btn${i === hot ? " pri" : ""}" href="#contact">`
  + `${esc(cta)}</a></article>`;

const pricing = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec" id="pricing"><div class="mt-wrap"><h2>`
  + `${esc(c.h.pricing)}</h2><div class="mt-grid" style="--cols:${
    Math.min(3, c.t.plans.length)}">`
  + `${c.t.plans.map(price(1, c.t.cta)).join("")}</div></div></section>`;

const steps = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap"><h2>${esc(c.h.steps)}`
  + `</h2><div class="mt-steps">`
  + `${c.t.steps.map((s) => `<article class="mt-card mt-rise"><h3>`
    + `${esc(s.title)}</h3><p class="mt-muted">${esc(s.text)}</p>`
    + `</article>`).join("")}</div></div></section>`;

const faq = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap mt-faq" `
  + `style="max-width:760px"><h2>${esc(c.h.faq)}</h2>${c.t.faq.map((f, i) =>
    `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary>`
    + `<p class="mt-muted">${esc(f.a)}</p></details>`).join("")}`
  + `</div></section>`;

const contact = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec" id="contact"><div class="mt-wrap mt-contact">`
  + `<div><h2>${esc(c.t.cta)}</h2><p class="mt-muted" style="margin-top:`
  + `12px">${esc(c.t.lead)}</p><ul class="mt-tick">${c.t.features
    .slice(0, 3).map((f) => `<li>${esc(f.title)}</li>`).join("")}</ul>`
  + `</div><form class="mt-form" `
  + `onsubmit="return false"><label>${esc(c.t.form.name)}<input `
  + `name="name" autocomplete="name"></label><label>`
  + `${esc(c.t.form.email)}<input name="email" type="email" `
  + `autocomplete="email"></label><label>${esc(c.t.form.message)}`
  + `<textarea name="message" rows="4"></textarea></label><button `
  + `class="mt-btn pri" type="submit">${esc(c.t.form.send)}</button>`
  + `</form></div></section>`;

const cta = (c: MarketingBlockCtx): string =>
  `<section class="mt-sec"><div class="mt-wrap"><div class="mt-cta">`
  + `<h2>${esc(c.t.title)}</h2><a class="mt-btn" href="#contact">`
  + `${esc(c.t.cta)}</a></div></div></section>`;

const footer = (c: MarketingBlockCtx): string =>
  `<footer class="mt-foot"><div class="mt-wrap"><div><b>${
    esc(c.t.brand)}</b><p style="opacity:.75;margin-top:8px">`
  + `${esc(c.t.city)}</p></div>${c.t.footer.map((f) =>
    `<div><b>${esc(f.head)}</b>${f.links.map((l) =>
      `<a href="#">${esc(l)}</a>`).join("")}</div>`).join("")}</div>`
  + `<div class="mt-wrap"><small>${esc(c.t.proof)}`
  + `</small></div></footer>`;

const footerMin = (c: MarketingBlockCtx): string =>
  `<footer class="mt-foot min"><div class="mt-wrap"><b>${
    esc(c.t.brand)}</b><span>${c.t.footer[2]?.links.map(esc)
    .join(" · ") ?? ""}</span></div></footer>`;

const B = (id: string, name: string, render: MarketingBlock["render"],
  controls: MarketingBlock["controls"] = []): MarketingBlock =>
  ({ id, name, controls, render });

export const MID_BLOCKS: MarketingBlock[] = [
  B("features", "Feature grid", features, COLS),
  B("bento-4", "Bento grid, four", bento(false)),
  B("bento-6", "Bento grid, six", bento(true)),
  B("quotes-wall", "Testimonial wall", wall),
  B("quote-single", "Single testimonial", single),
  B("pricing", "Pricing cards", pricing),
  B("steps", "Numbered steps", steps),
  B("faq", "Questions", faq),
  B("contact", "Contact form", contact),
  B("cta", "Call to action band", cta),
  B("footer", "Footer, columns", footer),
  B("footer-min", "Footer, minimal", footerMin),
];
