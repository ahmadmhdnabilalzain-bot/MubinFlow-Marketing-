// The small pieces the page is made of. Every value is escaped; what
// an agent wrote is shown as it wrote it, never changed or tidied.

import { marketingFieldText } from "@payroll/contract";

/** Escapes text for HTML. */
export const esc = (v: unknown): string => String(v ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

/** A fold: a short line open, the detail behind it. */
export const fold = (summary: string, inner: string, open = false) =>
  `<details${open ? " open" : ""}><summary>${esc(summary)}</summary>`
  + `${inner}</details>`;

/** Text exactly as given, in a block. */
export const verbatim = (v: unknown) => `<pre>${esc(typeof v === "string"
  ? v : JSON.stringify(v, null, 2))}</pre>`;

/** A proposal field the client did not give: `{ notSet: "not set" }`. */
const isNotSet = (v: unknown): boolean => typeof v === "object"
  && v !== null && Object.keys(v).length === 1 && "notSet" in v;

/** A record as a list of names and values, nothing left out. */
export function kv(v: unknown): string {
  if (v === null || v === undefined) return "<span class=n>none</span>";
  if (Array.isArray(v)) {
    return v.length === 0 ? "<span class=n>none</span>"
      : `<ol>${v.map((x) => `<li>${kv(x)}</li>`).join("")}</ol>`;
  }
  if (isNotSet(v)) {
    return `<span class=n>${esc(marketingFieldText(v))}</span>`;
  }
  if (typeof v === "object") {
    return `<dl>${Object.entries(v).map(([k, x]) =>
      `<dt>${esc(k)}</dt><dd>${kv(x)}</dd>`).join("")}</dl>`;
  }
  return `<span class=t>${esc(v)}</span>`;
}

/** A section of the page. */
export const section = (id: string, title: string, intro: string,
  inner: string) => `<section id="${id}"><h2>${esc(title)}</h2>`
  + `<p class=intro>${esc(intro)}</p>${inner}</section>`;

/** Money as the product keeps it: millionths of a dollar. */
/** A figure for a reader: grouped, two places at most, never a raw
 * float such as 4816.000000000001. */
export const fig = (v: unknown): string => typeof v === "number"
  && Number.isFinite(v) ? new Intl.NumberFormat("en-GB",
    { maximumFractionDigits: 2 }).format(v) : String(v ?? "");

export const usd = (micros: number) =>
  `USD ${(micros / 1e6).toFixed(4)}`;

/** The style: plain, readable, no scripts. */
export const STYLE = `
:root{--bg:#fbfaf7;--fg:#1d1d1b;--mut:#66645e;--line:#dedbd2;
--card:#fff;--acc:#1f5f5b}
@media(prefers-color-scheme:dark){:root{--bg:#161614;--fg:#ecebe6;
--mut:#a09d94;--line:#34332f;--card:#1e1e1b;--acc:#7cc3bd}}
body{margin:0;background:var(--bg);color:var(--fg);
font:16px/1.55 system-ui,sans-serif}
main{max-width:60rem;margin:0 auto;padding:1rem 16px 4rem}
h1{font-size:1.6rem}h2{margin-top:2.5rem;border-bottom:1px solid var(--line)}
.intro,.n{color:var(--mut)}
.card{background:var(--card);border:1px solid var(--line);
border-radius:6px;padding:.6rem 1rem;margin:.8rem 0}
summary{cursor:pointer;color:var(--acc)}
pre{white-space:pre-wrap;word-break:break-word;background:var(--bg);
border:1px solid var(--line);padding:.5rem;font-size:.82rem}
dl{margin:.2rem 0}dt{font-weight:600;font-size:.85rem}
dd{margin:0 0 .3rem 1rem}ol{margin:0;padding-left:1.2rem}
.tag{display:inline-block;border:1px solid var(--line);border-radius:3px;
padding:0 .4rem;font-size:.8rem;margin-right:.3rem}
.bad{color:#b3261e}img{max-width:100%;height:auto;border:1px solid var(--line)}
nav a{margin-right:1rem}table{border-collapse:collapse}
td,th{border:1px solid var(--line);padding:.2rem .6rem;text-align:left}`;
