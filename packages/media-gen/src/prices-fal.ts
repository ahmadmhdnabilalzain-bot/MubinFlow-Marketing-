// fal.ai prices, read on 2026-12-06 from each model's own page under
// https://fal.ai/docs/model-api-reference/video-generation-api/. The
// pages give a price a second for the listed size; the queue answer
// gives billable units in a header "when the model reports them" and
// no price, so the cost of a call is by table. A price for another
// size, or a model whose page gives none, is not here.
import type { PriceTable } from "./prices";

const P = "https://fal.ai/docs/model-api-reference/video-generation-api/";

/** The fal table: micros a second of film. */
export const FAL_PRICES: PriceTable = {
  provider: "fal", currency: "USD", readAt: "2026-12-06",
  rows: {
    "bytedance/seedance-2.0/text-to-video": { micros: 303_400,
      unit: "second", source: `${P}bytedance-seedance-2.0-text-to-video`,
      note: "720p with audio, USD 0.3034 a second; 480p: not found" },
    "bytedance/seedance-2.0/fast/text-to-video": { micros: 241_900,
      unit: "second", source: `${P}bytedance-seedance-2.0-text-to-video`,
      note: "720p fast with audio, USD 0.2419 a second" },
  },
};
