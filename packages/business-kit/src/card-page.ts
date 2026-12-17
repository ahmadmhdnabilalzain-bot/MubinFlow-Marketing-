// Digital business card: one self-contained HTML page per person and
// language, built for a phone: the client's logo and kit colours, an
// optional portrait, a save-contact button, tap tiles for call, email
// and WhatsApp, the details, and the QR (which carries the vCard, so a
// scan saves the contact with no network). No script, no tracker,
// nothing fetched from elsewhere. Numbers, emails and addresses sit in
// left-to-right islands so Arabic pages read them in order.
import { type Identity, contrast, lockupSvg }
  from "@payroll/marketing-brand-kit";
import { lockupFor, tokensOf } from "./design";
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
const ltr = (s: string) => `<bdi dir="ltr">${esc(s)}</bdi>`;

/** The vCard a page and its QR share. */
export const cardVcard = (en: View, ar: View | undefined, i: number) =>
  vcard(en, ar, i);

const CSS = (t: { paper: string; ink: string; primary: string },
  btn: string, font: string) =>
  `*{box-sizing:border-box}body{margin:0;background:${t.paper};` +
  `color:${t.ink};font-family:${font};-webkit-text-size-adjust:100%}` +
  `main{max-width:430px;margin:0 auto;min-height:100vh;background:` +
  `${t.paper}}.band{background:${t.primary};height:112px}.logo{` +
  `background:#fff;margin:-56px 20px 0;border-radius:16px;padding:16px;` +
  `display:flex;justify-content:center;box-shadow:0 2px 12px #0002}` +
  `.logo svg{width:100%;max-width:220px;height:auto;max-height:64px}` +
  `.who{text-align:center;padding:20px 20px 4px}.ph{width:104px;` +
  `height:104px;border-radius:50%;object-fit:cover;border:4px solid ` +
  `${t.paper};margin:-4px auto 8px;display:block}h1{margin:0;` +
  `font-size:26px;line-height:1.25;color:${t.primary}}.who p{margin:` +
  `6px 0 0;font-size:16px;line-height:1.4}a.save{display:block;` +
  `margin:16px 20px;padding:16px;border-radius:12px;background:${btn};` +
  `color:${t.paper};font-size:18px;font-weight:700;text-align:center;` +
  `text-decoration:none}.tiles{display:grid;grid-template-columns:` +
  `repeat(auto-fit,minmax(88px,1fr));gap:10px;margin:0 20px}.tiles a{` +
  `display:flex;align-items:center;justify-content:center;` +
  `text-align:center;padding:14px 6px;border-radius:12px;` +
  `border:2px solid ${t.primary};color:${t.primary};font-weight:700;` +
  `text-decoration:none;font-size:15px}ul{list-style:none;margin:20px ` +
  `20px 0;padding:0}li{padding:12px 0;border-bottom:1px solid ` +
  `${t.ink}22;display:flex;flex-direction:column;gap:2px}li span{` +
  `font-size:13px;opacity:.75}li a,li b,li i{color:${t.ink};font-size:16px;` +
  `font-style:normal;font-weight:600;overflow-wrap:anywhere}` +
  `.qr{margin:24px auto 0;` +
  `width:190px;text-align:center}.qr svg{display:block;width:190px;` +
  `height:190px;border-radius:12px;margin:0 auto}.qr p{margin:8px 0 0;` +
  `font-size:14px}footer{height:32px}`;

export function cardPage(id: Identity, v: View, en: View,
  ar: View | undefined, i: number): string {
  const t = tokensOf(id), p = v.people[i]!, rtl = v.dir === "rtl";
  const vc = cardVcard(en, ar, i);
  const btn = contrast(t.paper, t.primary) >= 4.5 ? t.primary : t.ink;
  const phone = p.phone ?? v.phones[0]!, mail = p.email ?? v.email;
  const tiles: [string, string][] = [[label("phone", v.lang),
    telUri(phone)], [label("email", v.lang), `mailto:${mail}`]];
  if (v.whatsapp) tiles.push([label("whatsapp", v.lang),
    waUri(v.whatsapp)]);
  const rows: [string, string][] = [[label("phone", v.lang), ltr(phone)],
    [label("email", v.lang), ltr(mail)]];
  if (v.web) rows.push([label("web", v.lang), ltr(v.web)]);
  if (v.address) rows.push([label("address", v.lang),
    `<i>${esc(v.address)}</i>`]);
  const data = `data:text/vcard;charset=utf-8,${encodeURIComponent(vc)}`;
  const photo = p.photo ? `<img class="ph" src="${p.photo}" alt="` +
    `${esc(p.name)}" width="104" height="104">` : "";
  const comma = rtl ? "، " : ", ";
  return `<!doctype html>\n<html lang="${v.lang}" dir="${v.dir}">\n<head>` +
    `<meta charset="utf-8"><meta name="viewport" content=` +
    `"width=device-width,initial-scale=1"><title>${esc(p.name)}` +
    `${comma}${esc(v.name)}</title><style>${CSS(t, btn,
      rtl ? ARABIC : LATIN)}</style></head>\n<body><main>` +
    `<div class="band"></div><div class="logo">${lockupSvg(id,
      lockupFor(id, v.lang), "colour")}</div>` +
    `<div class="who">${photo}<h1>${esc(p.name)}</h1>` +
    `<p>${esc(p.title)}${comma}${esc(v.name)}</p></div>` +
    `<a class="save" href="${data}" download="${esc(p.name)}.vcf">` +
    `${esc(label("saveContact", v.lang))}</a><div class="tiles">` +
    tiles.map(([k, h]) => `<a href="${esc(h)}">${esc(k)}</a>`).join("") +
    `</div><ul>${rows.map(([k, s]) => `<li><span>${esc(k)}</span>` +
      `${s.startsWith("<i>") ? s : `<b>${s}</b>`}</li>`).join("")}</ul>` +
    `<div class="qr">${qrSvg(encode(vc, "M"), t.ink, "#FFFFFF")}` +
    `<p>${esc(label("scanToSave", v.lang))}</p></div><footer></footer>` +
    `</main></body></html>\n`;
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
