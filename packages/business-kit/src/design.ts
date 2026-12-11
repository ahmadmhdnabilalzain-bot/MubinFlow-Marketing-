// Design tokens read from the signed identity. The mark is never
// redrawn: it is the lockup the brand kit already made.
import { type Identity, contrast, layout, loadRegistry,
  type Lockup }
  from "@payroll/marketing-brand-kit";
import { KitRefused, type Lang } from "./types";

export type Face = { latin: string; arabic?: string };
export type Tokens = {
  primary: string; accent: string; ink: string; paper: string;
  heading: Face; body: Face;
};

const hexOf = (id: Identity, cid: string): string => {
  const c = id.palette.find((p) => p.id === cid);
  if (!c) throw new KitRefused([`colour ${cid} is not in the palette`]);
  return c.hex.toUpperCase();
};

const NO_TYPE = "the identity has no interface type chosen";

export function tokensOf(id: Identity): Tokens {
  const type = id.type;
  if (!type) throw new KitRefused([NO_TYPE]);
  const first = (r: string) => id.palette.find((c) => c.role === r);
  const primary = (first("primary") ?? id.palette[0]!).hex.toUpperCase();
  const accent = (first("accent") ?? first("secondary"))?.hex ??
    primary;
  const face = (k: "heading" | "body"): Face => {
    const a = type.arabic?.[k];
    return { latin: type.latin[k], ...(a ? { arabic: a } : {}) };
  };
  return { primary, accent: accent.toUpperCase(),
    ink: hexOf(id, id.ink), paper: hexOf(id, id.paper),
    heading: face("heading"), body: face("body") };
}

/** Reasons the identity cannot carry this edition, or none. */
export function identityGaps(id: Identity, lang: Lang): string[] {
  const out: string[] = [];
  if (lang === "ar" && !id.wordmark.arabic) {
    out.push("the identity has no Arabic wordmark");
  }
  if (!id.type) out.push(NO_TYPE);
  else if (lang === "ar" && !id.type.arabic) {
    out.push("the identity has no Arabic type");
  }
  const r = contrast(hexOf(id, id.ink), hexOf(id, id.paper));
  if (r < 4.5) out.push(`ink on paper is ${r.toFixed(2)}:1, under 4.5:1`);
  return out;
}

/** The lockup of an edition, with its colours resolved to hex. */
export function lockupFor(id: Identity, lang: Lang): Lockup {
  return layout(id, lang === "ar" ? "arabic" : "horizontal");
}

export const colourOf = (id: Identity, cid: string): string =>
  hexOf(id, cid);

/** Text colour that reads on a ground: ink or paper, whichever wins. */
export function onGround(t: Tokens, ground: string): string {
  return contrast(t.ink, ground) >= contrast(t.paper, ground)
    ? t.ink : t.paper;
}

/** The family name a font id stands for, as an office app knows it. */
export function family(fontId: string): string {
  const f = loadRegistry().fonts.find((x) => x.id === fontId);
  if (!f) throw new KitRefused([`font ${fontId} is not in the registry`]);
  return f.family;
}
