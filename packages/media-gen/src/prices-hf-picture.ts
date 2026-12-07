// Higgsfield's prices, read on 2026-12-06 from the console's model list
// (https://open.higgsfield.ai/explore), which shows one rate for each
// model family: "exact", or "from" (a starting rate). The pages for
// developers give no rate for a size, a length or a workflow, so a row
// marked `floor` is a lower bound, never a quote. `POST /estimate/{id}`
// (https://docs.higgsfield.ai/docs/concepts/billing-and-retention.md)
// gives the amount for a request.
import type { PriceRow } from "./prices";
import { hfExact, hfFrom } from "./prices-hf-util";

export const HF_PICTURE_PRICES: Record<string, PriceRow> = {
  "alibaba/qwen-image-3/edit": hfFrom("Qwen Image 3", 40_000, "picture"),
  "alibaba/qwen-image-3/text-to-image":
    hfFrom("Qwen Image 3", 40_000, "picture"),
  "higgsfield-ai/soul/standard": hfFrom("Soul Standard", 93_800, "picture"),
  "higgsfield-ai/soul/v2/standard": hfFrom("Soul 2", 3_200, "picture"),
  "higgsfield/ads-studio/v1.0": hfFrom("Ads Studio", 84_000, "picture"),
  "ideogram/v4.0": hfExact("Ideogram 4.0", 30_000, "picture"),
  "marketing-studio/image":
    hfFrom("Marketing Studio Image", 16_200, "picture"),
  "marketing-studio/image/flare":
    hfFrom("Marketing Studio Image", 16_200, "picture"),
  "marketing-studio/image/sunburst":
    hfFrom("Marketing Studio Image", 16_200, "picture"),
  "recraft/v4.1/pro/text-to-image": hfFrom("Recraft 4.1", 35_000, "picture"),
  "recraft/v4.1/text-to-image": hfExact("Recraft 4.1", 35_000, "picture"),
  "recraft/v4.1/utility/pro/text-to-image":
    hfFrom("Recraft 4.1", 35_000, "picture"),
  "recraft/v4.1/utility/text-to-image":
    hfFrom("Recraft 4.1", 35_000, "picture"),
  "xai/grok-imagine-image-2.0": hfFrom("Grok Imagine 2.0", 40_000, "picture"),
  "z-image/turbo": hfExact("Z-Image Turbo", 15_000, "picture"),
};
