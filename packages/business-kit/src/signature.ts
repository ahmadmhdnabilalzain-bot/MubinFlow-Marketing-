// Email signature as HTML: a table, inline CSS only, 600 px wide at
// most, text for every contact line (never one image of the whole
// signature), a hosted logo with alt text and a fixed width, and an
// Arabic block in its own table with dir="rtl". The client pastes it
// into their mail app; we never hold their mailbox. No script, no
// tracking pixel, no disclaimer we wrote.
import type { Identity } from "@payroll/marketing-brand-kit";
import { type Tokens, lockupFor, tokensOf } from "./design";
import type { View } from "./gate";
import { label } from "./labels";
import { KitRefused } from "./types";
import { telUri } from "./vcard";

export const MAX_BYTES = 10 * 1024;
const LATIN = "Inter, Arial, Helvetica, sans-serif";
const ARABIC = "'Noto Sans Arabic', Tahoma, Arial, sans-serif";

export const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Cell = { text: string; href?: string };

function lines(v: View, i: number): Cell[] {
  const p = v.people[i]!;
  const out: Cell[] = [];
  const phone = p.phone ?? v.phones[0]!;
  out.push({ text: `${label("phone", v.lang)}: ${phone}`,
    href: telUri(phone) });
  out.push({ text: `${label("email", v.lang)}: ${p.email ?? v.email}`,
    href: `mailto:${p.email ?? v.email}` });
  if (v.web) out.push({ text: v.web, href: v.web });
  if (v.address) out.push({ text: v.address });
  return out;
}

function block(id: Identity, v: View, i: number, t: Tokens,
  logo?: string): string {
  const p = v.people[i]!, rtl = v.dir === "rtl";
  const font = rtl ? ARABIC : LATIN;
  const lk = lockupFor(id, v.lang);
  const w = 120, h = Math.round((w * lk.height) / lk.width);
  const img = logo ? `<td style="padding:0 ${rtl ? "0 0 12px" : "12px 0 0"};` +
    `vertical-align:top"><img src="${esc(logo)}" width="${w}" ` +
    `height="${h}" alt="${esc(v.name)}" style="display:block;width:${w}px;` +
    `height:${h}px;border:0"></td>` : "";
  const cells = lines(v, i).map((c) => {
    const a = c.href ? `<a href="${esc(c.href)}" style="color:${t.primary};` +
      `text-decoration:none">${esc(c.text)}</a>` : esc(c.text);
    return `<tr><td style="font-size:12px;line-height:18px">${a}</td></tr>`;
  }).join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" ` +
    `border="0" dir="${v.dir}" lang="${v.lang}" style="max-width:600px;` +
    `font-family:${font};color:${t.ink};` +
    `text-align:${rtl ? "right" : "left"}">` +
    `<tr>${rtl ? "" : img}<td style="vertical-align:top;` +
    `border-${rtl ? "right" : "left"}:3px solid ${t.accent};` +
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
