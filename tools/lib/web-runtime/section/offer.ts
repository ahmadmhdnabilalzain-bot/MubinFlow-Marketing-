// price-table, testimonials and compare-table. The words and figures are
// the client's own on file (checked at build); these only lay them out.
import type { Adapter } from "../core";
import { behind, FOCUS, INK, styled, buttons, styleOnce, unwrap, wrap }
  from "./dom";

// never a row of equal boxes: the first leads, large and boxed; the rest
// are lighter lines under it, at two different widths
const row = "display:flex;flex-wrap:wrap;gap:24px";
const lead = `flex:1 0 100%;box-sizing:border-box;padding:32px;margin:0;`
  + `border:1px solid ${INK};border-radius:16px`;
const rest = `box-sizing:border-box;padding:16px 0;margin:0;`
  + `border-block-start:1px solid ${INK}`;

const P = "[data-mf-prices]";
export const priceTable: Adapter = styled("prices", "data-mf-prices",
  `${P} ul{list-style:none;margin:0;padding:0;${row}}`
  + `${P} [data-plan]{${rest};flex:3 1 260px;display:flex;`
  + `flex-direction:column;gap:8px}`
  + `${P} [data-plan]:nth-child(odd){flex:2 1 200px}`
  + `${P} [data-plan]:first-child{${lead}}`
  + `${P} h3{margin:0}${P} [data-price]{margin:0;font-size:24px;`
  + `font-weight:700;line-height:1.3}`
  + `${P} [data-plan]:first-child [data-price]{font-size:44px}`
  + buttons(`${P} [data-plan]>a`)
  + `${P} [data-plan]>a{margin-block-start:auto}`);

const T = "[data-mf-quotes]";
export const testimonialCards: Adapter = styled("quotes", "data-mf-quotes",
  `${T}{${row}}${T}>:is(h2,h3,h4){flex:1 0 100%;margin:0}`
  + `${T} figure{${rest};flex:3 1 280px;display:flex;`
  + `flex-direction:column;gap:12px}`
  + `${T} figure:nth-of-type(odd){flex:2 1 220px}`
  + `${T} figure:first-of-type{${lead}}`
  + `${T} blockquote{margin:0;font-size:18px;line-height:1.6}`
  + `${T} figure:first-of-type blockquote{font-size:28px}`
  + `${T} figcaption{font-weight:600}${T} cite{font-style:normal}`);

const C = "[data-mf-table]";
const TABLE = `${C}{overflow-x:auto}${C}:focus-visible{${FOCUS}}`
  + `${C} table{border-collapse:collapse;inline-size:100%;`
  + `min-inline-size:560px}${C} caption{text-align:start;font-weight:700;`
  + `padding:0 0 16px}${C} :is(th,td){padding:16px;text-align:start;`
  + `vertical-align:top;border-block-end:1px solid ${INK}}`
  + `${C} tbody th{position:sticky;inset-inline-start:0;`
  + "background:var(--mf-table-bg);z-index:1}";

export const compareTable: Adapter = (host) => {
  styleOnce("table", TABLE);
  const bg = behind(host);
  const box = wrap(host, "data-mf-table");
  box.style.setProperty("--mf-table-bg", bg);
  box.setAttribute("role", "region");
  box.setAttribute("tabindex", "0");
  const caption = box.querySelector("caption")?.textContent?.trim();
  if (caption) box.setAttribute("aria-label", caption);
  return { dispose: () => unwrap(box) };
};
