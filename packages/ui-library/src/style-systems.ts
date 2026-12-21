// Style systems a website maker picks per brief: each is a whole set
// (type, colour, spacing, motion, icon stroke, texture, backdrop), kept
// in the format the theme already has (MarketingTheme) plus the sets the
// theme does not carry. Fonts: one Latin and one Arabic family each.
import { marketingThemeVars, type MarketingTheme } from "./theme";

export type MarketingStyleSystem = {
  id: string; name: string; about: string;
  /** Industries and moods it suits; the picker scores on these. */
  fits: string[]; mood: string[]; dark: boolean;
  theme: MarketingTheme;
  type: { ratio: number; leading: number; displayWeight: number;
    bodyWeight: number; displayTracking: string };
  /** Spacing in theme.space units. */
  rhythm: { section: number; gap: number; measure: number };
  icon: { stroke: number; cap: "round" | "butt"; opacity: number };
  /** A material of tools/texture-pack.mjs and a shader of the library. */
  texture: string; backdrop: { shader: string; look: string };
};

const SANS = "ui-sans-serif, system-ui, sans-serif";
const SERIF = "ui-serif, Georgia, serif";
const PLEX_AR = '"IBM Plex Sans Arabic", system-ui, sans-serif';
const NASKH_AR = '"Noto Naskh Arabic", system-ui, serif';
const EASE = { soft: "cubic-bezier(.2,0,0,1)", out: "cubic-bezier(.16,1,.3,1)",
  calm: "cubic-bezier(.22,1,.36,1)", firm: "cubic-bezier(.3,0,0,1)" };

type Seed = { id: string; name: string; about: string; fits: string[];
  mood: string[]; c: [string, string, string, string]; latin: string;
  arabic: string; radius: [number, number, number]; space: number;
  ms: [number, number]; ease: string };

function theme(s: Seed): MarketingTheme {
  return { name: s.name, ink: s.c[0], paper: s.c[1], accent: s.c[2],
    onAccent: s.c[3], fontLatin: s.latin, fontArabic: s.arabic,
    radius: s.radius, space: s.space,
    motion: { fastMs: s.ms[0], slowMs: s.ms[1], easing: s.ease } };
}

type Rest = Pick<MarketingStyleSystem, "type" | "rhythm" | "icon"
  | "texture" | "backdrop"> & { dark?: boolean };
const make = (s: Seed, r: Rest): MarketingStyleSystem => ({
  id: s.id, name: s.name, about: s.about, fits: s.fits, mood: s.mood,
  dark: r.dark ?? false, theme: theme(s), type: r.type, rhythm: r.rhythm,
  icon: r.icon, texture: r.texture, backdrop: r.backdrop });

const T = (ratio: number, leading: number, dw: number, bw: number,
  tr: string) => ({ ratio, leading, displayWeight: dw, bodyWeight: bw,
  displayTracking: tr });
const I = (stroke: number, cap: "round" | "butt", opacity: number) =>
  ({ stroke, cap, opacity });

