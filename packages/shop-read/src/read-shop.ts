// readShop: the client's website in full, into one ClientProfile.
import { repeating } from "./brand";
import { viaCrawl, viaSitemap, type Pages } from "./crawl";
import { type LiveOptions, liveFetcher } from "./fetcher";
import { dedupe, pageOffers, saleOffers } from "./offers";
import { bands, categories, counts } from "./profile";
import { readShopify, type Catalogue } from "./shopify";
import { socialOf, uniqueSocial } from "./social";
import { readWoo } from "./woo";
import { MAX_PAGES, type BrandReader, type BrandTokens,
  type ClientProfile, type Fetcher, type Method, type Offer, type Product,
  type SocialLink } from "./types";

export type ShopOptions = LiveOptions & {
  fetcher?: Fetcher; brand?: BrandReader; now?: () => Date;
  pageLimit?: number;
};

type Found = { method: Method; products: Product[]; capped: boolean;
  pages: string[]; notes: string[] };

async function catalogue(f: Fetcher, origin: string, o: ShopOptions):
  Promise<Found> {
  const wrap = (m: Method, c: Catalogue | null): Found | null =>
    c === null ? null : { method: m, products: c.products,
      capped: c.capped, pages: [], notes: [`catalogue from ${m}`] };
  const direct = wrap("shopify-json", await readShopify(f, origin))
    ?? wrap("woocommerce-api", await readWoo(f, origin));
  if (direct !== null) return direct;
  const limit = o.pageLimit ?? MAX_PAGES;
  const sm: Pages | null = await viaSitemap(f, origin, o, limit);
  if (sm !== null && sm.products.length > 0) {
    return { method: "sitemap", products: sm.products,
      capped: sm.capped, pages: sm.visited, notes: sm.notes };
  }
  const cr = await viaCrawl(f, origin, limit);
  return { method: "crawl", products: cr.products, capped: cr.capped,
    pages: cr.visited, notes: [...(sm?.notes ?? []), ...cr.notes] };
}

async function pagesOf(f: Fetcher, urls: string[]) {
  const out: { url: string; html: string }[] = [];
  for (const u of urls) {
    const g = await f.get(u);
    if (g !== null && g.status < 300) out.push({ url: g.finalUrl,
      html: g.body });
  }
  return out;
}

function currencyOfShop(html: string, ps: Product[]): string | null {
  const seen = ps.find((p) => p.currency !== null)?.currency;
  if (seen) return seen;
  const m = html.match(/Shopify\.currency\s*=\s*\{[^}]*"active":"([A-Z]{3})"/)
    ?? html.match(/property=["']og:price:currency["'] content=["']([A-Z]{3})/)
    ?? html.match(/"priceCurrency"\s*:\s*"([A-Z]{3})"/);
  return m?.[1] ?? null;
}

async function brandOf(r: BrandReader | undefined, urls: string[],
  notes: string[]) {
  if (r === undefined) { notes.push("brand: no reader given"); return {
    colours: [], headingFont: null, bodyFont: null, pages: [] }; }
  const reads: BrandTokens[] = [];
  const pages: string[] = [];
  for (const u of urls) {
    const t = await r.read(u).catch(() => null);
    if (t !== null) { reads.push(t); pages.push(u); }
  }
  if (reads.length < 2) notes.push("brand: fewer than two pages read, "
    + "so colours that repeat could not be told");
  return { ...repeating(reads), pages };
}

/** Reads the whole shop. `url` is the home page. */
export async function readShop(url: string, o: ShopOptions = {}):
  Promise<ClientProfile> {
  const f = o.fetcher ?? liveFetcher(o);
  const home = new URL(url);
  const origin = home.origin;
  const found = await catalogue(f, origin, o);
  const products = found.products;
  const sample = products.slice(0, 2).map((p) => p.url);
  const [h, ...rest] = await pagesOf(f, [`${origin}/`, ...sample]);
  const notes = [...found.notes];
  if (h === undefined) notes.push("home page could not be read");
  const pages = h === undefined ? rest : [h, ...rest];
  const cur = currencyOfShop(h?.html ?? "", products);
  for (const p of products) {
    if (p.currency === null && cur !== null && p.price !== null) {
      p.currency = cur; p.sources.currency = "page-text";
    }
  }
  const offers: Offer[] = dedupe([...pages.flatMap((x) =>
    pageOffers(x.html, x.url)), ...saleOffers(products)]);
  const social: SocialLink[] = uniqueSocial(pages.flatMap((x) =>
    socialOf(x.html, x.url)));
  if (found.capped) notes.push(`the read is partial: a page failed or `
    + `the safety cap of ${o.pageLimit ?? MAX_PAGES} pages was reached`);
  const brand = await brandOf(o.brand, [`${origin}/`, ...sample], notes);
  return { url, host: home.hostname,
    readAt: (o.now?.() ?? new Date()).toISOString(), method: found.method,
    capped: found.capped, counts: counts(products), currency: cur,
    categories: categories(products), bands: bands(products), products,
    offers, social, brand, notes };
}
