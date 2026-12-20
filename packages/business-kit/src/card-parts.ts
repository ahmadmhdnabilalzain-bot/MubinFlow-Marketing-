// Parts of the card page below the header: the one featured action,
// the contact rows (each a link: one list, nothing said twice), the
// services and work strip, social links and the portrait or monogram.
import type { Identity } from "@payroll/marketing-brand-kit";
import { tile } from "./card-art";
import { ICONS, type IconId, initials, mapUri, socialLink }
  from "./card-icons";
import type { View } from "./gate";
import { type LabelId, label } from "./labels";
import { esc } from "./signature";
import { bareWeb } from "./surface-rec";
import { telUri } from "./vcard";

export const waUri = (p: string) => `https://wa.me/${telUri(p).slice(5)}`;
export const ltr = (s: string) => `<bdi dir="ltr">${esc(s)}</bdi>`;

/** One row: icon, label, value, and the link it opens (none for hours). */
export type Row = { icon: IconId; label: string; value: string;
  href?: string; kind: "phone" | "whatsapp" | "email" | "web" | "hours" |
  "address"; text: string; island: boolean };

/** The rows of the contact list, one source for the page and for the
 * record the card gates read. A street address shows only for a shop
 * or clinic (ban 43). */
export function rowsOf(v: View, phone: string, mail: string): Row[] {
  const L = v.lang, isl = (kind: "phone" | "whatsapp" | "email" | "web",
    icon: IconId, text: string, href: string): Row => ({ icon,
    label: label(kind, L), value: ltr(text), href, kind, text,
    island: true });
  const r: Row[] = [isl("phone", "phone", phone, telUri(phone))];
  if (v.whatsapp) r.push(isl("whatsapp", "whatsapp", v.whatsapp,
    waUri(v.whatsapp)));
  r.push(isl("email", "email", mail, `mailto:${mail}`));
  if (v.web) r.push(isl("web", "web", bareWeb(v.web), v.web));
  if (v.hours) r.push({ icon: "clock", label: label("hours", L),
    value: `<i>${esc(v.hours)}</i>`, kind: "hours", text: v.hours,
    island: false });
  if (v.address && v.store) r.push({ icon: "map", label: label("address", L),
    value: `<i>${esc(v.address)}</i>`, href: mapUri(v.address),
    kind: "address", text: v.address, island: false });
  return r;
}

function rowHtml(r: Row): string {
  const body = `<span class="ico">${ICONS[r.icon]}</span><div><small>` +
    `${esc(r.label)}</small>${r.value.startsWith("<i>") ? r.value :
      `<b>${r.value}</b>`}</div>`;
  return `<li>${r.href ? `<a href="${esc(r.href)}">${body}</a>` :
    `<span class="r">${body}</span>`}</li>`;
}

export const contactRows = (v: View, phone: string, mail: string) =>
  `<div class="card s" style="--n:2"><ul class="rows">` +
  `${rowsOf(v, phone, mail).map(rowHtml).join("")}</ul></div>`;

/** The one thing a visitor most likely came to do, by sector. */
export function featured(v: View, phone: string, mail: string): string {
  const L = v.lang, web = v.web, wa = v.whatsapp;
  const quote = `mailto:${mail}?subject=${encodeURIComponent(
    label("quote", L))}`;
  const [id, icon, href, via]: [LabelId, IconId, string, LabelId] =
    v.sector === "health" ? ["book", "clock", web ?? telUri(phone),
      web ? "viaWeb" : "viaPhone"] :
    v.sector === "hospitality" ? ["menu", "web", web ?? (wa ? waUri(wa) :
      telUri(phone)), web ? "viaWeb" : wa ? "viaWhatsApp" : "viaPhone"] :
    v.sector === "professional-services" ? ["consult", "clock",
      web ?? `mailto:${mail}`, web ? "viaWeb" : "viaMail"] :
    ["quote", "email", quote, "viaMail"];
  return `<a class="feat s" style="--n:1" href="${esc(href)}"><span ` +
    `class="ico">${ICONS[icon]}</span><span class="t"><b>` +
    `${esc(label(id, L))}</b><small>${esc(label(via, L))}</small></span>` +
    `<span class="go">${ICONS.arrow}</span></a>`;
}

export function socials(v: View): string {
  const l = v.social.flatMap((s) => {
    const k = socialLink(s.network, s.handle);
    return k ? [`<a href="${esc(k.href)}" aria-label="${esc(s.network)}">` +
      `${ICONS[k.icon]}</a>`] : [];
  });
  return l.length ? `<div class="soc s" style="--n:5">${l.join("")}</div>` :
    "";
}

export function portrait(p: View["people"][number]): string {
  const n = esc(p.name);
  return p.photo ? `<img class="ph" src="${p.photo}" alt="${n}" ` +
    `width="132" height="132">` : `<div class="ph mono" role="img" ` +
    `aria-label="${n}">${esc(initials(p.name))}</div>`;
}

/** First sentence of the about text, kept short. */
export function tagline(about: string): string {
  const one = about.split(/(?<=[.!?؟])\s/)[0]!.trim();
  return one.length <= 120 ? one : one.slice(0, 117).trimEnd() + "…";
}

export function work(id: Identity, v: View): string {
  if (!v.services.length && !v.work) return "";
  const L = v.lang;
  const chips = v.services.length ? `<h2 class="s" style="--n:3">` +
    `${esc(label("ourServices", L))}</h2><div class="chips s" ` +
    `style="--n:3">${v.services.map((x) => `<span>${esc(x)}</span>`)
      .join("")}</div>` : "";
  const strip = v.work ? v.work.map((x) => `<div class="wk"><img ` +
    `src="${x}" alt="" width="200" height="200"></div>`) :
    v.services.length >= 3 ? v.services.slice(0, 3).map((x, i) =>
      tile(id, i, x)) : [];
  return chips + (strip.length ? `<h2 class="s" style="--n:4">${esc(
    label("ourWork", L))}</h2><div class="work s" style="--n:4">` +
    `${strip.join("")}</div>` : "");
}

/** Shapes, height over width: the stored portrait, the box it is shown
 * in (short, so the name and the main action fit the first screen), and
 * how deep the brand band reaches into that box (of the page width). */
export const SOURCE_RATIO = 4 / 3, BOX_RATIO = 0.7, BAND_OVERLAP = 0.158;
/** The eyes sit this far down the part of the box the band leaves free. */
export const EYES_IN_VISIBLE = 0.28;
/** ... which, as a share of the whole box, is: */
export const EYES_AT = (BAND_OVERLAP + EYES_IN_VISIBLE *
  (BOX_RATIO - BAND_OVERLAP)) / BOX_RATIO;

/** object-position (percent, vertical) that puts the eyes there, from
 * the stored face box; the eyes sit 40% down the face. */
export function framePosition(face?: { y: number; h: number }): number {
  if (!face) return 14;
  const eyes = face.y + 0.4 * face.h;
  const spare = 1 - BOX_RATIO / SOURCE_RATIO;       // share of the picture cut
  const off = eyes - EYES_AT * BOX_RATIO / SOURCE_RATIO;
  return Math.round(Math.min(1, Math.max(0, off / spare)) * 100);
}
