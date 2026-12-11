// Step 1 to step 2: what the shop read gives the rival search, and
// what the study may call a topic. Nothing here is typed by hand.
import type { ClientBrief } from "@payroll/marketing-rival-find";
import type { ClientProfile } from "@payroll/marketing-shop-read";

const MAX_TOPICS = 6;

/** Categories that sell something: named, with a price somewhere. */
export function categoryNames(p: ClientProfile): string[] {
  return p.categories
    .filter((c) => c.name !== "Uncategorised" && c.min !== null)
    .map((c) => c.name);
}

/** The words of the products on the shelf, in stock first. */
function productWords(p: ClientProfile): string[] {
  const shelf = [...p.products].sort((a, b) =>
    Number(b.availability === "in-stock")
    - Number(a.availability === "in-stock"));
  const names = shelf.filter((x) => x.price !== null && x.name)
    .map((x) => x.name!.toLowerCase());
  return [...new Set(names)].slice(0, 5);
}

export function clientBrief(p: ClientProfile, name?: string): ClientBrief {
  return { name: name ?? p.host, host: p.host, country: "AE",
    categories: categoryNames(p), productWords: productWords(p) };
}

/** Topics the client's account may leave unused. */
export function topicsOf(p: ClientProfile): string[] {
  return categoryNames(p).slice(0, MAX_TOPICS);
}

/** Instagram handle the shop itself links to, if any. */
export function shopHandle(p: ClientProfile): string | null {
  const l = p.social.find((s) => s.network === "instagram");
  if (!l) return null;
  const m = /instagram\.com\/([A-Za-z0-9._]+)/.exec(l.url);
  return m?.[1]?.toLowerCase() ?? null;
}
