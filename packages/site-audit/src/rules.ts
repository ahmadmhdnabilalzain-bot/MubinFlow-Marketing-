// The findings the audit can make: how much each matters, which agent
// pack owns the fix, and what to do. `Bag` collects the evidence.
import type { Evidence, Finding, Level, Owner } from "./types";

type Meta = [Level, Owner, string, string];
const SEO: Owner = "seo-specialist";
const WEB: Owner = "web-developer";
const CRO: Owner = "cro-specialist";
const ARB: Owner = "arabic-editor";

export const RULES: Record<string, Meta> = {
  "home-unreachable": ["high", WEB, "The home page could not be read",
    "Restore the home page; nothing else can be judged until it loads."],
  "page-error": ["high", WEB, "Pages that return an error",
    "Restore each page, or redirect it to the page that replaced it."],
  "broken-link": ["medium", WEB, "Internal links that lead nowhere",
    "Fix or remove each link, or redirect the old address."],
  "redirect-chain": ["medium", SEO, "Redirect chains of two or more hops",
    "Link straight to the final address; make old addresses redirect once."],
  "redirect-loop": ["high", SEO, "Redirects that loop forever",
    "Break the loop: each old address must end at one live page."],
  "redirect-temporary": ["low", SEO, "Temporary redirects (302, 303, 307)",
    "Use a 301 or 308 where the move is permanent."],
  "soft-404": ["medium", SEO, "Missing pages that answer 200",
    "Return a real 404 or 410, or restore or redirect the page."],
  "soft-404-probe": ["high", SEO, "Any address answers 200",
    "Make unknown addresses return 404; the server hides every error."],
  "orphan-page": ["medium", SEO, "Pages in the sitemap no page links to",
    "Link to each from a page that fits, or drop it from the sitemap."],
  "no-https-redirect": ["high", SEO, "The http address does not move to https",
    "Redirect every http address to its https twin with a 301."],
  "robots-blocks-all": ["high", SEO, "robots.txt blocks every crawler",
    "Remove the blanket Disallow unless the site is meant to be hidden."],
  "robots-unreachable": ["medium", SEO, "robots.txt could not be read",
    "Make /robots.txt answer 200 or 404; a server error bars crawlers."],
  "robots-missing": ["low", SEO, "No robots.txt",
    "Add a robots.txt that names the sitemap."],
  "sitemap-missing": ["medium", SEO, "No sitemap found",
    "Publish /sitemap.xml and name it in robots.txt."],
  "sitemap-problems": ["low", SEO, "The sitemap has faults",
    "Fix the entries named so the sitemap follows the protocol."],
  "sitemap-bad-urls": ["medium", SEO, "Sitemap pages that fail or move",
    "List only live, final, indexable addresses in the sitemap."],
  "title-missing": ["high", SEO, "Pages with no title",
    "Give every page a unique title that names what it is."],
  "title-length": ["low", SEO, "Titles too short or too long",
    "Keep titles between about 20 and 65 characters."],
  "title-duplicate": ["medium", SEO, "Pages that share a title",
    "Write a distinct title for each page."],
  "desc-missing": ["medium", SEO, "Pages with no meta description",
    "Write a description of about 70 to 160 characters for each page."],
  "desc-length": ["low", SEO, "Descriptions too short or too long",
    "Keep descriptions between about 70 and 160 characters."],
  "desc-duplicate": ["low", SEO, "Pages that share a description",
    "Write a distinct description for each page."],
  "h1-missing": ["medium", SEO, "Pages with no h1",
    "Give each page one h1 that states its subject."],
  "h1-multiple": ["low", SEO, "Pages with more than one h1",
    "Keep one h1 per page; use h2 and below for the rest."],
  "canonical-missing": ["medium", SEO, "Pages with no canonical link",
    "Add a self-referencing canonical link to each page."],
  "canonical-offsite": ["medium", SEO, "Canonical points to another site",
    "Point the canonical at this site unless the page is a copy."],
  "canonical-elsewhere": ["low", SEO, "Canonical points to another page",
    "Check that each of these pages is meant to defer to its canonical."],
  "noindex-home": ["high", SEO, "The home page tells search engines to skip it",
    "Remove noindex from the home page."],
  "noindex": ["medium", SEO, "Pages that tell search engines to skip them",
    "Remove noindex from pages that should be found."],
  "no-structured-data": ["medium", SEO, "No structured data on the home page",
    "Add JSON-LD (Organization or LocalBusiness) to the home page."],
  "jsonld-invalid": ["high", SEO, "Structured data that does not parse",
    "Fix the JSON so the block can be read."],
  "jsonld-issues": ["low", SEO, "Structured data missing required fields",
    "Add the fields named for each type."],
  "hreflang-missing": ["medium", SEO, "Arabic and English pages not tied",
    "Add hreflang links between each English page and its Arabic twin."],
  "hreflang-faults": ["medium", SEO, "hreflang links with faults",
    "Each version must list itself and all others, with full addresses."],
  "hreflang-no-return": ["medium", SEO, "hreflang with no link back",
    "Make each language version link back to the page that links to it."],
  "hreflang-language-code": ["medium", SEO, "hreflang codes that are wrong",
    "Use a two-letter language, then an optional region: en, ar-AE."],
  "hreflang-no-x-default": ["low", SEO, "English and Arabic with no x-default",
    "Add an x-default alternate naming the page for everyone else."],
  "hreflang-lang-mismatch": ["medium", SEO, "hreflang says one language, "
    + "the page another", "Make the html lang match the hreflang code."],
  "viewport-missing": ["medium", WEB, "Pages with no viewport meta",
    "Add <meta name=\"viewport\" content=\"width=device-width, "
    + "initial-scale=1\">."],
  "lang-missing": ["medium", WEB, "Pages with no lang on the html element",
    "Set lang on html (en or ar) on every page."],
  "mixed-content-active": ["high", WEB, "Scripts or styles loaded over http",
    "Load every script, style and frame over https."],
  "mixed-content": ["medium", WEB, "Images or media loaded over http",
    "Load every image and media file over https."],
  "image-alt-missing": ["medium", SEO, "Images with no alt attribute",
    "Describe each meaningful image; use alt=\"\" for pure decoration."],
  "image-no-size": ["low", WEB, "Images with no width and height",
    "Set width and height so the page does not jump as images load."],
  "image-heavy": ["medium", WEB, "Images over 300 KB",
    "Resize and compress; serve WebP or AVIF."],
  "image-broken": ["medium", WEB, "Images that do not load",
    "Fix or remove each image address."],
  "no-contact-route": ["medium", CRO, "No way to get in touch on home",
    "Put a phone number, WhatsApp link, email or form on the home page."],
  "cro-cta-missing": ["medium", CRO, "No call to action found",
    "Add one clear action (book, call, order, WhatsApp) near the top."],
  "cro-cta-below-fold": ["medium", CRO,
    "The first call to action comes late in the page",
    "Move one clear action into the first screen (a markup-order "
    + "estimate, not a layout measure)."],
  "cro-form-long": ["low", CRO, "Forms that ask for many fields",
    "Ask only for what a reply needs (a name and one contact route); "
    + "collect the rest after the first reply."],
  "cro-no-trust-marks": ["low", CRO, "No trust marks on the home page",
    "Show proof the client really holds: reviews, a licence number, "
    + "a guarantee, years or clients served."],
  "engine-raw-html-thin": ["medium", SEO,
    "Pages that are nearly empty without script",
    "Put the main text in the HTML itself; other search engines may "
    + "not run script."],
  "engine-bing-tag-missing": ["low", SEO,
    "No Bing Webmaster Tools tag on the home page",
    "If the site is not yet verified in Bing, add the msvalidate.01 tag "
    + "(verification by file or DNS, which this audit cannot see, "
    + "also counts)."],
  "engine-video-no-markup": ["low", SEO,
    "Pages with a video and no VideoObject markup",
    "Add VideoObject JSON-LD (name, description, thumbnail, upload "
    + "date) so video search can read the page."],
  "store-no-product-schema": ["medium", SEO,
    "Product pages with no Product markup",
    "Add Product JSON-LD with an offer (price, AED, availability) that "
    + "matches the page."],
  "store-offer-incomplete": ["medium", SEO,
    "Product markup missing its offer, price, currency or stock status",
    "Give each Product an offer with price, priceCurrency and "
    + "availability."],
  "store-currency-not-aed": ["low", SEO,
    "Product markup priced in a currency other than AED",
    "Check the currency: a store selling in the UAE names AED."],
  "store-price-mismatch": ["high", SEO,
    "Price in the markup is not the price shown on the page",
    "Make the markup read the same price the shopper sees."],
  "lcp-slow": ["medium", WEB, "Slow Largest Contentful Paint on a phone",
    "Find what is largest above the fold and make it load first."],
  "cls-high": ["medium", WEB, "Layout shifts while loading",
    "Reserve space for images, fonts and banners before they load."],
  "inp-slow": ["medium", WEB, "Slow response to taps and clicks",
    "Break up long scripts; defer what is not needed at first paint."],
  "page-heavy": ["medium", WEB, "Heavy pages",
    "Cut what is loaded: images, scripts, fonts and video."],
  "fps-low": ["low", WEB, "Choppy scrolling",
    "Look for heavy effects and large paints (software rendering here)."],
  "console-errors": ["low", WEB, "Script errors in the console",
    "Fix the errors named."],
  "phone-overflow": ["medium", WEB, "The phone page scrolls sideways",
    "Find the element wider than the screen and constrain it."],
  "browser-failed": ["medium", WEB, "A page could not be measured",
    "Check the page loads for a visitor with scripts on."],
  "arabic-missing": ["medium", ARB, "No Arabic pages found",
    "Plan Arabic pages for the main journeys; have a person write them."],
  "arabic-unlinked": ["medium", ARB, "Arabic pages exist but are not linked",
    "Add a visible language switch on every page to its twin."],
  "arabic-lang": ["medium", WEB, "Arabic pages not marked lang=ar",
    "Set lang=\"ar\" on the html element of Arabic pages."],
  "arabic-dir": ["high", WEB, "Arabic pages not set to right to left",
    "Set dir=\"rtl\" on the html element of Arabic pages."],
  "arabic-mirror": ["medium", WEB, "Arabic layout does not look mirrored",
    "Check the layout in right-to-left; fix elements that stay left."],
  "arabic-digits": ["low", ARB, "Arabic pages mix two kinds of digits",
    "Choose one digit style for the Arabic pages and apply it throughout."],
  "arabic-unread": ["low", ARB,
    "The Arabic has not been read by a machine reader",
    "Run the Arabic check and the reader panel over these pages."],
};

