// The brand guide: a paged document built from the decision. Thirteen
// pages that scale with the window and print as A4 landscape: cover,
// idea, logo, clear space, family, colour, pairs, type, imagery, device,
// applications, misuse and a closing checklist. Words come from the
// signed `story` when there is one; otherwise the guide says only what
// the files themselves show.
import { faces, guideCss } from "./guide-css";
import { type Ctx, esc } from "./guide-parts";
import { colour, cover, family, idea, logo, pairs, space }
  from "./guide-pages";
import { applications, closing, device, imagery, misuse, type }
  from "./guide-pages2";
import { arabize } from "./guide-ar";
import type { Lockup } from "./lockups";
import type { Identity } from "./types";

const TOTAL = 13;

// Two style attributes on one element become one.
const merged = (pages: string[]): string =>
  pages.join("").replace(/(style="[^"]*)"\s+style="/g, "$1;");

/** `images` are data addresses of pictures for the imagery page. */
export function guideHtml(id: Identity, lockups: Lockup[],
  images: string[] = [], lang: "en" | "ar" = "en"): string {
  const f = faces(id);
  const c: Ctx = { id, lockups, total: TOTAL, images, lang,
    face: { head: f.head } };
  const pages = [cover, idea, logo, space, family, colour, pairs, type,
    imagery, device, applications, misuse, closing].map((p) => p(c));
  const html = `<!doctype html><html lang="${lang}" dir="${lang === "ar" ?
    "rtl" : "ltr"}"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<title>${esc(id.name)}: brand guide</title>` +
    `<style>${guideCss(id, f, lang)}</style></head><body>` +
    `${merged(pages)}</body></html>\n`;
  return lang === "ar" ? arabize(html) : html;
}
