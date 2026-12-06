// Viewer: watches and listens to a file and answers the fixed list
// of questions, with its confidence. The real form is a later unit;
// the off form refuses with `not-connected`.
import type { MarketingViewerReport } from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why Viewer refused. */
export type MarketingViewerCode =
  | "not-connected" | "invalid-input" | "not-found" | "client-mismatch";

type R<T extends object> = Promise<MarketingAnswer<T, MarketingViewerCode>>;

/** The viewer. */
export interface MarketingViewer {
  /** Watches a file: every question, once each. */
  watch(client: string, file: string): R<{ report: MarketingViewerReport }>;
  /** Listens to a file: every question, once each. */
  listen(client: string, file: string):
  R<{ report: MarketingViewerReport }>;
}
