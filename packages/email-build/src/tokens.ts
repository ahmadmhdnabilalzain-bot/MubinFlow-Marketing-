// Brand tokens for an email, read from a brand-kit identity: the
// colours by role, a dark-mode set, and the type stacks per language.
import { contrast, type Identity } from "@payroll/marketing-brand-kit";

export type Dark = {
  backdrop: string; canvas: string; panel: string; ink: string;
  muted: string; head: string; button: string; onButton: string;
  accent: string; rule: string;
};
export type Tokens = {
  primary: string; accent: string; ink: string; paper: string;
  canvas: string; backdrop: string; onPrimary: string; onAccent: string;
  latinStack: string; arabicStack: string; displayStack: string;
  muted: string; eyebrow: string; dark: Dark;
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

const chan = (h: string): number[] =>
  [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** `a` moved `t` (0 to 1) of the way towards `b`. */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [chan(a), chan(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i]! - v) * t)
    .toString(16).padStart(2, "0")).join("").toUpperCase();
}
/** `c` moved towards white or black, whichever reads on `ground`,
 * until it holds `min`:1 against it (a brand colour kept as near to
 * itself as that allows). */
export function legibleOn(c: string, ground: string, min = 4.5): string {
  const to = readableOn(ground);
  for (let s = 0; s <= 20; s++) {
    const v = mix(c, to, s / 20);
    if (contrast(v, ground) >= min) return v;
  }
  return to;
}

// Email apps ship their own fonts and cannot load ours, so each stack
// leads with the house face (used where it is installed) and falls back
// to system faces that carry the script well.
// Names are left unquoted: the renderer would escape the quotes, and a
// run of plain words is valid CSS.
const LATIN = "Inter Display, SF Pro Display, Helvetica, Arial, "
  + "sans-serif";
const DISPLAY = "Georgia, Times New Roman, Times, serif";
const ARABIC = "IBM Plex Sans Arabic, SF Arabic, Tahoma, "
  + "Segoe UI, Geeza Pro, Arial, sans-serif";
// Dark-mode voids sit in the house band (#070709 to #0D0D11).
const VOID = "#08080A";
const VOID_RAISED = "#0A0A0E";

function darkSet(primary: string, accent: string, paper: string): Dark {
  const canvas = VOID_RAISED;
  const panel = mix(primary, BLACK, 0.62);
  const ink = mix(paper, WHITE, 0.35);
  const button = legibleOn(accent, canvas, 4.5);
  return {
    backdrop: VOID, canvas, panel, ink,
    muted: mix(ink, canvas, 0.32),
    head: legibleOn(mix(paper, WHITE, 0.2), canvas, 7),
    button, onButton: readableOn(button),
    accent: legibleOn(accent, panel, 4.5), rule: mix(canvas, WHITE, 0.16),
  };
}

export function tokensFrom(id: Identity): Tokens {
  const primary = pick(id, "primary", byId(id, id.ink));
  const accent = pick(id, "accent", primary);
  const paper = byId(id, id.paper);
  const ink = byId(id, id.ink);
  return {
    primary, accent, ink, paper, canvas: WHITE,
    backdrop: paper, onPrimary: readableOn(primary),
    onAccent: readableOn(accent), latinStack: LATIN, arabicStack: ARABIC,
    displayStack: DISPLAY, muted: mix(ink, WHITE, 0.32),
    eyebrow: legibleOn(accent, primary, 4.5),
    dark: darkSet(primary, accent, paper),
  };
}
