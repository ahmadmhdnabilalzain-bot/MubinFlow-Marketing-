// Email signature as HTML: a table, inline CSS only, 600 px wide at
// most, text for every contact line (never one image of the whole
// signature), a hosted logo with alt text and a fixed width, and an
// Arabic block in its own table with dir="rtl". The client pastes it
// into their mail app; we never hold their mailbox. No script, no
// tracking pixel, no disclaimer we wrote.
import type { Identity } from "@payroll/marketing-brand-kit";
import { ensure, NEAR_BLACK } from "./ink";
import { type Tokens, lockupFor, tokensOf } from "./design";
import type { View } from "./gate";
import { type SurfLine, type SurfRec, bareWeb } from "./surface-rec";
import { KitRefused } from "./types";
import { telUri } from "./tel";

export const MAX_BYTES = 10 * 1024;
const LATIN = "Inter, Arial, Helvetica, sans-serif";
const ARABIC = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', Tahoma, "
  + "sans-serif";

export const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Cell = { kind: "phone" | "email" | "web" | "address"; text: string;
  href?: string };

/** The contact lines: no "Phone:" or "Email:" prefix (ban 36), the web
 * address bare (ban 51), a street address only for a shop or clinic
 * (ban 43). */
function lines(v: View, i: number): Cell[] {
  const p = v.people[i]!, phone = p.phone ?? v.phones[0]!;
  const mail = p.email ?? v.email;
  const out: Cell[] = [];
  if (phone) out.push({ kind: "phone", text: phone, href: telUri(phone) });
  if (mail) out.push({ kind: "email", text: mail, href: `mailto:${mail}` });
  if (v.web) out.push({ kind: "web", text: bareWeb(v.web), href: v.web });
  if (v.address && v.store) out.push({ kind: "address", text: v.address });
  return out;
}

const WHITE = "#FFFFFF";

/** The two colours of a signature, each held to 4.5:1 on the white a
 * mail app gives it (bans 52, 76): the client's own where they hold. */
export function sigColours(t: Tokens): { brand: string; ink: string } {
  return { brand: ensure(t.primary, WHITE, 4.5, NEAR_BLACK),
    ink: ensure(t.ink, WHITE, 4.5, NEAR_BLACK) };
}

/** The record of one block (see surface-rec.ts). Two colours only: the
 * brand colour for the name and links, the ink for the rest (ban 76). */
export function sigRec(id: Identity, v: View, i: number,
  hasLogo: boolean): SurfRec {
  const p = v.people[i]!, c0 = sigColours(tokensOf(id));
  const t = { primary: c0.brand, ink: c0.ink }, lk = lockupFor(id, v.lang);
  const ln = (role: SurfLine["role"], text: string, sizePx: number,
    weight: number, hex: string, kind?: SurfLine["kind"]): SurfLine =>
    ({ role, text, sizePx, weight, hex, tracking: 0, underline: false,
      island: kind === "phone" || kind === "email" || kind === "web",
      ...(kind ? { kind } : {}) });
  const w = 120, h = Math.round((w * lk.height) / lk.width);
  return { surface: "signature", lang: v.lang, dir: v.dir,
    htmlDir: v.dir, htmlLang: v.lang, insetPx: 0, ground: WHITE,
    lines: [ln("name", p.name, 17, 700, t.primary),
      ln("title", p.title, 12, 400, t.ink), ln("org", v.name, 12, 700,
        t.ink), ...lines(v, i).map((c) => ln("detail", c.text, 12, 400,
        c.href ? t.primary : t.ink, c.kind))],
    boxes: hasLogo ? [{ role: "logo", wPx: w, hPx: h }] : [],
    pairs: [[t.primary, WHITE], [t.ink, WHITE]],
    hexes: [t.primary, t.ink] };
}

