// Digital business card: one self-contained HTML page per person and
// language (QR, save-contact button, tap-to-call, email, WhatsApp),
// plus the NFC tag record. No script, no tracking, no font or image
// fetched from elsewhere: the page works offline once opened. The QR
// carries the vCard itself, so a scan saves the contact without a
// network. Colours come from the signed identity.
import { type Identity, contrast } from "@payroll/marketing-brand-kit";
import { tokensOf } from "./design";
import type { View } from "./gate";
import { label } from "./labels";
import { encode, qrSvg } from "./qr";
import { esc } from "./signature";
import { telUri, vcard } from "./vcard";

/** Smallest NDEF payload an NTAG215 tag holds, less the record header. */
export const NTAG215_BYTES = 492;
const LATIN = "Inter, Arial, Helvetica, sans-serif";
const ARABIC = "'Noto Sans Arabic', Tahoma, Arial, sans-serif";
const waUri = (p: string) => `https://wa.me/${telUri(p).slice(5)}`;

/** The vCard a page and its QR share. */
export const cardVcard = (en: View, ar: View | undefined, i: number) =>
  vcard(en, ar, i);

export function cardPage(id: Identity, v: View, en: View,
  ar: View | undefined, i: number): string {
  const t = tokensOf(id), p = v.people[i]!, rtl = v.dir === "rtl";
  const vc = cardVcard(en, ar, i);
  const btn = contrast(t.paper, t.primary) >= 4.5 ? t.primary : t.ink;
  const phone = p.phone ?? v.phones[0]!;
  const rows: [string, string, string][] = [
    [label("phone", v.lang), phone, telUri(phone)],
    [label("email", v.lang), p.email ?? v.email,
      `mailto:${p.email ?? v.email}`]];
  if (v.whatsapp) rows.push([label("whatsapp", v.lang), v.whatsapp,
    waUri(v.whatsapp)]);
  if (v.web) rows.push([label("web", v.lang), v.web, v.web]);
  const list = rows.map(([k, s, h]) => `<li><span>${esc(k)}</span>` +
    `<a href="${esc(h)}">${esc(s)}</a></li>`).join("");
  const data = `data:text/vcard;charset=utf-8,${encodeURIComponent(vc)}`;
  const qr = qrSvg(encode(vc, "M"), t.ink, "#FFFFFF");
  return `<!doctype html>\n<html lang="${v.lang}" dir="${v.dir}">\n<head>` +
    `<meta charset="utf-8"><meta name="viewport" content=` +
    `"width=device-width,initial-scale=1"><title>${esc(p.name)}, ` +
    `${esc(v.name)}</title><style>body{margin:0;background:${t.paper};` +
    `color:${t.ink};font-family:${rtl ? ARABIC : LATIN}}main{max-width:` +
    `420px;margin:0 auto;padding:24px 16px}h1{margin:0;font-size:24px;` +
    `color:${t.primary}}p{margin:4px 0 16px}ul{list-style:none;padding:0}` +
    `li{display:flex;justify-content:space-between;gap:12px;padding:` +
    `10px 0;border-bottom:1px solid ${t.ink}33}a{color:${t.primary}}` +
    `a.save{display:block;text-align:center;padding:14px;margin:16px 0;` +
    `border-radius:8px;background:${btn};color:${t.paper};font-weight:` +
    `700;text-decoration:none}.qr{width:200px;margin:0 auto;display:` +
    `block}</style></head>\n<body><main><h1>${esc(p.name)}</h1>` +
    `<p>${esc(p.title)}, ${esc(v.name)}</p>` +
    `<a class="save" href="${data}" download="${esc(p.name)}.vcf">` +
    `${esc(label("saveContact", v.lang))}</a><ul>${list}</ul>` +
    `<div class="qr" role="img" aria-label="${esc(label("scanToSave",
      v.lang))}">${qr}</div><p style="text-align:center">` +
    `${esc(label("scanToSave", v.lang))}</p></main></body></html>\n`;
}

/** The NFC tag record: the vCard as a MIME record, and the web URL. */
export function nfcRecord(en: View, ar: View | undefined, i: number) {
  const vc = cardVcard(en, ar, i), bytes = Buffer.byteLength(vc);
  return JSON.stringify({ note: "Write with any NFC writer app onto " +
    "NTAG215 or larger. We do not sell or ship tags.",
  mime: { type: "text/vcard", bytes, fitsNtag215: bytes <= NTAG215_BYTES,
    payload: vc },
  ...(en.web ? { uri: en.web } : {}),
  advice: bytes <= NTAG215_BYTES ? "write the MIME record" :
    en.web ? "vCard too large for NTAG215: write the uri record, or use " +
      "a larger tag" : "vCard too large for NTAG215: use a larger tag" },
  null, 2) + "\n";
}
