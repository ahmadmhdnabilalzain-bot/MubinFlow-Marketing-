// The editable card template (4hy): the client's colours and lockup as
// vectors, with the name, title and contact lines as live text, so that
// the client or any print shop can add a person. 90 x 50 mm, 3 mm bleed.
import type { Identity } from "@payroll/marketing-brand-kit";
import { tokensOf } from "./design";
import type { View } from "./gate";
import type { Made } from "./kit-print";
import { MM, lockupItems, mm } from "./page";
import { opsPath } from "./svg-path";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");

function template(id: Identity, v: View): string {
  const t = tokensOf(id), rtl = v.dir === "rtl";
  // the colours of the printed card: logo and name in the brand colour
  const brand = t.primary, ink = t.ink;
  const x = rtl ? mm(90 - 7) : mm(7), B = mm(3);
  const logo = lockupItems(id, v.lang, x, mm(6), mm(7.5), brand, rtl, true)
    .items.map((i) => `<path fill="${i.hex}" d="${opsPath(i.cmds)}"/>`);
  const family = v.lang === "ar" ? "IBM Plex Sans Arabic" : "Inter";
  // on the Arabic face a number, e-mail or address still reads left to
  // right, ending on the same right edge
  const line = (id2: string, text: string, y: number, pt: number,
    fill = ink, latin = false) => {
    const way = !rtl ? 'text-anchor="start"' : latin
      ? 'direction="ltr" text-anchor="end"'
      : 'direction="rtl" text-anchor="start"';
    const at = `x="${x.toFixed(2)}" y="${mm(y).toFixed(2)}"`;
    return `<text id="${id2}" ${at} ` +
      `font-family="${family}" font-weight="700" ` + `font-size="${pt}" ` +
      `fill="${fill}" ${way}>${esc(text)}</text>`;
  };
  const w = mm(96), h = mm(56);
  return `<svg xmlns="http://www.w3.org/2000/svg" ` +
    `width="${(w / MM).toFixed(0)}mm" height="${(h / MM).toFixed(0)}mm" ` +
    `viewBox="${-B} ${-B} ${w} ${h}">` +
    `<rect x="${-B}" y="${-B}" width="${w}" height="${h}" ` +
    `fill="${t.paper}"/>${logo.join("")}` +
    line("name", "[Name]", 21, 12, brand) + line("title", "[Title]", 26, 8) +
    line("phone", v.phones[0]!, 33, 7, ink, true) +
    line("email", v.email, 36.5, 7, ink, true) +
    (v.web ? line("web", v.web.replace(/^https?:\/\/(www\.)?/i, "")
      .replace(/\/$/, ""), 40, 7, ink, true) : "") + "</svg>\n";
}

/** One template per language of the order. */
export const cardTemplates = (id: Identity, vs: View[]): Made[] =>
  vs.map((v) => ({ path: `template/card-template-${v.lang}.svg`,
    bytes: Buffer.from(template(id, v)),
    checks: [] }));