const WEIGHT: Record<Level, number> = { high: 3, medium: 2, low: 1 };
const CAP = 8;
const clip = (s: string | undefined, n: number) =>
  s === undefined ? undefined
    : s.replace(/[\u0000-\u001f\u007f]+/g, " ").slice(0, n);

/** Findings collected by id; evidence is cleaned and capped. */
export class Bag {
  private m = new Map<string, Finding>();
  add(id: string, e: Evidence, up?: Level): void {
    const r = RULES[id];
    if (r === undefined) throw new Error(`unknown finding ${id}`);
    let f = this.m.get(id);
    if (f === undefined) {
      f = { id, level: r[0], owner: r[1], title: r[2], fix: r[3],
        count: 0, evidence: [] };
      this.m.set(id, f);
    }
    if (up && WEIGHT[up] > WEIGHT[f.level]) f.level = up;
    f.count++;
    if (f.evidence.length < CAP) f.evidence.push({ url: e.url.slice(0, 300),
      ...(e.element ? { element: clip(e.element, 160) as string } : {}),
      ...(e.value ? { value: clip(e.value, 160) as string } : {}) });
  }
  list(): Finding[] { return [...this.m.values()]; }
}

/** Highest impact first; then the more places, then the name. */
export function rank(fs: Finding[]): Finding[] {
  return [...fs].sort((a, b) => WEIGHT[b.level] - WEIGHT[a.level]
    || b.count - a.count || a.id.localeCompare(b.id));
}
