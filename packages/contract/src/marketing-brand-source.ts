// The brand source of a website job (LEDGER 4lu). If the client has a
// brand, we keep it: the logo, colours, fonts and tone carry on and no
// concept or design changes them. With no brand, the client is sent to
// the logo service first and the website is built from that logo.
// The signed intake carries one field, `brandSource`.
import { z } from "zod";
import { text } from "./primitives";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

/** Where a piece of the brand was taken from. */
export const MARKETING_BRAND_FROM = ["client-upload", "current-site"] as
  const;
const From = z.enum(MARKETING_BRAND_FROM);
const Hex = z.string().regex(/^[0-9A-F]{6}$/);

/** The kept logo: one file or a list of files, primary first. A string
 * that joins files with a comma or semicolon is the legacy form: it is
 * still read (see `marketingLogoFiles`) but refused at signing. */
const LogoFile = z.union([text(1, 200), z.array(text(1, 200)).min(1)
  ]);

/** The files of a kept logo, primary first: one file, a list, or a
 * legacy string joined by commas or semicolons. */
export function marketingLogoFiles(file: string | readonly string[]):
  string[] {
  const parts = (typeof file === "string" ? file.split(/[,;]/) : file)
    .flatMap((f) => f.split(/[,;]/)).map((f) => f.trim())
    .filter((f) => f.length > 0);
  return [...new Set(parts)];
}

/** Why a brand source may not be signed: a logo given as one string
 * that joins files (code `logo-file-joined`). [] when it may. */
export function marketingLogoSignProblems(source: unknown): string[] {
  const f = (source as { logo?: { file?: unknown } } | undefined)
    ?.logo?.file;
  return typeof f === "string" && marketingLogoFiles(f).length > 1
    ? ["logo-file-joined: give the logo files as a list of file names, "
      + 'logo:{file:["a.svg","b.svg"],from}, not one joined string']
    : [];
}

/** The client's typeface (LEDGER 5cu): their own font, or the pair the
 * creative director picked with the reason. The ids are the faces of
 * tools/lib/site-fonts/shelf.json; the build checks them. */
export const MarketingTypeface = z.strictObject({
  kind: z.enum(["own", "picked"]),
  latin: text(1, 80),
  arabic: text(1, 80).optional(),
  reason: text(1, 300).optional(),
});

/** The brand the client already has, as taken from them and from their
 * current site, and whether the client has confirmed it. */
export const MarketingBrandExisting = z.strictObject({
  kind: z.literal("existing"),
  logo: z.strictObject({ file: LogoFile, from: From }),
  colours: z.array(z.strictObject({ hex: Hex, from: From })).min(1),
  fonts: z.array(z.strictObject({ name: text(1, 80), from: From }))
    ,
  tone: z.array(z.strictObject({ note: text(1, 300), from: From }))
    ,
  confirmedByClient: z.boolean(),
  typeface: MarketingTypeface.optional(),
});
export type MarketingBrandExisting = z.infer<typeof MarketingBrandExisting>;

/** The client has no brand: a logo job comes first. */
export const MarketingBrandNone = z.strictObject({
  kind: z.literal("none"),
  typeface: MarketingTypeface.optional(),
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
  /** Every kept logo file, `logo` (the primary) first. */
  files: z.array(boundedText(1, MARKETING_PATH_CHARS, "path"))
    .min(1).optional(),
  colours: z.array(Hex).min(1),
});
export type MarketingBrandKept = z.infer<typeof MarketingBrandKept>;

/** The brand to keep, or null when the source does not give one yet. */
export function marketingBrandKept(source: MarketingBrandSource,
  logo?: MarketingLogoJob & { colours?: readonly string[] }):
  MarketingBrandKept | null {
  if (source.kind === "existing") {
    const files = marketingLogoFiles(source.logo.file);
    return { logo: files[0] ?? "", files,
      colours: source.colours.map((c) => c.hex) };
  }
  if (logo?.approved !== true || logo.file === undefined) return null;
  return { logo: logo.file, colours: [...(logo.colours ?? [])] };
}

const up = (h: string) => h.replace(/^#/, "").toUpperCase();

/** Whether a draft's logo is a kept one: any kept file, or a list or
 * joined string made only of kept files. */
export function marketingLogoKept(logo: string | undefined,
  kept: MarketingBrandKept): boolean {
  if (logo === undefined) return false;
  const have = marketingLogoFiles(kept.files ?? kept.logo);
  const named = marketingLogoFiles(logo);
  return named.length > 0 && named.every((f) => have.includes(f));
}

/** Whether a ground colour is dark, by its luminance (0 to 1). */
export function marketingGroundDark(hex: string): boolean {
  const m = /^#?([0-9A-Fa-f]{6})$/.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1]!, 16);
  const lin = (v: number) => (v /= 255) <= 0.03928 ? v / 12.92
    : ((v + 0.055) / 1.055) ** 2.4;
  const y = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255)
    + 0.0722 * lin(n & 255);
  return y < 0.18;
}

const FOR_DARK = /paper|light|white|revers/i;

/** The kept logo file for a concept's ground: a dark ground takes a
 * kept file meant for dark grounds (paper, light, white or reversed in
 * its name), a light ground the others, the primary first. When the
 * ground is not known, the model's file stays if it is kept, else the
 * primary. */
export function marketingLogoForGround(kept: MarketingBrandKept,
  ground: string | undefined, model?: string): string {
  const files = marketingLogoFiles(kept.files ?? kept.logo);
  if (ground !== undefined && /^#?[0-9A-Fa-f]{6}$/.test(ground.trim())) {
    const dark = marketingGroundDark(ground);
    const fit = files.filter((f) => FOR_DARK.test(f) === dark);
    if (fit.length > 0) return fit.includes(kept.logo) ? kept.logo : fit[0]!;
    return kept.logo;
  }
  return marketingLogoKept(model, kept) ? model! : kept.logo;
}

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
  if (!marketingLogoKept(c.logo, kept)) {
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
  if (!marketingLogoKept(d.logo, kept)) {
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
