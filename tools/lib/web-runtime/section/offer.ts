// price-table, testimonials and compare-table. The words and figures are
// the client's own on file (checked at build); these only lay them out.
import type { Adapter } from "../core";
import { behind, FOCUS, INK, styled, buttons, styleOnce, unwrap, wrap }
  from "./dom";

const grid = "display:grid;gap:16px;grid-template-columns:repeat(auto-fit,"
  + "minmax(min(240px,100%),1fr))";
const card = `padding:24px;border:1px solid ${INK};border-radius:16px;`
  + "margin:0";

const P = "[data-mf-prices]";
export const priceTable: Adapter = styled("prices", "data-mf-prices",
  `${P} ul{list-style:none;margin:0;padding:0;${grid}}`
  + `${P} [data-plan]{${card};display:flex;flex-direction:column;gap:8px}`
  + `${P} h3{margin:0}${P} [data-price]{margin:0;font-size:32px;`
  + `font-weight:700;line-height:1.3}` + buttons(`${P} [data-plan]>a`)
  + `${P} [data-plan]>a{margin-block-start:auto}`);

const T = "[data-mf-quotes]";
export const testimonialCards: Adapter = styled("quotes", "data-mf-quotes",
  `${T}{${grid}}${T}>:is(h2,h3,h4){grid-column:1/-1;margin:0}`
  + `${T} figure{${card};display:flex;flex-direction:column;`
  + `justify-content:space-between;gap:16px}${T} blockquote{margin:0;`
  + `font-size:20px;line-height:1.6}${T} figcaption{font-weight:600}`
  + `${T} cite{font-style:normal}`);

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
