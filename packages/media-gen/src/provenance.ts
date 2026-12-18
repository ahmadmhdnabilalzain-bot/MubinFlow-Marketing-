// The record that says a file was made, not filmed or photographed or
// recorded: who made it, with which model, from which request sheet,
// at what cost and by which reckoning, and any mark the provider says
// it embeds, worded as the provider words it. It holds no prompt, no
// key and no one's name; it is stored beside the file it describes.
import { createHash } from "node:crypto";
import type {
  MarketingMediaRequest,
} from "@payroll/marketing/marketing";
import type { RetentionRecord } from "./retain-types";
import type { CostBasis, Made, ProviderId } from "./types";

/** The made-content record, version 1. */
export type MadeRecord = {
  record: "made-content"; version: 1;
  made: true;
  provider: ProviderId; model: string; kind: string;
  piece: string; stepId: string; component: string;
  requestSheetHash: string; resultHash: string;
  cost: number; costBasis: CostBasis; currency: "USD";
  priceTableReadAt: string;
  /** The model as asked of the provider, and as the provider reports
   * it (or that it reports none). */
  modelReported: string;
  /** What the piece was for, and whether the host's setting chose
   * the provider and model (otherwise the request did). */
  purpose: string; chosenBy: "setting" | "request" | "route";
  billableUnits?: string;
  /** The model's output licence and the seed, where the adapter
   * knows them. */
  licence?: string; seed?: number;
  /** Every file uploaded with the call (LEDGER 4pd): label, type,
   * size and hash; no name, no address. */
  uploads?: import("./fal-upload").UploadRecord[];
  /** The provider's own words on a mark it embeds, or that its pages
   * state none. */
  mark: string; at: string;
  providerRequestId?: string;
  /** What happened to the provider's copy after ours was checked, and
   * what is still kept where; absent when no request id was given. */
  retention?: RetentionRecord;
};

const UNREPORTED = "not reported by the provider";
const NONE = "the provider's pages state no mark embedded in this output";

/** Makes the record of one made file. */
export function madeRecord(i: {
  request: MarketingMediaRequest; provider: ProviderId; made: Made;
  sheetHash: string; readAt: string; at: string;
  purpose: string; chosenBy: "setting" | "request" | "route";
  retention?: RetentionRecord;
}): { record: MadeRecord; resultHash: string } {
  const resultHash = createHash("sha256").update(i.made.bytes).digest("hex");
  const r = i.request;
  return { resultHash, record: { record: "made-content", version: 1,
    made: true, provider: i.provider, model: i.made.model, kind: r.kind,
    piece: r.piece, stepId: r.stepId, component: r.component,
    requestSheetHash: i.sheetHash, resultHash, cost: i.made.cost,
    costBasis: i.made.costBasis, currency: "USD",
    priceTableReadAt: i.readAt, mark: i.made.mark ?? NONE, at: i.at,
    modelReported: i.made.reportedModel ?? UNREPORTED,
    purpose: i.purpose, chosenBy: i.chosenBy,
    ...(i.made.billableUnits ? { billableUnits: i.made.billableUnits }
      : {}),
    ...(i.made.licence ? { licence: i.made.licence } : {}),
    ...(i.made.seed === undefined ? {} : { seed: i.made.seed }),
    ...(i.made.uploads?.length ? { uploads: i.made.uploads } : {}),
    ...(i.made.providerRequestId
      ? { providerRequestId: i.made.providerRequestId } : {}),
    ...(i.retention ? { retention: i.retention } : {}) } };
}
