// The delivery pack (LEDGER 4qt, 5cr): website.zip holds only the
// site, with the settings file of the client's own host; beside it go
// the hosting PDF, the reports and the README. No PDF, no delivery.
import { marketingZip, type ZipEntry } from "./zip-write";

export type MarketingHostKind = "cpanel" | "hostinger" | "cloudflare-pages"
  | "other";
/** The hosting PDFs made for this client, and where their site goes. */
export type MarketingPack = { host: MarketingHostKind;
  pdfs: readonly ZipEntry[];
  /** The client's chosen languages (5bf). Absent: English. */
  languages?: readonly ("en" | "ar")[] };

export const MARKETING_SITE_ZIP = "website.zip";

/** The hosting PDFs a delivery lacks, one per chosen language. */
export function marketingHostingMissing(paths: readonly string[],
  languages: readonly ("en" | "ar")[] = ["en"]): string[] {
  return languages.map((l) => `hosting-${l}.pdf`)
    .filter((p) => !paths.includes(p));
}

/** The settings file the client's host reads, when the site lacks it:
 * such a site goes out unprotected, so it is not sent. */
export function marketingSafetyMissing(paths: readonly { path: string }[],
  host: MarketingHostKind): string | undefined {
  const need = host === "cloudflare-pages" ? "_headers" : ".htaccess";
  return paths.some((f) => f.path === need) ? undefined : need;
}

/** website.zip: Cloudflare Pages reads `_headers`, the others read
 * `.htaccess`; the file the host would not read is left out. */
export function marketingSiteZip(files: readonly ZipEntry[],
  host: MarketingHostKind): ZipEntry {
  const unread = host === "cloudflare-pages" ? ".htaccess" : "_headers";
  return { path: MARKETING_SITE_ZIP,
    bytes: marketingZip(files.filter((f) => f.path !== unread)) };
}
