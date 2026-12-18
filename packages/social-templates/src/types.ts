// The shapes of the social templates: a client's brand, the copy of one
// slide, the families a sector may draw from and what a render returns.

export const MARKETING_SECTORS = ["hospitality", "retail",
  "professional", "property"] as const;
export type MarketingSector = (typeof MARKETING_SECTORS)[number];

/** Layouts a family draws: a feed post, the three carousel slides and
 * one story frame (three frames share it, told apart by `frame`). */
export const MARKETING_ROLES = ["post", "cover", "inner", "closing",
  "story"] as const;
export type MarketingRole = (typeof MARKETING_ROLES)[number];

/** Feed 1:1 and 4:5, story 9:16: the sizes the networks deliver. */
export const MARKETING_SHAPES = {
  "1:1": { w: 1080, h: 1080 },
  "4:5": { w: 1080, h: 1350 },
  "9:16": { w: 1080, h: 1920 },
} as const;
export type MarketingShape = keyof typeof MARKETING_SHAPES;

export type Lang = "en" | "ar";

export interface SocialBrand {
  name: string;
  /** Hex, six digits. `ground` is the paper, `ink` the text on it. */
  colours: { ground: string; ink: string; accent: string;
    accentInk?: string };
  /** The client's own mark as SVG markup; the name is set if absent. */
  logoSvg?: string;
  /** Shown on the closing slide, e.g. `@brand.ae`. */
  handle?: string;
}

/** What one slide says. Limits are in MARKETING_LIMITS. */
export interface SlideCopy {
  headline: string;
  kicker?: string;
  body?: string;
  cta?: string;
  /** A figure the slide leans on, e.g. "24 h" or "AED 49". */
  stat?: string;
}

export const MARKETING_LIMITS = { headline: 70, kicker: 28, body: 140,
  cta: 24, stat: 12 } as const;

export interface SlideInput {
  role: MarketingRole;
  shape: MarketingShape;
  lang: Lang;
  brand: SocialBrand;
  family: string;
  /** A studio proof of a held family; a client never sets it. */
  proof?: boolean;
  copy: SlideCopy;
  /** The picture for this slide as a file path; none draws brand art. */
  photo?: string | null;
  /** The business the sample is for. When set the picture must carry
   * a tag naming the same business (LEDGER 4og), or the slide is refused. */
  business?: string;
  /** 1-based place in a carousel or story, and how many there are. */
  index?: number;
  total?: number;
}

export interface Box { w: number; lines: number; max: number; min: number }

export interface FamilyDef {
  id: string;
  sector: MarketingSector;
  /** A short name for the look, for people choosing. */
  look: string;
  latin: FontKey;
  arabic: FontKey;
  /** Average glyph width in ems, for families set in capitals. */
  em?: number;
  css: string;
  /** Headline box per role, as a share of the slide width. */
  boxes: Record<MarketingRole, Box>;
  html: Record<MarketingRole, string>;
}

export type FontKey = "fraunces" | "bricolage" | "roboto" | "kufi"
  | "noto";

export interface Rendered {
  file: string; width: number; height: number;
  /** Elements whose text did not fit their box, named by selector. */
  overflow: string[];
}
