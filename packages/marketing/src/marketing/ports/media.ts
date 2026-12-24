// Media: analyse a file, render lettering, and generate with an
// estimate before the call and the actual cost after. The real form
// is a later unit; the off form refuses with `not-connected`.
import type {
  MarketingAnalysis, MarketingMediaKind, MarketingMediaStep,
  MarketingOutputProfile, MarketingRenderMode, MarketingRenderOutput,
  MarketingRenderRoute, MarketingUsdMicros,
} from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why Media refused. */
export type MarketingMediaCode =
  | "not-connected" | "invalid-input" | "not-found" | "client-mismatch"
  | "render-refused"; // the render service's own words, as data

/** One paid call, as the engine asks for it. */
export type MarketingMediaRequest = {
  piece: string; step: MarketingMediaStep; stepId: string;
  component: string; kind: MarketingMediaKind;
  provider: string; model: string;
  requestSheet: string; asked: MarketingOutputProfile;
  /** True only when the client's brief asks for a 4K still in
   * writing; films are 1080p or 720p only (5ay). */
  fourK?: boolean;
  /** How long the model thinks before a picture, where it takes it. */
  thinking?: "minimal" | "medium" | "high";
  /** A picture's background, where the model takes it. */
  background?: "auto" | "transparent" | "opaque";
  /** A special job: upscale, a layered SVG or a split into layers. */
  task?: "upscale" | "svg_layering" | "layer_split";
  /** The pictures a layer split or a layered SVG is asked to hold. */
  layers?: number;
  /** The id of the pool-carrying plan call that wrote the prompt (4tz). */
  planId?: string;
};

/** One render by the studio: nothing is bought. `source` is the file
 * reference of the stored source (the scene, composition or shot). */
export type MarketingRenderRequest = {
  piece: string; route: MarketingRenderRoute; source: string;
  mode: MarketingRenderMode; times?: number[];
  /** The size to make: the right size of the piece's destinations. */
  size?: { width?: number | undefined; height?: number | undefined;
    frameRate?: number | undefined };
};

type R<T extends object> = Promise<MarketingAnswer<T, MarketingMediaCode>>;

/** Media making and analysis. */
export interface MarketingMedia {
  /** Measures a file: the analysis record. */
  analyse(client: string, file: string):
  R<{ analysis: MarketingAnalysis }>;
  /** Sets lettering on a file; the only place it is set. */
  render(client: string, input: {
    piece: string; sheet: string; profile: MarketingOutputProfile;
  }): R<{ file: string }>;
  /** Renders a piece's source on the studio: stills, a draft or the
   * final. Files come back by reference, with the measures. A refusal
   * of the service is `render-refused`, in its own words. */
  renderPiece(client: string, request: MarketingRenderRequest):
  R<{ rendered: MarketingRenderOutput }>;
  /** What the call would cost, before it is made. */
  estimate(client: string, request: MarketingMediaRequest):
  R<{ estimate: MarketingUsdMicros }>;
  /** Makes the call: the file and what it actually cost. */
  generate(client: string, request: MarketingMediaRequest):
  R<{
    result: string; actualCost: MarketingUsdMicros;
    /** Every picture of a call that made several, in order, one ref
     * each with its mime type; `result` is the first. Absent for one. */
    pictures?: { ref: string; mime: string }[];
  }>;
}
