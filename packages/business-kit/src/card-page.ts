// Digital business card: one self-contained HTML page per person and
// language, built for a phone: a cover and colours drawn from the
// client's kit (light and dark), the logo, a round portrait or a
// monogram, icon actions (call, email, WhatsApp, web, map), the
// details, social links, a sticky save-contact bar and a share sheet
// that holds the QR (which carries the vCard, so a scan saves the
// contact with no network). No script, no tracker, nothing fetched
// from elsewhere. Numbers, emails and addresses sit in left-to-right
// islands so Arabic pages read them in order.
import { type Identity, lockupSvg }
  from "@payroll/marketing-brand-kit";
import { bandSvg, coverArt, cutOf, cutSvg } from "./card-art";
import { cardPageRec } from "./card-rec";
import { cardCss } from "./card-style";
import { drawn } from "./card-type";
import { ICONS } from "./card-icons";
import { contactRows, featured, framePosition, portrait, socials, tagline,
  work } from "./card-parts";
import { lockupFor, tokensOf } from "./design";
import type { View } from "./gate";
import { label } from "./labels";
import { encode, qrSvg } from "./qr";
import { esc } from "./signature";
import { vcard } from "./vcard";

export { tagline } from "./card-parts";

/** Smallest NDEF payload an NTAG215 tag holds, less the record header. */
export const NTAG215_BYTES = 492;

/** The vCard a page and its QR share. */
export const cardVcard = (en: View, ar: View | undefined, i: number) =>
  vcard(en, ar, i);

const FACE_LATIN = "inter-bold", FACE_AR = "noto-sans-arabic-bold";

export type Layout = "cover" | "portrait";

/** The design step's choice when none is given: a portrait-led page
 * for a client with a portrait in a people-first sector, else the
 * cover-led one. */
export function layoutFor(v: View, i: number): Layout {
  const photo = !!v.people[i]?.photo;
  return photo && (v.sector === "health" ||
    v.sector === "professional-services") ? "portrait" : "cover";
}

function header(id: Identity, v: View, p: View["people"][number],
  layout: Layout): string {
  const logo0 = `<div class="logo">${lockupSvg(id, lockupFor(id, v.lang),
    "colour")}</div>`;
  const logo = logo0;
  const rtl = v.dir === "rtl", big = p.photoLarge ?? p.photo;
  const lk = lockupSvg(id, lockupFor(id, v.lang), "colour");
  const m = /width="([\d.]+)" height="([\d.]+)"/.exec(lk);
  const aspect = m ? Number(m[1]) / Number(m[2]) : 3;
  if (layout === "portrait" && big) {
    return `<header class="hero"><div class="bandw">` +
      `${bandSvg(id, rtl, aspect)}${logo}</div><div class="bigw">` +
      `<img class="big" src="${big}" ` +
      `style="object-position:50% ${framePosition(p.photoFace)}%" ` +
      `alt="${esc(p.name)}" width="780" height="1040"></div>` +
      `${cutSvg(cutOf(id), "cut big-cut")}</header>`;
  }
  const cover = v.cover ? `<img src="${v.cover}" alt="" width="430" ` +
    `height="232"><div class="tint"></div>` : coverArt(id, rtl, aspect);
  return `<header class="cover">${cover}${cutSvg(cutOf(id))}${logo}` +
    `</header>`;
}

export function cardPage(id: Identity, v: View, en: View,
  ar: View | undefined, i: number, layout?: Layout): string {
  const t = tokensOf(id), p = v.people[i]!, rtl = v.dir === "rtl";
  const vc = cardVcard(en, ar, i), L = v.lang;
  const lay = layout ?? layoutFor(v, i);
  const phone = p.phone ?? v.phones[0]!, mail = p.email ?? v.email;
  const data = `data:text/vcard;charset=utf-8,${encodeURIComponent(vc)}`;
  const comma = rtl ? "، " : ", ";
  const face = rtl ? FACE_AR : FACE_LATIN;
  const start = ["contracting", "trade", "professional-services"]
    .includes(v.sector);
  const top = lay === "portrait" && !!(p.photoLarge ?? p.photo);
  return `<!doctype html>\n<html lang="${L}" dir="${v.dir}">\n<head>` +
    `<meta charset="utf-8"><meta name="viewport" content=` +
    `"width=device-width,initial-scale=1"><meta name="color-scheme" ` +
    `content="light dark"><title>${esc(p.name)}${comma}${esc(v.name)}` +
    `</title><!-- Fonts: Inter and Noto Sans Arabic, SIL Open Font ` +
    `License 1.1 (openfontlicense.org); embedded unmodified, not sold ` +
    `by themselves. -->\n<style>${cardCss(t, rtl)}</style></head>\n` +
    `<body><main class="${start ? "sta" : "cen"} ${top ? "pl" : "cl"}">` +
    `${header(id, v, p, lay)}<section class="who">${top ? "" :
      portrait(p)}${drawn(face, p.name, top ? 40 : 44, 330)}<p class="role">` +
    `${esc(p.title)}${comma}<span class="org">${esc(v.name)}</span></p>` +
    `<p class="tag">${esc(tagline(v.about))}</p></section>` +
    `${featured(v, phone, mail)}${contactRows(v, phone, mail)}` +
    `${work(id, v)}${socials(v)}` +
    `<div class="bar"><a class="save" href="${data}" download=` +
    `"${esc(p.name)}.vcf">${ICONS.save}${esc(label("saveContact", L))}` +
    `</a><details class="share"><summary aria-label="` +
    `${esc(label("share", L))}">${ICONS.share}</summary><div class="sheet">` +
    `<div class="qr">${qrSvg(encode(vc, "M"), t.ink, "#FFFFFF")}<p>` +
    `${esc(label("scanToSave", L))}</p></div></div></details></div>` +
    `</main></body></html>\n`;
}

/** The record of the page `cardPage` writes, for the card gates. */
export function cardRecOf(id: Identity, v: View, i: number,
  layout?: Layout) {
  const p = v.people[i]!, lay = layout ?? layoutFor(v, i);
  return cardPageRec(id, v, i, lay === "portrait" && !!(p.photoLarge ??
    p.photo));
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
