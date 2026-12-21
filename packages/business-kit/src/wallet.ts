// The wallet files of a kit: for each person an unsigned Apple pass
// bundle and unsigned Google claims, each checked by being read back,
// and a note on what signing needs. Nothing is signed or sent: the
// signing port is empty (wallet-port.ts).
import { buildKit, parseIdentity, type Identity }
  from "@payroll/marketing-brand-kit";
import type { View } from "./gate";
import type { Made } from "./kit-print";
import { appleEntries, type Issuer } from "./wallet-apple";
import { appleCheck, googleCheck } from "./wallet-check";
import { googleClaims } from "./wallet-google";
import { WALLET_LABELS } from "./wallet-parts";
import { writeZip } from "./zip-write";

export { WALLET_LABELS };

const WIDTHS = [29, 58, 87, 160, 320];
const IMAGES: [string, string, number][] = [
  ["icon.png", "mark-colour-29-ground", 29],
  ["icon@2x.png", "mark-colour-58-ground", 58],
  ["icon@3x.png", "mark-colour-87-ground", 87],
  ["logo.png", "horizontal-colour-160", 160],
  ["logo@2x.png", "horizontal-colour-320", 320]];

/** The five images a pass carries, drawn from the client's own mark. */
export function passImages(id: Identity): Map<string, Buffer> {
  const k = buildKit(parseIdentity({ ...id, pngWidths: WIDTHS }));
  const out = new Map<string, Buffer>();
  for (const [name, part] of IMAGES) {
    const f = k.files.find((x) => x.path === `png/${id.slug}-${part}.png`);
    if (f) out.set(name, Buffer.from(f.bytes));
  }
  return out;
}

export const SIGNING_NOTE = [
  "Wallet passes: built unsigned, on purpose.", "",
  "An Apple pass is signed with the client's own Apple Pass Type ID",
  "certificate. A Google pass link is signed with the client's own",
  "Google Wallet issuer account. The agency holds neither, opens no",
  "account and spends nothing, so these files are not installable yet.",
  "", "What is here:",
  "  apple-pass-unsigned.zip   pass.json, images, strings (English and",
  "                            Arabic), manifest.json. No signature.",
  "  google-claims-unsigned.json   the class and object, no token.", "",
  "What the client supplies to finish: the Pass Type ID certificate",
  "and team identifier (Apple), the issuer ID and service account",
  "(Google). The identifiers in the files read PENDING until then.",
  "The barcode is the same vCard as the card page, so a scan saves",
  "the contact with no network.", ""].join("\n");

/** Wallet files for every person of the sheet. */
export function walletFiles(id: Identity, en: View, ar: View | undefined,
  held: string[], logoUrl?: string, issuer?: Issuer): Made[] {
  if (!en.people.length) return [];
  const images = passImages(id), out: Made[] = [];
  en.people.forEach((p, i) => {
    const n = i + 1, names = [p.name, ...(ar?.people[i] ?
      [ar.people[i]!.name] : [])];
    const zip = writeZip([...appleEntries(id, en, ar, i, images, issuer)]
      .map(([name, bytes]) => ({ name, bytes })));
    out.push({ path: `wallet/${n}/apple-pass-unsigned.zip`, bytes: zip,
      checks: [appleCheck(`apple-${n}`, zip, names, held, !!ar)] });
    const g = JSON.stringify(googleClaims(id, en, ar, i, logoUrl), null,
      2) + "\n";
    out.push({ path: `wallet/${n}/google-claims-unsigned.json`,
      bytes: Buffer.from(g), checks: [googleCheck(`google-${n}`, g, names,
        held)] });
  });
  out.push({ path: "wallet/signing.txt", bytes: Buffer.from(SIGNING_NOTE),
    checks: [] });
  return out;
}
