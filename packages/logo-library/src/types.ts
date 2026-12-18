// What a logo of the library is. The marks are placeholders drawn in
// code; `rows` names the HorizonX catalogue pages each one answers
// (org/horizonx-catalogue), by the last part of the page address.

/** How a mark moves when it loads (and on hover, in a page). */
export type MarketingLogoMotion = "pop" | "turn" | "draw" | "rise"
  | "slide";

export type MarketingLogoFamily = "radial" | "stroke" | "tile" | "solid"
  | "nature" | "type";

/** The faces the placeholder names are set in (all SIL OFL 1.1). */
export type MarketingFont = "inter" | "poppins" | "dm-serif" | "abril"
  | "bebas" | "archivo" | "script" | "blackletter";

/** Where the name sits: beside the mark, in two lines beside it,
 * under it, before it, or the name above with the mark under it. */
export type MarketingLogoLayout = "side" | "split" | "stack" | "after"
  | "under";

export type MarketingLogoType = {
  font: MarketingFont;
  layout: MarketingLogoLayout;
  /** Capitals only. */
  caps?: boolean;
  /** Letter spacing in em. */
  track?: number;
  /** Capital height relative to the mark's height (default 0.34). */
  scale?: number;
  /** Stretch across (1 is none), for the wide names. */
  stretch?: number;
  /** Letters drawn as outlines instead of filled. */
  outline?: boolean;
};

export type MarketingLogo = {
  id: string;
  name: string;
  family: MarketingLogoFamily;
  /** One line on what the mark is and the feeling it gives. */
  about: string;
  /** The catalogue pages this mark answers. */
  rows: string[];
  motion: MarketingLogoMotion;
  /** Role names of the colours, in order (the recolour controls); the
   * name's ink is always one more, last, called `ink`. */
  roles: string[];
  /** The default colours, one hex per role (not counting the ink). */
  colours: string[];
  /** The artwork's size in its own units; the centre of its turning. */
  size: [number, number];
  /** What it is filed under (the library's browse list). */
  category: string;
  tags: string[];
  /** How the placeholder name is set beside the mark. */
  type: MarketingLogoType;
  /** The mark's markup, given the colours and the name (a lettermark
   * takes its initial from it); no words. */
  draw: (c: string[], name: string) => string;
};

export type MarketingLogoOptions = {
  /** One hex per role; fewer than the roles keeps the rest. */
  colours?: string[];
  /** The name set with the mark; default a placeholder. */
  name?: string;
  /** Where the name sits, instead of the logo's own way. */
  layout?: MarketingLogoLayout;
  /** The face of the name, instead of the logo's own. */
  font?: MarketingFont;
  /** `soft` (default): each colour shades gently; `flat`: as drawn. */
  finish?: "soft" | "flat";
  /** What to draw: the whole lockup (default) or the mark alone. */
  part?: "lockup" | "mark" | "name";
  /** Moving (default) or the still end state. */
  animate?: boolean;
  /** A ground behind the mark. */
  ground?: string;
  /** The width in pixels the svg asks for (height follows). */
  width?: number;
};

/** A mark as drawn: the art and who it answers. The library adds the
 * category, tags and the way its name is set (meta.ts). */
export type MarketingMark = Omit<MarketingLogo, "category" | "tags"
  | "type">;
