// The profile as markdown: what the shop sells by category, stock,
// price bands, offers, channels, colours, with sources and the date.
import type { ClientProfile, Product } from "./types";

const money = (n: number | null, c: string | null) =>
  n === null ? "-" : `${c ?? ""} ${n}`.trim();

const srcOf = (p: Product) => [...new Set(Object.values(p.sources))]
  .join(", ") || "none";

/** Writes the client profile for people and for agents. */
export function profileMarkdown(p: ClientProfile): string {
  const c = p.counts;
  const L: string[] = [`# Client profile: ${p.host}`, "",
    `Read on ${p.readAt.slice(0, 10)} from ${p.url} by ${p.method}.`
    + (p.capped ? " The read stopped at the safety cap." : ""), "",
    "## What the shop sells", "",
    `${c.total} products: ${c.inStock} in stock, ${c.outOfStock} out of `
    + `stock, ${c.preOrder} pre-order, ${c.unknown} unknown. ${c.onSale} `
    + `on sale; ${c.noPrice} with no price found.`, "",
    "| Category | Products | In stock | Out | Pre-order | Prices |",
    "|---|---|---|---|---|---|"];
  for (const r of p.categories) L.push(`| ${r.name} | ${r.count} | `
    + `${r.inStock} | ${r.outOfStock} | ${r.preOrder} | `
    + `${r.min === null ? "-" : `${r.min} to ${r.max}`} |`);
  L.push("", `## Price bands (${p.currency ?? "currency unknown"})`, "");
  for (const b of p.bands) L.push(`- ${b.from} to ${b.to}: ${b.count}`);
  L.push("", "## Current offers", "");
  if (p.offers.length === 0) L.push("None seen.");
  for (const o of p.offers) L.push(`- ${o.kind}: ${o.text} (${o.page})`);
  L.push("", "## Channels", "");
  if (p.social.length === 0) L.push("No social links found.");
  for (const s of p.social) L.push(`- ${s.network}: ${s.url} `
    + `(${s.from}, seen on ${s.page})`);
  L.push("", "## Colours and type", "");
  for (const k of p.brand.colours) L.push(`- ${k.hex}: share `
    + `${k.share}, on ${k.pages} pages`);
  L.push(`- Headings: ${p.brand.headingFont ?? "unknown"}; body: `
    + `${p.brand.bodyFont ?? "unknown"}`);
  L.push("", "## Products and sources", "",
    "| Product | Category | Price | Sale | Stock | Sources |",
    "|---|---|---|---|---|---|");
  for (const x of p.products) L.push(`| [${x.name ?? x.url}](${x.url}) | `
    + `${x.category ?? "-"} | ${money(x.price, x.currency)} | `
    + `${money(x.salePrice, x.currency)} | ${x.availability} | `
    + `${srcOf(x)} |`);
  if (p.notes.length > 0) L.push("", "## Notes", "",
    ...p.notes.map((n) => `- ${n}`));
  return L.join("\n") + "\n";
}
