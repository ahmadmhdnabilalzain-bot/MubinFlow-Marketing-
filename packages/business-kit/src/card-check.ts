// Reads the digital card page back: no script or outside fetch, right
// direction, the save button's vCard is the QR's vCard, and the QR
// reads back. A page that fails any of this is never written.
import type { Check } from "@payroll/marketing-brand-kit";
import { done } from "./checks";
import { scanBack } from "./qr";
import { parseVcard } from "./vcard";

export function cardPageCheck(name: string, html: string, lang: string,
  must: string[]): Check {
  const bad: string[] = [];
  for (const [re, what] of [[/<script/i, "a script"],
    [/<iframe/i, "a frame"], [/<link /i, "a linked sheet"],
    [/(src|srcset)="https?:/i, "an image fetched from outside"],
    [/url\(\s*['"]?https?:/i, "a font or image fetched from outside"],
    [/width="1"\s+height="1"/i, "a one-pixel image"]] as
    [RegExp, string][]) if (re.test(html)) bad.push(`${name}: ${what}`);
  if (!new RegExp(`<html lang="${lang}" dir="${lang === "ar" ?
    "rtl" : "ltr"}"`).test(html)) bad.push(`${name}: wrong lang or dir`);
  for (const m of html.matchAll(/href="([^"]*)"/g)) {
    if (!/^(https:|mailto:|tel:\+|data:text\/vcard)/.test(m[1]!)) {
      bad.push(`${name}: link ${m[1]!.slice(0, 40)}`);
    }
  }
  const dl = /href="data:text\/vcard;charset=utf-8,([^"]+)"/.exec(html);
  const vc = dl ? decodeURIComponent(dl[1]!) : "";
  if (!vc) bad.push(`${name}: no save-contact vCard`);
  else {
    if (parseVcard(vc)[1]?.value !== "4.0") bad.push(`${name}: not vCard 4`);
    const svg = /<svg[\s\S]*<\/svg>/.exec(html)?.[0] ?? "";
    if (!scanBack(svg, vc).ok) bad.push(`${name}: QR does not read back ` +
      "as the vCard");
  }
  for (const s of must) if (!html.includes(s)) bad.push(`${name}: no "${s}"`);
  return done(`card-page:${name}`, bad, ["offline, QR read back"]);
}