export const MARKETING_STYLE_SYSTEMS: readonly MarketingStyleSystem[] = [
  make({ id: "gulf-editorial", name: "Gulf editorial",
    about: "A warm printed-page feel: serif headlines, cream, deep green.",
    fits: ["hospitality", "retail", "clinic"], mood: ["warm", "classic"],
    c: ["#1b2a22", "#f6f1e6", "#1f5a43", "#f6f1e6"],
    latin: `"Fraunces", ${SERIF}`, arabic: NASKH_AR,
    radius: [2, 4, 8], space: 8, ms: [160, 480], ease: EASE.calm },
  { type: T(1.25, 1.55, 600, 400, "-0.01em"),
    rhythm: { section: 12, gap: 3, measure: 68 }, icon: I(1.25, "round", 0.7),
    texture: "limestone-honed", backdrop: { shader: "dust-motes",
      look: "dust-motes-rose" } }),
  make({ id: "dune-minimal", name: "Dune minimal",
    about: "Sand and umber, wide margins, almost no ornament.",
    fits: ["real-estate", "travel", "retail"], mood: ["calm", "minimal"],
    c: ["#2a1d12", "#f4ede0", "#8a5a22", "#f4ede0"],
    latin: `"DM Sans", ${SANS}`, arabic: PLEX_AR,
    radius: [0, 2, 4], space: 10, ms: [200, 600], ease: EASE.calm },
  { type: T(1.2, 1.6, 600, 400, "-0.005em"),
    rhythm: { section: 16, gap: 4, measure: 64 }, icon: I(1, "butt", 0.65),
    texture: "dune-crest-wind", backdrop: { shader: "dune-bands",
      look: "dune-bands-dune" } }),
  make({ id: "lagoon-clinic", name: "Lagoon clinic",
    about: "Clean teal on pale mint: airy, trustworthy, easy to read.",
    fits: ["clinic", "dental", "wellness"], mood: ["clean", "trust"],
    c: ["#0b2a33", "#f1f8f6", "#0f6b73", "#f1f8f6"],
    latin: `"Inter Display", ${SANS}`, arabic: PLEX_AR,
    radius: [4, 8, 14], space: 8, ms: [150, 400], ease: EASE.soft },
  { type: T(1.25, 1.6, 600, 400, "-0.01em"),
    rhythm: { section: 12, gap: 3, measure: 66 }, icon: I(1.25, "round", 0.75),
    texture: "glass-frosted", backdrop: { shader: "pond-rings",
      look: "pond-rings-lagoon" } }),
  make({ id: "midnight-atelier", name: "Midnight atelier",
    about: "A dark room with one gold light: for luxury and craft.",
    fits: ["jewellery", "fashion", "hospitality"], mood: ["luxury", "dark"],
    c: ["#f4f6f8", "#08080a", "#e0b872", "#08080a"],
    latin: `"Cormorant Garamond", ${SERIF}`, arabic: NASKH_AR,
    radius: [0, 2, 6], space: 8, ms: [180, 560], ease: EASE.out },
  { dark: true, type: T(1.333, 1.5, 600, 400, "0.01em"),
    rhythm: { section: 14, gap: 4, measure: 60 }, icon: I(1, "round", 0.7),
    texture: "marble-nero-gold", backdrop: { shader: "ember-rise",
      look: "ember-rise-dune" } }),
  make({ id: "rose-salon", name: "Rose salon",
    about: "Aubergine and dusk rose: soft, personal, a little editorial.",
    fits: ["beauty", "fashion", "wellness"], mood: ["soft", "personal"],
    c: ["#2a1426", "#fbf3ef", "#9a3f5e", "#fbf3ef"],
    latin: `"Instrument Serif", ${SERIF}`, arabic: NASKH_AR,
    radius: [4, 10, 20], space: 8, ms: [170, 480], ease: EASE.calm },
  { type: T(1.25, 1.55, 600, 400, "-0.01em"),
    rhythm: { section: 12, gap: 3, measure: 62 }, icon: I(1.25, "round", 0.7),
    texture: "fabric-velvet-ink", backdrop: { shader: "swell-layers",
      look: "swell-layers-rose" } }),
  make({ id: "souk-ledger", name: "Souk ledger",
    about: "Dense and busy like a trade counter: numbers first, amber accent.",
    fits: ["trade", "retail", "food"], mood: ["busy", "practical"],
    c: ["#1f1a14", "#f3ecdc", "#a64a14", "#fbf5e8"],
    latin: `"IBM Plex Sans", ${SANS}`, arabic: PLEX_AR,
    radius: [2, 4, 6], space: 6, ms: [120, 300], ease: EASE.firm },
  { type: T(1.2, 1.5, 700, 400, "0em"),
    rhythm: { section: 8, gap: 2, measure: 72 }, icon: I(1.25, "butt", 0.8),
    texture: "copper-hammered", backdrop: { shader: "hatch-drift",
      look: "hatch-drift-dune" } }),
  make({ id: "atlas-bold", name: "Atlas bold",
    about: "Large confident type on cool paper with one cobalt accent.",
    fits: ["tech", "finance", "education"], mood: ["bold", "modern"],
    c: ["#0d1424", "#f2f4f8", "#1b3bd1", "#f2f4f8"],
    latin: `"Inter Display", ${SANS}`, arabic: PLEX_AR,
    radius: [4, 6, 12], space: 8, ms: [140, 380], ease: EASE.out },
  { type: T(1.5, 1.4, 700, 400, "-0.025em"),
    rhythm: { section: 14, gap: 3, measure: 58 }, icon: I(1.25, "round", 0.8),
    texture: "aluminium-anodised-ink", backdrop: { shader: "cymatic-plate",
      look: "cymatic-plate-cool" } }),
  make({ id: "quiet-gallery", name: "Quiet gallery",
    about: "Neutral and still, so the work on show carries the page.",
    fits: ["art", "architecture", "photography"], mood: ["calm", "minimal"],
    c: ["#22211f", "#f5f4f1", "#4a4741", "#f5f4f1"],
    latin: `"Manrope", ${SANS}`, arabic: PLEX_AR,
    radius: [0, 0, 2], space: 12, ms: [220, 700], ease: EASE.calm },
  { type: T(1.2, 1.65, 500, 400, "0em"),
    rhythm: { section: 18, gap: 4, measure: 62 }, icon: I(1, "butt", 0.6),
    texture: "plaster-lime-rough", backdrop: { shader: "contour-flow",
      look: "contour-flow-night" } }),
  make({ id: "harbour-navy", name: "Harbour navy",
    about: "Deep navy with brass: formal, steady, for services and law.",
    fits: ["legal", "finance", "logistics"], mood: ["formal", "trust"],
    c: ["#0e2036", "#eef1f4", "#7a5a1e", "#eef1f4"],
    latin: `"IBM Plex Sans", ${SANS}`, arabic: PLEX_AR,
    radius: [2, 4, 8], space: 8, ms: [150, 420], ease: EASE.soft },
  { type: T(1.25, 1.55, 600, 400, "-0.01em"),
    rhythm: { section: 12, gap: 3, measure: 66 }, icon: I(1.25, "round", 0.75),
    texture: "steel-tread-plate", backdrop: { shader: "thread-field",
      look: "thread-field-cool" } }),
  make({ id: "orchard-fresh", name: "Orchard fresh",
    about: "Olive on cream: natural, friendly, good for food and grocers.",
    fits: ["food", "grocery", "wellness"], mood: ["fresh", "friendly"],
    c: ["#1d2616", "#f4f3e6", "#4f6b22", "#f4f3e6"],
    latin: `"DM Sans", ${SANS}`, arabic: PLEX_AR,
    radius: [6, 12, 20], space: 8, ms: [150, 420], ease: EASE.soft },
  { type: T(1.25, 1.6, 600, 400, "-0.01em"),
    rhythm: { section: 10, gap: 3, measure: 64 }, icon: I(1.25, "round", 0.75),
    texture: "cork-granulated", backdrop: { shader: "star-drift",
      look: "star-drift-lagoon" } }),
  make({ id: "void-signal", name: "Void signal",
    about: "A near-black stage with one cool light, for software and AI.",
    fits: ["tech", "ai", "gaming"], mood: ["dark", "technical"],
    c: ["#eef1f6", "#0b0b0f", "#a9b4ff", "#08080a"],
    latin: `"Inter Display", ${SANS}`, arabic: PLEX_AR,
    radius: [4, 8, 12], space: 8, ms: [130, 360], ease: EASE.out },
  { dark: true, type: T(1.333, 1.5, 600, 400, "-0.02em"),
    rhythm: { section: 12, gap: 3, measure: 60 }, icon: I(1, "round", 0.7),
    texture: "carbon-fibre-twill", backdrop: { shader: "rain-glass",
      look: "rain-glass-night" } }),
];

