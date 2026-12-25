// The hosting PDF made at delivery (LEDGER 5cr, 5cw): from the company
// the client named in the order talk. No answer, or "none yet", gives
// the guide that starts with getting web space; nothing waits for it.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { MarketingPack } from "@payroll/marketing/marketing";
import { maskedPictures } from "./guide-pictures";
import { marketingHostingPack, marketingPackCompany } from "./hosting";
import type { FilesHost, PackInput } from "./hosting-types";

export type DeliveryAnswer = { client: string; domain: string;
  /** What the client wrote; absent when never asked. */
  answer?: string };

/** The company stands for the answer until the client has one. */
export const MARKETING_UNKNOWN_COMPANY = "your domain company";

const NONE = /^\W*(none|no|not yet|nothing|i do not know|i don'?t know|not sure|لا|ليس بعد|لا أعرف)\b|^\W*$/i;

const filesOf = (answer: string): FilesHost =>
  /cpanel/i.test(answer) ? "cpanel"
    : /hostinger/i.test(answer) ? "hostinger"
      : marketingPackCompany(answer) === "cloudflare" ? "cloudflare-pages"
        : "other";

export function marketingDeliveryInput(d: DeliveryAnswer): PackInput {
  const base = { client: d.client, domain: d.domain, zip: "website.zip" };
  const answer = (d.answer ?? "").trim();
  if (NONE.test(answer)) {
    return { ...base, company: MARKETING_UNKNOWN_COMPANY, files: "other",
      newSpace: true };
  }
  const company = answer.replace(/[,;]?\s*(with\s+)?c ?panel\b/i, "")
    .trim() || answer;
  return { ...base, company: company.slice(0, 80), files: filesOf(answer) };
}

/** Prints an HTML page to a PDF file (tools/lib/guide-media.mjs). */
export type PrintPdf = (html: string, file: string) => Promise<void>;

const FONT = new URL("../../../skills/web-developer/templates/"
  + "spatial-starter/public/fonts/arabic-variable.woff2", import.meta.url);

/** The pack the delivery carries: English always, Arabic once its
 * review record passes (4me); held Arabic is left out. */
export async function marketingDeliveryPack(d: DeliveryAnswer,
  print: PrintPdf): Promise<MarketingPack> {
  const input = marketingDeliveryInput(d);
  const font = `data:font/woff2;base64,${
    readFileSync(FONT).toString("base64")}`;
  const dir = mkdtempSync(join(tmpdir(), "hosting-pdf-"));
  try {
    const pdfs: { path: string; bytes: Uint8Array }[] = [];
    for (const lang of ["en", "ar"] as const) {
      const r = marketingHostingPack(input, lang,
        { pictures: maskedPictures(), font });
      if (!r.ok) throw new Error(`hosting PDF: ${r.refusal}`);
      if (r.lang !== lang) continue;
      const file = join(dir, `hosting-${lang}.pdf`);
      await print(r.html, file);
      pdfs.push({ path: `hosting-${lang}.pdf`, bytes: readFileSync(file) });
    }
    const host = input.files === "other" ? "other" : input.files;
    return { host, pdfs };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
