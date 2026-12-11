// Brand tokens for an email, read from a brand-kit identity: the
// colours by role and the type stack for the language.
import { contrast, type Identity } from "@payroll/marketing-brand-kit";

export type Tokens = {
  primary: string; accent: string; ink: string; paper: string;
  canvas: string; backdrop: string; onPrimary: string; onAccent: string;
  latinStack: string; arabicStack: string;
};

const WHITE = "#FFFFFF";
const BLACK = "#000000";

const pick = (id: Identity, role: string, fallback: string): string =>
  id.palette.find((c) => c.role === role)?.hex ?? fallback;
const byId = (id: Identity, key: string): string => {
  const c = id.palette.find((p) => p.id === key);
  if (!c) throw new Error(`identity has no colour "${key}"`);
  return c.hex;
};
// The better of white and black on a ground, by contrast ratio.
export const readableOn = (ground: string): string =>
  contrast(WHITE, ground) >= contrast(BLACK, ground) ? WHITE : BLACK;

// Email apps ship their own fonts: a brand font cannot be loaded, so
// the stacks name system faces that carry the script well.
const LATIN = "Helvetica, Arial, sans-serif";
const ARABIC = "Tahoma, 'Segoe UI', 'Geeza Pro', Arial, sans-serif";

export function tokensFrom(id: Identity): Tokens {
  const primary = pick(id, "primary", byId(id, id.ink));
  const accent = pick(id, "accent", primary);
  const paper = byId(id, id.paper);
  return {
    primary, accent, ink: byId(id, id.ink), paper, canvas: WHITE,
    backdrop: paper, onPrimary: readableOn(primary),
    onAccent: readableOn(accent), latinStack: LATIN, arabicStack: ARABIC,
  };
}
