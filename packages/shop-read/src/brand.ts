// Colours and type: web-capture's brand tokens on the home page and
// two product pages; the colours that repeat across pages are kept.
import { capture } from "@payroll/marketing-web-capture";
import type { BrandReader, BrandTokens, Colour } from "./types";

type Palette = { hex?: string; share?: number }[];
type Raw = { colour?: { palette?: Palette; accent?: string | null };
  font?: { headings?: { family?: string | null };
    body?: { family?: string | null } } };

/** The live reader: Chromium through web-capture, phone size only. */
export function liveBrand(o: { allowLocal?: boolean } = {}): BrandReader {
  return {
    async read(url: string): Promise<BrandTokens | null> {
      const r = await capture(url, { phoneOnly: true,
        ...(o.allowLocal ? { allowLocal: true } : {}) });
      if (!r.ok) return null;
      const b = r.manifest.brand as Raw | null;
      const pal = (b?.colour?.palette ?? []).flatMap((p) =>
        typeof p.hex === "string" ? [{ hex: p.hex.toLowerCase(),
          share: p.share ?? 0 }] : []);
      return { colours: pal, accent: b?.colour?.accent ?? null,
        headingFont: b?.font?.headings?.family ?? null,
        bodyFont: b?.font?.body?.family ?? null };
    },
  };
}

const top = (m: Map<string, number>) => [...m.entries()]
  .sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

/** Keeps the colours found on at least two pages (all, if one page). */
export function repeating(reads: BrandTokens[]): {
  colours: Colour[]; headingFont: string | null;
  bodyFont: string | null } {
  const sum = new Map<string, { share: number; pages: number }>();
  for (const t of reads) {
    for (const c of new Map(t.colours.map((x) => [x.hex.toLowerCase(),
      x.share])).entries()) {
      const s = sum.get(c[0]) ?? { share: 0, pages: 0 };
      sum.set(c[0], { share: s.share + c[1], pages: s.pages + 1 });
    }
  }
  const need = reads.length >= 2 ? 2 : 1;
  const colours = [...sum.entries()].filter(([, s]) => s.pages >= need)
    .map(([hex, s]) => ({ hex, share: Math.round(s.share / reads.length
      * 1000) / 1000, pages: s.pages }))
    .sort((a, b) => b.share - a.share).slice(0, 8);
  const fonts = (k: "headingFont" | "bodyFont") => {
    const m = new Map<string, number>();
    for (const t of reads) if (t[k]) m.set(t[k], (m.get(t[k]) ?? 0) + 1);
    return top(m);
  };
  return { colours, headingFont: fonts("headingFont"),
    bodyFont: fonts("bodyFont") };
}
