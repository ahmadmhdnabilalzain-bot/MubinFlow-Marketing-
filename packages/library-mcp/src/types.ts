// Shared shapes for the library server. Everything here is plain data
// so the ranking and the tools can be tested without a server.
export type MarketingKind = "effect" | "library" | "sound" | "design";
export const MARKETING_KINDS: readonly MarketingKind[] = ["effect",
  "library", "sound", "design"];

/** How heavy an item is to ship: light is a still or a few lines of
 * CSS, rich is a live WebGL scene or a video. */
export type MarketingWeight = "light" | "standard" | "rich";

export type MarketingItem = {
  id: string;
  kind: MarketingKind;
  title: string;
  summary: string;
  tags: string[];
  moods: string[];
  stacks: string[];
  weight: MarketingWeight;
  /** Where the full text lives, relative to the repository root. */
  source: string;
  url?: string;
  sector?: string;
  /** Full entry text, kept for web entries only. */
  text?: string;
  /** Set for effects: the card-picture atlas is optional or not. */
  needsPictures?: boolean;
};

/** What the caller wants: all parts optional, none paid for. */
export type MarketingBrief = {
  /** Brand or sector words ("Dubai dental clinic"). */
  brand?: string;
  /** Build stacks wanted ("html", "react", "svelte", "three"). */
  stack?: string[];
  /** Feelings wanted ("calm", "bold", "dark"). */
  mood?: string[];
  /** The ceiling on weight: light, standard or rich (premium). */
  quality?: MarketingWeight;
  /** Free words that must show up in the item. */
  text?: string;
  kinds?: MarketingKind[];
};

export type MarketingHit = {
  item: MarketingItem;
  score: number;
  reasons: string[];
};

export type MarketingFault = {
  ok: false;
  error: { code: string; message: string; hint?: string };
};
export type MarketingOk<T> = { ok: true } & T;
export type MarketingResult<T> = MarketingOk<T> | MarketingFault;

export const marketingFault = (code: string, message: string,
  hint?: string): MarketingFault => ({ ok: false, error: hint === undefined
  ? { code, message } : { code, message, hint } });
