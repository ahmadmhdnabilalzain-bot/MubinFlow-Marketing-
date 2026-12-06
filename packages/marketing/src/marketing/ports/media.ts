// Media: analyse a file, render lettering, and generate with an
// estimate before the call and the actual cost after. The real form
// is a later unit; the off form refuses with `not-connected`.
import type {
  MarketingAnalysis, MarketingMediaKind, MarketingMediaStep,
  MarketingOutputProfile, MarketingUsdMicros,
} from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why Media refused. */
export type MarketingMediaCode =
  | "not-connected" | "invalid-input" | "not-found" | "client-mismatch";

/** One paid call, as the engine asks for it. */
export type MarketingMediaRequest = {
  piece: string; step: MarketingMediaStep; stepId: string;
  component: string; kind: MarketingMediaKind;
  provider: string; model: string;
  requestSheet: string; asked: MarketingOutputProfile;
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
  /** What the call would cost, before it is made. */
  estimate(client: string, request: MarketingMediaRequest):
  R<{ estimate: MarketingUsdMicros }>;
  /** Makes the call: the file and what it actually cost. */
  generate(client: string, request: MarketingMediaRequest):
  R<{ result: string; actualCost: MarketingUsdMicros }>;
}
