// RunPod's serverless GPU price, read on 2026-12-10 from
// https://www.runpod.io/pricing ("Updated December 3, 2026"). The
// page lists Serverless by GPU class, per hour or per second; it does
// not say whether a figure is the flex or the active rate, so the
// row says so and the host should treat it as the one to check. The
// cut-out model needs 24 GB at 1024 px, so the 24 GB class is the
// row: "L4, A5000, 3090, MIG 24GB" at 0.75 per hour. The CPU path
// costs nothing. No figure here is a guess: a measured GPU seconds
// per frame is the host's ceiling (`runpodMatteSecondsPerFrame`).
import type { PriceTable } from "./prices";

const P = "https://www.runpod.io/pricing";

/** The RunPod table: one row, a GPU second of the 24 GB class. */
export const RUNPOD_PRICES: PriceTable = {
  provider: "runpod", currency: "USD", readAt: "2026-12-10",
  rows: {
    "serverless:gpu-24gb-second": { micros: 750_000 / 3600,
      unit: "second of a 24 GB serverless GPU (L4, A5000, 3090)",
      source: P, note: "USD 0.75 per hour as listed; the page does "
        + "not say flex or active, so the rate is the page's, "
        + "billed per second" },
  },
};
