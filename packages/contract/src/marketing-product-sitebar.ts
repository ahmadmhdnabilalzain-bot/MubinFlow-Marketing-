// The site bar record of a website job (LEDGER 4el, 4iq): what the
// site_check run found on the build and the cold review against the
// showcase sites. The launch gate reads it and refuses a build whose
// required check fails or whose cold review does not win or tie.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";
import { boundedText } from "./marketing-bounds";

const Verdict = z.enum(["win", "tie", "loss"]);

/** Key: job, version and time. Written once. */
export const MarketingSiteBar = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  /** The version of the website-build that was checked. */
  version: z.number().int().min(1),
  at: Timestamp,
  results: z.array(z.strictObject({
    id: boundedText(1, 80, "id"),
    status: z.enum(["PASS", "FAIL", "INFO"]),
    evidence: text(0, 600),
  })).max(100),
  cold: z.strictObject({
    sites: z.array(text(1, 200)).max(10),
    scores: z.record(z.string(), z.array(Verdict).max(10)),
  }),
});
export type MarketingSiteBar = z.infer<typeof MarketingSiteBar>;