function block(id: Identity, v: View, i: number, t0: Tokens,
  logo?: string): string {
  const col = sigColours(t0);
  const t = { ...t0, primary: col.brand, ink: col.ink };
  const p = v.people[i]!, rtl = v.dir === "rtl";
  const font = rtl ? ARABIC : LATIN;
  const lk = lockupFor(id, v.lang);
  const w = 120, h = Math.round((w * lk.height) / lk.width);
  const img = logo ? `<td style="padding:0 ${rtl ? "0 0 12px" : "12px 0 0"};` +
    `vertical-align:top"><img src="${esc(logo)}" width="${w}" ` +
    `height="${h}" alt="${esc(v.name)}" style="display:block;width:${w}px;` +
    `height:${h}px;border:0"></td>` : "";
  const cells = lines(v, i).map((c) => {
    const txt = c.kind === "address" ? esc(c.text) :
      `<bdi dir="ltr">${esc(c.text)}</bdi>`;
    const a = c.href ? `<a href="${esc(c.href)}" style="color:${t.primary};` +
      `text-decoration:none">${txt}</a>` : txt;
    return `<tr><td style="font-size:12px;line-height:18px">${a}</td></tr>`;
  }).join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" ` +
    `border="0" dir="${v.dir}" lang="${v.lang}" style="max-width:600px;` +
    `font-family:${font};color:${t.ink};` +
    `text-align:${rtl ? "right" : "left"}">` +
    `<tr>${rtl ? "" : img}<td style="vertical-align:top;` +
    `padding:2px ${rtl ? "12px 2px 0" : "0 2px 12px"}"><table ` +
    `role="presentation" cellpadding="0" cellspacing="0" border="0">` +
    `<tr><td style="font-size:17px;line-height:22px;font-weight:bold;` +
    `color:${t.primary}">${esc(p.name)}</td></tr>` +
    `<tr><td style="font-size:12px;line-height:18px;color:${t.ink};` +
    `padding-bottom:6px">${esc(p.title)}, ` +
    `<b>${esc(v.name)}</b></td></tr>${cells}</table></td>` +
    `${rtl ? img : ""}</tr></table>`;
}

/** The signature for one person; `ar` adds the Arabic block. */
export function signature(id: Identity, en: View, ar: View | undefined,
  i: number, logoUrl?: string): string {
  if (logoUrl && !/^https:\/\//.test(logoUrl)) {
    throw new KitRefused(["the signature logo must be an https address"]);
  }
  if (!en.people[i]) throw new KitRefused([`no confirmed person at ${i}`]);
  const t = tokensOf(id);
  const parts = [block(id, en, i, t, logoUrl)];
  if (ar?.people[i]) {
    parts.push(`<div style="height:12px;line-height:12px">&nbsp;</div>`,
      block(id, ar, i, t, logoUrl));
  }
  return `<!-- ${esc(en.name)} email signature -->\n${parts.join("\n")}\n`;
}

export function installGuide(name: string): string {
  return `Email signature for ${name}\n\n` +
    "You paste this yourself; we never hold your mailbox.\n\n" +
    "1. Open email-signature.html in a browser, select all, copy.\n" +
    "2. Gmail: Settings, See all settings, General, Signature, paste.\n" +
    "3. Outlook: Settings, Mail, Compose and reply, Email signature, " +
    "paste.\n" +
    "4. Apple Mail: Settings, Signatures, paste into the right-hand box;\n" +
    "   untick \"Always match my default message font\".\n" +
    "5. Send yourself a test and open it on a phone, in light and dark " +
    "mode.\n\n" +
    "The logo is loaded from the address you gave us. If that page " +
    "moves, the logo disappears from every email. A legal footer, if " +
    "you want one, comes from you or your lawyer.\n";
}

/** The records of one person's signature, English then Arabic. */
export function sigRecs(id: Identity, en: View, ar: View | undefined,
  i: number, logoUrl?: string): SurfRec[] {
  return [sigRec(id, en, i, !!logoUrl), ...(ar?.people[i] ?
    [sigRec(id, ar, i, !!logoUrl)] : [])];
}
