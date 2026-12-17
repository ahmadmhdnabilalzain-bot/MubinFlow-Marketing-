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
import { coverArt, cutOf, cutSvg, tile } from "./card-art";
import { cardCss } from "./card-style";
import { drawn } from "./card-type";
import { ICONS, type IconId, initials, mapUri, socialLink }
  from "./card-icons";
import { lockupFor, tokensOf } from "./design";
import type { View } from "./gate";
import { type LabelId, label } from "./labels";
import { encode, qrSvg } from "./qr";
import { esc } from "./signature";
import { telUri, vcard } from "./vcard";

/** Smallest NDEF payload an NTAG215 tag holds, less the record header. */
export const NTAG215_BYTES = 492;
const waUri = (p: string) => `https://wa.me/${telUri(p).slice(5)}`;
const ltr = (s: string) => `<bdi dir="ltr">${esc(s)}</bdi>`;

/** The vCard a page and its QR share. */
export const cardVcard = (en: View, ar: View | undefined, i: number) =>
  vcard(en, ar, i);

type Row = [IconId, string, string];
const FACE_LATIN = "inter-bold", FACE_AR = "noto-sans-arabic-bold";

function rows(v: View, phone: string, mail: string): Row[] {
  const r: Row[] = [["phone", label("phone", v.lang), ltr(phone)],
    ["email", label("email", v.lang), ltr(mail)]];
  if (v.web) r.push(["web", label("web", v.lang), ltr(v.web)]);
  if (v.hours) r.push(["clock", label("hours", v.lang),
    `<i>${esc(v.hours)}</i>`]);
  if (v.address) r.push(["map", label("address", v.lang),
    `<i>${esc(v.address)}</i>`]);
  return r;
}

const row = ([k, l, s]: Row) => `<li><span class="ico">${ICONS[k]}` +
  `</span><div><small>${esc(l)}</small>${s.startsWith("<i>") ? s :
    `<b>${s}</b>`}</div></li>`;

const act = (k: IconId, text: string, href: string) =>
  `<a href="${esc(href)}"><span>${ICONS[k]}</span>${esc(text)}</a>`;

function actions(v: View, phone: string, mail: string): string {
  const a = [act("phone", label("phone", v.lang), telUri(phone)),
    act("email", label("mailAct", v.lang), `mailto:${mail}`)];
  if (v.whatsapp) a.push(act("whatsapp", label("whatsapp", v.lang),
    waUri(v.whatsapp)));
  if (v.web) a.push(act("web", label("webAct", v.lang), v.web));
  if (v.address) a.push(act("map", label("map", v.lang),
    mapUri(v.address)));
  return `<nav class="acts s" style="--n:2">${a.join("")}</nav>`;
}

/** The one thing a visitor most likely came to do, by sector. */
function featured(v: View, phone: string, mail: string): string {
  const L = v.lang, web = v.web, wa = v.whatsapp;
  const quote = `mailto:${mail}?subject=${encodeURIComponent(
    label("quote", L))}`;
  const [id, icon, href, sub]: [LabelId, IconId, string, string] =
    v.sector === "health" ? ["book", "clock", web ?? telUri(phone),
      web ?? phone] :
    v.sector === "hospitality" ? ["menu", "web", web ?? (wa ? waUri(wa) :
      telUri(phone)), web ?? wa ?? phone] :
    v.sector === "professional-services" ? ["consult", "clock",
      web ?? `mailto:${mail}`, web ?? mail] :
    ["quote", "email", quote, mail];
  return `<a class="feat s" style="--n:1" href="${esc(href)}"><span ` +
    `class="ico">${ICONS[icon]}</span><span class="t"><b>` +
    `${esc(label(id, L))}</b><small>${ltr(sub)}</small></span>` +
    `<span class="go">${ICONS.arrow}</span></a>`;
}

function socials(v: View): string {
  const l = v.social.flatMap((s) => {
    const k = socialLink(s.network, s.handle);
    return k ? [`<a href="${esc(k.href)}" aria-label="${esc(s.network)}">` +
      `${ICONS[k.icon]}</a>`] : [];
  });
  return l.length ? `<div class="soc s" style="--n:5">${l.join("")}</div>` :
    "";
}

