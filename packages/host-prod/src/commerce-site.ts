// What a built site is given about the client's booking page and shop,
// from their saved settings: one lookup for the build and the delivery.
import type { SiteFile } from "@payroll/marketing-site-deploy";
import { esc } from "@payroll/marketing-site-shop";
import { clientLine, shownLang } from "../../../org/client-arabic/lines";
import type { ProdHost } from "./build";
import { bookingOf, originOf } from "./commerce-booking";
import { catalogOf, policyOf, readSettings } from "./commerce-settings";
import { idFrom, logError } from "./error-log";

const DAY = 86_400_000;

/** The `booking` and `shop` of a site's data (page-templates SiteData);
 * nothing without the app's address or the client's settings. */
export async function siteCommerce(h: ProdHost, client: string) {
  const s = await readSettings(h, client), base = originOf(h);
  if (!s || !base) return {};
  const at = `${base}/site/${client}`;
  return {
    ...(s.booking ? { booking: { service: s.booking.service,
      action: `${at}/book`, slots: await bookingOf(h, client, s)
        .slots(h.time.ms(), h.time.ms() + 14 * DAY) } } : {}),
    ...(s.shop ? { shop: { action: `${at}/shop`, policy: policyOf(s),
      products: [...catalogOf(s).products.values()] } } : {}),
  };
}

/** Each page of a delivered site links to the client's own pages. A
 * lookup that fails is logged and never holds the delivery back. */
export async function linkCommerce(h: ProdHost, client: string,
  files: SiteFile[]): Promise<SiteFile[]> {
  let site: Awaited<ReturnType<typeof siteCommerce>>;
  try { site = await siteCommerce(h, client); } catch (x) {
    logError(x, { correlationId: idFrom("site-links", client),
      step: "site-links", owner: client, ts: new Date().toISOString() });
    return files;
  }
  if (!site.booking && !site.shop) return files;
  return files.map((f) => {
    if (!f.path.endsWith(".html")) return f;
    const html = new TextDecoder().decode(f.bytes);
    if (!html.includes("</body>") || html.includes("mf-commerce")) return f;
    const lang = /<html[^>]*lang="ar/.test(html)
      ? shownLang("ar", "commerce.back") : "en";
    const link = (url: string, key: string) =>
      `<a href="${esc(url)}?lang=${lang}" style="display:inline-block;`
      + `padding:12px;min-height:44px">${
        esc(clientLine(`commerce.${key}`)[lang])}</a>`;
    const nav = `<nav class="mf-commerce" lang="${lang}">${site.booking
      ? link(site.booking.action, "bookTitle") : ""}${site.shop
      ? link(site.shop.action, "shopTitle") : ""}</nav>`;
    return { ...f, bytes: new TextEncoder()
      .encode(html.replace("</body>", `${nav}</body>`)) };
  });
}
