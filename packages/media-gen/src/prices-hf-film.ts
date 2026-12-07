// Higgsfield's prices, read on 2026-12-06 from the console's model list
// (https://open.higgsfield.ai/explore), which shows one rate for each
// model family: "exact", or "from" (a starting rate). The pages for
// developers give no rate for a size, a length or a workflow, so a row
// marked `floor` is a lower bound, never a quote. `POST /estimate/{id}`
// (https://docs.higgsfield.ai/docs/concepts/billing-and-retention.md)
// gives the amount for a request.
import type { PriceRow } from "./prices";
import { hfExact, hfFrom } from "./prices-hf-util";

export const HF_FILM_PRICES: Record<string, PriceRow> = {
  "alibaba/happy-horse/image-to-video":
    hfFrom("Happy Horse 1.0", 140_000, "second"),
  "alibaba/happy-horse/reference-to-video":
    hfFrom("Happy Horse 1.0", 140_000, "second"),
  "alibaba/happy-horse/text-to-video":
    hfFrom("Happy Horse 1.0", 140_000, "second"),
  "alibaba/happy-horse/v1.1/image-to-video":
    hfFrom("Happy Horse 1.1", 140_000, "second"),
  "alibaba/happy-horse/v1.1/reference-to-video":
    hfFrom("Happy Horse 1.1", 140_000, "second"),
  "alibaba/happy-horse/v1.1/text-to-video":
    hfFrom("Happy Horse 1.1", 140_000, "second"),
  "alibaba/wan-3.0-prime/image-to-video":
    hfFrom("Wan 3.0 Prime", 51_000, "second"),
  "alibaba/wan-3.0-prime/reference-to-video":
    hfFrom("Wan 3.0 Prime", 51_000, "second"),
  "alibaba/wan-3.0-prime/text-to-video":
    hfFrom("Wan 3.0 Prime", 51_000, "second"),
  "alibaba/wan-3.0/image-to-video": hfFrom("Wan 3.0", 37_500, "second"),
  "alibaba/wan-3.0/reference-to-video": hfFrom("Wan 3.0", 37_500, "second"),
  "alibaba/wan-3.0/text-to-video": hfFrom("Wan 3.0", 37_500, "second"),
  "bytedance/seedance-2.0/image-to-video":
    hfFrom("Seedance 2.0", 80_400, "second"),
  "bytedance/seedance-2.0/reference-to-video":
    hfFrom("Seedance 2.0", 80_400, "second"),
  "bytedance/seedance-2.0/text-to-video":
    hfFrom("Seedance 2.0", 80_400, "second"),
  "bytedance/seedance-2.5/image-to-video":
    hfFrom("Seedance 2.5", 117_700, "second"),
  "bytedance/seedance-2.5/reference-to-video":
    hfFrom("Seedance 2.5", 117_700, "second"),
  "bytedance/seedance-2.5/text-to-video":
    hfFrom("Seedance 2.5", 117_700, "second"),
  "bytedance/seedance-2.5/video-edit":
    hfFrom("Seedance 2.5", 117_700, "second"),
  "bytedance/seedance-2.5/video-extend":
    hfFrom("Seedance 2.5", 117_700, "second"),
  "higgsfield/cinema-studio/4.0":
    hfFrom("Cinema Studio 4.0", 205_700, "second"),
  "higgsfield/genjutsu/motion-transfer/v1.0":
    hfFrom("Genjutsu", 318_000, "second"),
  "higgsfield/genjutsu/object-swap/v1.0":
    hfFrom("Genjutsu", 318_000, "second"),
  "higgsfield/genjutsu/restyle/v1.0": hfFrom("Genjutsu", 318_000, "second"),
  "kling-video/o3/first-last-frame": hfFrom("Kling O3", 68_300, "second"),
  "kling-video/o3/image-reference": hfFrom("Kling O3", 68_300, "second"),
  "kling-video/o3/video-edit": hfFrom("Kling O3", 68_300, "second"),
  "kling-video/o3/video-reference": hfFrom("Kling O3", 68_300, "second"),
  "kling-video/omni/first-last-frame":
    hfFrom("Kling O1 (Omni)", 63_200, "second"),
  "kling-video/omni/image-reference":
    hfFrom("Kling O1 (Omni)", 63_200, "second"),
  "kling-video/omni/video-edit": hfFrom("Kling O1 (Omni)", 63_200, "second"),
  "kling-video/omni/video-reference":
    hfFrom("Kling O1 (Omni)", 63_200, "second"),
  "kling-video/v2.5-turbo/pro/image-to-video":
    hfFrom("Kling 2.5", 31_500, "second"),
  "kling-video/v2.5-turbo/pro/text-to-video":
    hfFrom("Kling 2.5", 31_500, "second"),
  "kling-video/v2.5-turbo/standard/image-to-video":
    hfExact("Kling 2.5", 31_500, "second"),
  "kling-video/v2.6/pro/image-to-video": hfFrom("Kling 2.6", 66_600, "second"),
  "kling-video/v2.6/pro/text-to-video": hfFrom("Kling 2.6", 66_600, "second"),
  "kling-video/v3.0/4k/image-to-video": hfFrom("Kling 3.0", 71_400, "second"),
  "kling-video/v3.0/4k/text-to-video": hfFrom("Kling 3.0", 71_400, "second"),
  "kling-video/v3.0/pro/image-to-video": hfFrom("Kling 3.0", 71_400, "second"),
  "kling-video/v3.0/pro/text-to-video": hfFrom("Kling 3.0", 71_400, "second"),
  "kling-video/v3.0/std/image-to-video": hfFrom("Kling 3.0", 71_400, "second"),
  "kling-video/v3.0/std/text-to-video": hfFrom("Kling 3.0", 71_400, "second"),
  "lightricks/ltx-2.5/image-to-video/fast":
    hfFrom("LTX 2.5 Fast", 90_000, "second"),
  "lightricks/ltx-2.5/image-to-video/pro":
    hfFrom("LTX 2.5 Pro", 120_000, "second"),
  "lightricks/ltx-2.5/text-to-video/fast":
    hfFrom("LTX 2.5 Fast", 90_000, "second"),
  "lightricks/ltx-2.5/text-to-video/pro":
    hfFrom("LTX 2.5 Pro", 120_000, "second"),
  "minimax/hailuo-2.3/standard/image-to-video":
    hfFrom("MiniMax Hailuo 2.3", 46_700, "second"),
  "minimax/hailuo-2.3/standard/text-to-video":
    hfFrom("MiniMax Hailuo 2.3", 46_700, "second"),
  "pixverse/v6/image-to-video": hfFrom("PixVerse 6", 25_000, "second"),
  "pixverse/v6/text-to-video": hfFrom("PixVerse 6", 25_000, "second"),
  "wan/v2.6/image-to-video": hfFrom("Wan 2.6", 75_200, "second"),
  "wan/v2.6/reference-to-video": hfFrom("Wan 2.6", 75_200, "second"),
  "wan/v2.6/text-to-video": hfFrom("Wan 2.6", 75_200, "second"),
  "wan/v2.7/image-to-video": hfFrom("Wan 2.7", 75_000, "second"),
  "wan/v2.7/reference-to-video": hfFrom("Wan 2.7", 75_000, "second"),
  "wan/v2.7/text-to-video": hfFrom("Wan 2.7", 75_000, "second"),
  "xai/grok-imagine-video/v1.5/reference-to-video":
    hfFrom("Grok Imagine Video 1.5", 80_000, "second"),
};
