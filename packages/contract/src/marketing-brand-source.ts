// The brand source of a website job (LEDGER 4lu). If the client has a
// brand, we keep it: the logo, colours, fonts and tone carry on and no
// concept or design changes them. With no brand, the client is sent to
// the logo service first and the website is built from that logo.
// The signed intake carries one field, `brandSource`.
import { z } from "zod";
import { text } from "./primitives";

/** Where a piece of the brand was taken from. */
export const MARKETING_BRAND_FROM = ["client-upload", "current-site"] as
  const;
const From = z.enum(MARKETING_BRAND_FROM);
const Hex = z.string().regex(/^[0-9A-F]{6}$/);

/** The brand the client already has, as taken from them and from their
 * current site, and whether the client has confirmed it. */
export const MarketingBrandExisting = z.strictObject({
  kind: z.literal("existing"),
  logo: z.strictObject({ file: text(1, 200), from: From }),
  colours: z.array(z.strictObject({ hex: Hex, from: From })).min(1).max(8),
  fonts: z.array(z.strictObject({ name: text(1, 80), from: From }))
    .max(6),
  tone: z.array(z.strictObject({ note: text(1, 300), from: From }))
    .max(6),
  confirmedByClient: z.boolean(),
});
export type MarketingBrandExisting = z.infer<typeof MarketingBrandExisting>;

/** The client has no brand: a logo job comes first. */
export const MarketingBrandNone = z.strictObject({
  kind: z.literal("none"),
});

/** The brand source: an existing brand, or none. */
export const MarketingBrandSource = z.discriminatedUnion("kind",
  [MarketingBrandExisting, MarketingBrandNone]);
export type MarketingBrandSource = z.infer<typeof MarketingBrandSource>;

/** What the website job knows of the logo job when the brand is none. */
export type MarketingLogoJob = { delivered: boolean; approved: boolean;
  file?: string | undefined };

/** Why a brand source does not let the job reach concepts; [] when it
 * does. An existing brand needs the client's confirmation; none needs a
 * logo delivered and approved by the client. */
export function marketingBrandSourceProblems(source: unknown,
  logo?: MarketingLogoJob): string[] {
  const r = MarketingBrandSource.safeParse(source);
  if (!r.success) return ["brand source: not recorded, or not valid"];
  if (r.data.kind === "existing") {
    return r.data.confirmedByClient ? []
      : ["brand source: the client has not confirmed the brand"];
  }
  if (logo?.delivered !== true) {
    return ["brand source: none; the logo job comes first and is not "
      + "delivered"];
  }
  return logo.approved === true ? []
    : ["brand source: the logo is delivered but the client has not "
      + "approved it"];
}

/** The brand a concept or design must keep: its logo file and colours.
 * An existing brand is the recorded one; with none, it is the approved
 * logo of the logo job and its colours. */
export const MarketingBrandKept = z.strictObject({
  logo: text(1, 200),
  colours: z.array(Hex).min(1).max(8),
});
export type MarketingBrandKept = z.infer<typeof MarketingBrandKept>;

/** The brand to keep, or null when the source does not give one yet. */
export function marketingBrandKept(source: MarketingBrandSource,
  logo?: MarketingLogoJob & { colours?: readonly string[] }):
  MarketingBrandKept | null {
  if (source.kind === "existing") {
    return { logo: source.logo.file,
      colours: source.colours.map((c) => c.hex) };
  }
  if (logo?.approved !== true || logo.file === undefined) return null;
  return { logo: logo.file, colours: [...(logo.colours ?? [])] };
}

const up = (h: string) => h.replace(/^#/, "").toUpperCase();

/** Why a concept's palette does not keep the brand: each brand colour
 * is in it, and the logo is the recorded one. */
export function marketingConceptBrandProblems(
  c: { id: string; palette: readonly string[]; logo?: string | undefined },
  kept: MarketingBrandKept): string[] {
  const out: string[] = [];
  const have = new Set(c.palette.map(up));
  for (const h of kept.colours.map(up)) {
    if (!have.has(h)) {
      out.push(`concept ${c.id}: the brand colour ${h} is not in its `
        + "palette; an existing brand is kept");
    }
  }
  if (c.logo !== kept.logo) {
    out.push(c.logo === undefined
      ? `concept ${c.id}: it does not carry the recorded logo`
      : `concept ${c.id}: it replaces the logo; an existing brand is kept`);
  }
  return out;
}

/** Why a website design does not carry the brand: the recorded logo and
 * every brand colour. */
export function marketingDesignBrandProblems(
  d: { logo?: string | undefined; colours?: readonly string[] | undefined },
  kept: MarketingBrandKept): string[] {
  const out: string[] = [];
  if (d.logo !== kept.logo) {
    out.push(d.logo === undefined
      ? "website design: it does not carry the recorded logo"
      : "website design: it replaces the logo; an existing brand is kept");
  }
  const have = new Set((d.colours ?? []).map(up));
  for (const h of kept.colours.map(up)) {
    if (!have.has(h)) {
      out.push(`website design: the brand colour ${h} is not in its `
        + "palette; an existing brand is kept");
    }
  }
  return out;
}