export function marketingStyleById(id: string): MarketingStyleSystem {
  const s = MARKETING_STYLE_SYSTEMS.find((x) => x.id === id);
  if (!s) throw new Error(`no such style: ${id}`);
  return s;
}

export type MarketingStyleBrief = { industry?: string; mood?: string[];
  dark?: boolean };

/** The best style for a brief: industry counts most, then each mood
 * word, then dark or light. Ties go to the first in the list. */
export function marketingStyleFor(b: MarketingStyleBrief):
  MarketingStyleSystem {
  const score = (s: MarketingStyleSystem) =>
    (b.industry && s.fits.includes(b.industry) ? 4 : 0)
    + (b.mood ?? []).filter((m) => s.mood.includes(m)).length * 2
    + (b.dark === undefined ? 0 : b.dark === s.dark ? 1 : -3);
  return [...MARKETING_STYLE_SYSTEMS].sort((x, y) => score(y) - score(x)
    || MARKETING_STYLE_SYSTEMS.indexOf(x)
      - MARKETING_STYLE_SYSTEMS.indexOf(y))[0]!;
}

/** CSS custom properties of a style: the theme's own, plus the type,
 * spacing and icon sets (all in the page's tokens, none in px of a
 * component). */
export function marketingStyleVars(id: string): Record<string, string> {
  const s = marketingStyleById(id);
  return { ...marketingThemeVars(s.theme),
    "--mf-type-ratio": String(s.type.ratio),
    "--mf-leading": String(s.type.leading),
    "--mf-w-display": String(s.type.displayWeight),
    "--mf-w-body": String(s.type.bodyWeight),
    "--mf-track-display": s.type.displayTracking,
    "--mf-section": `${s.rhythm.section * s.theme.space}px`,
    "--mf-gap": `${s.rhythm.gap * s.theme.space}px`,
    "--mf-measure": `${s.rhythm.measure}ch`,
    "--mf-icon-stroke": String(s.icon.stroke),
    "--mf-icon-cap": s.icon.cap,
    "--mf-icon-opacity": String(s.icon.opacity) };
}
