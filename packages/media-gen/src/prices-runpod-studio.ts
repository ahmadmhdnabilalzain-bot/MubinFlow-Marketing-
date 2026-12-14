// RunPod Serverless price for the studio worker, read on 2026-12-14
// from https://www.runpod.io/pricing: the "4090 PRO" 24 GB class at
// USD 1.34 per hour. https://docs.runpod.io/serverless/pricing says
// Serverless is billed per second, from the moment a worker starts to
// the moment it stops (cold start, execution and the idle wait), and
// that a model downloaded during cold start is billed too. The page
// does not say whether the 1.34 figure is the flex or the active rate,
// so the row says so. The model card says Z-Image-Turbo fits within
// 16 GB of VRAM; the 24 GB PRO class is the row for headroom at
// 2048 px in bf16 with no offload, not a measured need.
import type { PriceTable } from "./prices";

const P = "https://www.runpod.io/pricing";

/** The studio table: one row, a second of the 24 GB PRO class. */
export const RUNPOD_STUDIO_PRICES: PriceTable = {
  provider: "runpod", currency: "USD", readAt: "2026-12-14",
  rows: {
    "serverless:gpu-24gb-pro-second": { micros: 1_340_000 / 3600,
      unit: "second of a 24 GB PRO serverless GPU (RTX 4090 class)",
      source: P, note: "USD 1.34 per hour as listed; the page does "
        + "not say flex or active, so the rate is the page's, billed "
        + "per second; cold start is billed and not in executionTime" },
  },
};
