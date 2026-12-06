// What a Higgsfield catalogue row, a route and a listing hold.

/** The kinds of job a Higgsfield workflow does, as its page words it. */
export type HfKind =
  | "picture" | "picture-edit" | "film-words" | "film-picture"
  | "film-frames" | "film-refs" | "film-edit" | "film-extend"
  | "film-motion" | "film-swap" | "train";

/** The request fields a model's page names, for the ones the adapter
 * fills. A field absent here is not sent. */
export type HfFields = {
  prompt?: string; secs?: string; res?: string; ratio?: string;
  seed?: string; sound?: string; first?: string; last?: string;
  pics?: string;
};

/** One workflow of one model, as its own page lists it. */
export type HfModel = {
  /** The endpoint id: the path after api.higgsfield.ai. */
  id: string;
  name: string;
  kind: HfKind;
  /** The page it was read from. */
  page: string;
  f: HfFields;
  /** Resolution tiers, ratios, lengths (min, max) as the page gives
   * them; `slist` where the page lists the lengths one by one. */
  res?: string[]; ratios?: string[]; secs?: number[]; slist?: number[];
  /** Sound: "param" (a field the request sets) or "none" (no field). */
  snd: "param" | "none";
  /** Most reference pictures (or 1 for a single picture field), and
   * the films and audio files it takes; absent where the page gives
   * none: not found. */
  pics?: number; videos?: number; audios?: number;
  /** A required field the sheet cannot fill: the row is refused. */
  needs?: string[];
};

/** A model the console lists and the pages for developers do not
 * document: no request schema was read, so the adapter refuses it. */
export type HfListed = {
  id: string; name: string; maker: string; kind: HfKind; state: string;
  micros: number; unit: "second" | "picture"; basis: "exact" | "from";
};

/** A model the owner or a ranking named that the interface does not
 * serve, with what was looked for and where. */
export type HfNotServed = { name: string; looked: string; said: string };

/** What a routing row rests on. */
export type HfSource =
  | { kind: "ranking"; name: string; readOn: string; note?: string }
  | { kind: "page"; name: string; readOn: string; note?: string }
  | { kind: "own-test"; ranOn: string; note?: string };

/** One choice in an ordered list for a job. */
export type HfRouteRow = {
  model: string; why: string; source: HfSource;
  /** "ranking, not yet our own test" until a bench run replaces it. */
  status: "ranking, not yet our own test" | "own test";
};

/** The kinds of job the routing table answers. */
export type HfJob =
  | "product-alone" | "product-in-scene" | "people" | "food"
  | "interior" | "character-across-shots" | "words-on-picture"
  | "film-from-still" | "film-from-words" | "speaking-to-camera";
