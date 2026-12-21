// An Apple Wallet pass as an unsigned bundle: pass.json, the images,
// the strings of each language, and a manifest of SHA-1 hashes. The
// signature file is the one thing missing: it needs the client's Pass
// Type ID certificate (wallet-port.ts). The barcode is the same
// vCard the card page and the NFC record carry, so a scan saves the
// contact with no network.
import { createHash } from "node:crypto";
import type { Identity } from "@payroll/marketing-brand-kit";
import type { View } from "./gate";
import { type Facts, colours, factsOf, labelsOf, passVcard, rgb }
  from "./wallet-parts";

export const PENDING = { passTypeIdentifier: "pass.pending.issuer",
  teamIdentifier: "PENDING" };
export type Issuer = typeof PENDING;
const sha1 = (b: Buffer) => createHash("sha1").update(b).digest("hex");

/** One strings file: `"KEY" = "value";`, UTF-8. */
export function strings(map: Record<string, string>): Buffer {
  const q = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')
    .replace(/\n/g, "\\n");
  return Buffer.from(Object.entries(map).map(
    ([k, v]) => `"${q(k)}" = "${q(v)}";`).join("\n") + "\n");
}

function stringsOf(f: Facts, lang: "en" | "ar", ar: boolean) {
  const m: Record<string, string> = {};
  const pick = (w: { en: string; ar?: string }) =>
    lang === "ar" && w.ar ? w.ar : w.en;
  m.V_NAME = pick(f.name); m.V_TITLE = pick(f.title);
  m.V_ORG = pick(f.org); m.V_ABOUT = pick(f.about);
  if (f.address) m.V_ADDRESS = pick(f.address);
  for (const l of labelsOf(ar)) m[`L_${l.k.toUpperCase()}`] = l[lang] ?? l.en;
  return m;
}

function backFields(f: Facts) {
  const row = (k: string, value: string, key = `L_${k.toUpperCase()}`) =>
    ({ key: k, label: key, value });
  return [row("phone", f.phone), row("email", f.email),
    ...(f.whatsapp ? [row("whatsapp", f.whatsapp)] : []),
    ...(f.web ? [row("web", f.web)] : []),
    ...(f.address ? [row("address", "V_ADDRESS")] : []),
    row("about", "V_ABOUT")];
}

/** pass.json of one person. Keys stand for words; each language's
 * strings file turns them into the words. */
export function passJson(id: Identity, en: View, ar: View | undefined,
  i: number, issuer: Issuer = PENDING): object {
  const f = factsOf(en, ar, i), c = colours(id), vc = passVcard(en, ar, i);
  const bar = { format: "PKBarcodeFormatQR", message: vc,
    messageEncoding: "utf-8" };
  return { formatVersion: 1, ...issuer,
    serialNumber: `${id.slug}-${i + 1}-${sha1(Buffer.from(vc)).slice(0, 8)}`,
    organizationName: f.org.en, description: `${f.org.en}: ${f.name.en}`,
    logoText: f.org.en, backgroundColor: rgb(c.bg),
    foregroundColor: rgb(c.fg), labelColor: rgb(c.label),
    barcodes: [bar], barcode: bar,
    generic: { primaryFields: [{ key: "name", value: "V_NAME" }],
      secondaryFields: [{ key: "title", value: "V_TITLE" }],
      auxiliaryFields: [{ key: "org", value: "V_ORG" }],
      backFields: backFields(f) } };
}

/** The files of the bundle, manifest last; no signature. */
export function appleEntries(id: Identity, en: View, ar: View | undefined,
  i: number, images: Map<string, Buffer>, issuer?: Issuer):
  Map<string, Buffer> {
  const f = factsOf(en, ar, i), out = new Map<string, Buffer>();
  out.set("pass.json", Buffer.from(JSON.stringify(
    passJson(id, en, ar, i, issuer), null, 2) + "\n"));
  for (const [n, b] of images) out.set(n, b);
  out.set("en.lproj/pass.strings", strings(stringsOf(f, "en", !!ar)));
  if (ar) out.set("ar.lproj/pass.strings", strings(
    stringsOf(f, "ar", true)));
  const man: Record<string, string> = {};
  for (const [n, b] of out) man[n] = sha1(b);
  out.set("manifest.json", Buffer.from(JSON.stringify(man, null, 2) + "\n"));
  return out;
}
