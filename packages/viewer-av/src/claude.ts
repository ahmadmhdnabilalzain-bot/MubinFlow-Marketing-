// The one door to a model (LEDGER 4na, 4nb): every seat that reads or
// judges is Claude. A host passes `ClaudeAsk`; this package sends no
// call of its own. A film is never sent whole: it goes as frames, as
// image parts, each with its time (frames.ts).
import { marketingModelOf } from "@payroll/contract";
/** The model that reads and judges: the creative director's seat
 * (org/runtime.json; a test holds the two equal). */
export const VIEWER_MODEL = marketingModelOf("creative-director");

export type Part = { type: "text"; text: string }
  | { type: "image"; mime_type: string; data: string };
export type AskRequest = { model: string; system?: string; parts: Part[];
  prompt: string; maxOut: number };
export type AskAnswer = { text: string; costUsd: number; model: string;
  inTok?: number; outTok?: number };
/** Throws, with the reason, when no answer comes. */
export type ClaudeAsk = (r: AskRequest) => Promise<AskAnswer>;

/** What one call cost, as the model's maker reported it. */
export type PriceRecord = { model: string; inTok?: number; outTok?: number;
  costMicros: number; basis: "reported" };

export const priceRecord = (a: AskAnswer): PriceRecord => ({
  model: a.model, costMicros: Math.round(a.costUsd * 1e6),
  basis: "reported", ...(a.inTok === undefined ? {} : { inTok: a.inTok }),
  ...(a.outTok === undefined ? {} : { outTok: a.outTok }) });