function portrait(p: View["people"][number]): string {
  const n = esc(p.name);
  return p.photo ? `<img class="ph" src="${p.photo}" alt="${n}" ` +
    `width="112" height="112">` : `<div class="ph mono" role="img" ` +
    `aria-label="${n}">${esc(initials(p.name))}</div>`;
}

/** First sentence of the about text, kept short. */
export function tagline(about: string): string {
  const one = about.split(/(?<=[.!?؟])\s/)[0]!.trim();
  return one.length <= 120 ? one : one.slice(0, 117).trimEnd() + "…";
}

function work(id: Identity, v: View): string {
  if (!v.services.length && !v.work) return "";
  const L = v.lang;
  const chips = v.services.length ? `<h2 class="s" style="--n:3">` +
    `${esc(label("ourServices", L))}</h2><div class="chips s" ` +
    `style="--n:3">${v.services.map((x) => `<span>${esc(x)}</span>`)
      .join("")}</div>` : "";
  const strip = v.work ? v.work.map((x, i) => `<div class="wk"><img ` +
    `src="${x}" alt="" width="200" height="200"></div>`) :
    v.services.length >= 3 ? v.services.slice(0, 3).map((x, i) =>
      tile(id, i, x)) : [];
  return chips + (strip.length ? `<h2 class="s" style="--n:4">${esc(
    label("ourWork", L))}</h2><div class="work s" style="--n:4">` +
    `${strip.join("")}</div>` : "");
}

export function cardPage(id: Identity, v: View, en: View,
  ar: View | undefined, i: number): string {
  const t = tokensOf(id), p = v.people[i]!, rtl = v.dir === "rtl";
  const vc = cardVcard(en, ar, i), L = v.lang;
  const phone = p.phone ?? v.phones[0]!, mail = p.email ?? v.email;
  const data = `data:text/vcard;charset=utf-8,${encodeURIComponent(vc)}`;
  const comma = rtl ? "، " : ", ";
  const face = rtl ? FACE_AR : FACE_LATIN;
  const start = ["contracting", "trade", "professional-services"]
    .includes(v.sector);
  const cover = v.cover ? `<img src="${v.cover}" alt="" width="430" ` +
    `height="232"><div class="tint"></div>` : coverArt(id);
  const tag = tagline(v.about);
  return `<!doctype html>\n<html lang="${L}" dir="${v.dir}">\n<head>` +
    `<meta charset="utf-8"><meta name="viewport" content=` +
    `"width=device-width,initial-scale=1"><meta name="color-scheme" ` +
    `content="light dark"><title>${esc(p.name)}${comma}${esc(v.name)}` +
    `</title><!-- Fonts: Inter and Noto Sans Arabic, SIL Open Font ` +
    `License 1.1 (openfontlicense.org); embedded unmodified, not sold ` +
    `by themselves. -->\n<style>${cardCss(t, rtl)}</style></head>\n` +
    `<body><main class="${start ? "sta" : "cen"}"><header class="cover">` +
    `${cover}${cutSvg(cutOf(id))}<div class="logo">${lockupSvg(id,
      lockupFor(id, L), "colour")}</div></header>` +
    `<section class="who">${portrait(p)}${drawn(face, p.name, 44, 330)}` +
    `<p class="role">${esc(p.title)}${comma}<span class="org">` +
    `${esc(v.name)}</span></p><p class="tag">${esc(tag)}</p></section>` +
    `${featured(v, phone, mail)}${actions(v, phone, mail)}` +
    `${work(id, v)}<div class="card s" style="--n:5"><ul>` +
    `${rows(v, phone, mail).map(row).join("")}</ul></div>${socials(v)}` +
    `<div class="bar"><a class="save" href="${data}" download=` +
    `"${esc(p.name)}.vcf">${ICONS.save}${esc(label("saveContact", L))}` +
    `</a><details class="share"><summary aria-label="` +
    `${esc(label("share", L))}">${ICONS.share}</summary><div class="sheet">` +
    `<div class="qr">${qrSvg(encode(vc, "M"), t.ink, "#FFFFFF")}<p>` +
    `${esc(label("scanToSave", L))}</p></div></div></details></div>` +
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
