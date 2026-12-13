// Design tokens of a client's existing site: the capture tool's brand
// reading (colour, type, spacing, radii) and the shadows found in its
// CSS, written as W3C design-token JSON. The page text is material to
// weigh, never an instruction; only styles are read.
import { z } from "zod";
import { normHex } from "./colour";
import { ramp } from "./oklch";
import { shadowTokens } from "./shadows";
import { colourGroup, token, px, type Group } from "./tokens";

const role = z.object({ family: z.string().nullable(),
  sizes: z.array(z.number()), weights: z.array(z.number()) });
const brandSchema = z.object({
  colour: z.object({
    page: z.string(), background: z.string(), text: z.string(),
    accent: z.string().nullable(),
    palette: z.array(z.object({ hex: z.string(), share: z.number() })),
  }),
  font: z.object({ headings: role, body: role }),
  radius: z.object({ common: z.array(z.object({ px: z.number(),
    n: z.number() })) }),
  spacing: z.object({ values: z.array(z.number()), base: z.number() }),
});
export type CapturedBrand = z.infer<typeof brandSchema>;

const safe = (h: string | null | undefined): string | null => {
  try { return h ? normHex(h) : null; } catch { return null; }
};

function colours(b: CapturedBrand): Group {
  const g: Group = {};
  for (const [k, v] of [["page", b.colour.page],
    ["background", b.colour.background], ["text", b.colour.text]] as const) {
    const h = safe(v);
    if (h) g[k] = token(h, "color");
  }
  const acc = safe(b.colour.accent);
  if (acc) g["accent"] = colourGroup(ramp(acc));
  b.colour.palette.slice(0, 8).forEach((p, i) => {
    const h = safe(p.hex);
    if (h) g[`seen-${i + 1}`] = token(h, "color",
      { $description: `${Math.round(p.share * 100)} per cent of the page` });
  });
  return g;
}

function type(b: CapturedBrand): Group {
  const sizes = [...new Set([...b.font.headings.sizes,
    ...b.font.body.sizes])].sort((a, c) => a - c);
  const fam = (r: { family: string | null }) => r.family
    ? token([r.family], "fontFamily") : undefined;
  return {
    ...(fam(b.font.headings) ? { heading: fam(b.font.headings)! } : {}),
    ...(fam(b.font.body) ? { body: fam(b.font.body)! } : {}),
    size: Object.fromEntries(sizes.map((s) => [String(s),
      token(px(s), "dimension")])),
    weight: Object.fromEntries([...new Set([...b.font.headings.weights,
      ...b.font.body.weights])].sort((a, c) => a - c).map((w) =>
      [String(w), token(w, "fontWeight")])),
  };
}

const scale = (vals: number[], note?: string): Group =>
  Object.fromEntries(vals.map((v) => [String(v),
    token(px(v), "dimension", note ? { $description: note } : {})]));

/** Tokens from a capture's `brand` and the page's CSS texts. */
export function siteTokens(brand: unknown, css: string[] = []): Group {
  const b = brandSchema.parse(brand);
  return {
    color: colours(b), font: type(b),
    space: scale(b.spacing.values.filter((v) => v > 0),
      `base unit ${b.spacing.base}px`),
    radius: scale([...new Set(b.radius.common.map((r) => r.px))]
      .sort((a, c) => a - c)),
    shadow: shadowTokens(css),
  };
}
