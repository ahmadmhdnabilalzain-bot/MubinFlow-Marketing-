// Small helpers shared by the page builders.
const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => MAP[c]);

/** A headline as masked words, for the reveal. The words are
 * aria-hidden; the parent carries the full text (G20). */
export function words(text) {
  return esc(text)
    .split(" ")
    .map((w, i) => `<span class="w" style="--i:${i}" aria-hidden="true">`
      + `<span class="wi">${w}</span></span>`)
    .join(" ");
}

/** Latin product names inside Arabic text keep their own direction. */
export const isolate = (text) =>
  esc(text).replace(/(MubinFlow|QuotesDone Technologies|SEO|GEO)/g,
    '<bdi lang="en">$1</bdi>');

export const attr = (o) => Object.entries(o)
  .filter(([, v]) => v !== false && v != null)
  .map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`)).join(" ");
