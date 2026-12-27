// Film: packs a built preview and records a scroll film of a page on
// the GPU studio. The port is optional on the host: absent means "not
// configured", and `site_check` says so in a note, never a throw.
import type { MarketingAnswer } from "./common";

/** Why packing a preview was refused. */
export type MarketingPackCode =
  "not-found" | "not-yours" | "not-ready" | "too-big";

/** Why a film was not made. */
export type MarketingFilmCode =
  "not-configured" | "too-big" | "refused" | "failed";

/** One film to make: exactly one of `site` (a gzip tar of a built
 * site) or `url` (a public https page). */
export type MarketingFilmAsk = {
  site?: Uint8Array; url?: string;
  width: number; height: number; seconds: number; frames: number;
  /** Whose page it is and how the team reads it, for the row of a film
   * that may have been bought and cannot be looked up. */
  client?: string; page?: string;
};

/** A film made: the webm, its stills and what drew it. `gpu` is false
 * when the renderer is software or unknown. */
export type MarketingFilmMade = {
  video: Uint8Array; frames: Uint8Array[]; renderer: string;
  gpu: boolean; seconds: number;
  /** Call once the film is stored: until then a run that dies collects
   * the same render again instead of buying it. */
  stored?: () => void;
};

/** The film port. */
export interface MarketingFilmPort {
  /** The preview's built files as a gzip tar of at most 8 MB. */
  pack(client: string, task: string, previewId: string):
  Promise<MarketingAnswer<{ tgz: Uint8Array }, MarketingPackCode>>;
  /** Films one page. */
  film(ask: MarketingFilmAsk):
  Promise<MarketingAnswer<MarketingFilmMade, MarketingFilmCode>>;
}
