// Prices for the rows added in round 8, read on 2026-12-11 from the
// console's catalogue (https://dash.higgsfield.ai/api/v2/catalog-
// models/, the API list price in USD, not app credits). Both are
// starting rates ("from"), so each row is a floor, never a quote: the
// provider's own estimate is read before every paid call.
import type { PriceRow } from "./prices";
import { HF_PRICE_PAGE } from "./prices-hf-util";

const from = (family: string, micros: number): PriceRow => ({ micros,
  unit: "second", source: HF_PRICE_PAGE, floor: true,
  note: `${family}: from USD ${micros / 1_000_000} a second, read on `
    + "2026-12-11; the rate for this size and length: not found" });

export const HF_NEW_PRICES: Record<string, PriceRow> = {
  "alibaba/happy-wan/text-to-video": from("Happy Wan", 50_000),
  "alibaba/happy-wan-prime/text-to-video": from("Happy Wan Prime", 68_000),
};

// Round 11 (CD1): the makers' own rates by size, read on 2026-12-11.
// These are not Higgsfield's rates (a size's rate there: not found), so
// no catalogue row or adapter reads them as a quote; they are the
// reference a Higgsfield "from" figure is checked against. USD a second.
const ALI = "https://www.alibabacloud.com/help/en/model-studio/model-prices";
const MM = "https://platform.minimax.io/docs/guides/pricing-overview";

const maker = (name: string, micros: number, source: string,
  extra = ""): PriceRow => ({ micros, unit: "second", source,
  note: `${name}: maker rate USD ${micros / 1_000_000} a second, read on `
    + `2026-12-11${extra}; not Higgsfield's rate` });

export const MAKER_PRICES: Record<string, PriceRow> = {
  "alibaba/happy-wan/480p": maker("Happy Wan 480P", 50_000, ALI),
  "alibaba/happy-wan/720p": maker("Happy Wan 720P", 100_000, ALI),
  "alibaba/happy-wan/1080p": maker("Happy Wan 1080P", 200_000, ALI),
  "alibaba/happy-wan-prime/480p": maker("Happy Wan Prime 480P", 68_000,
    ALI, " (input video 0.0408)"),
  "alibaba/happy-wan-prime/720p": maker("Happy Wan Prime 720P", 140_000,
    ALI, " (input video 0.084)"),
  "alibaba/happy-wan-prime/1080p": maker("Happy Wan Prime 1080P", 280_000,
    ALI, " (input video 0.168)"),
  "minimax/MiniMax-H3/480p": maker("H3 480P (RunningHub)", 38_000, MM),
  "minimax/MiniMax-H3/768p": maker("H3 768P", 80_000, MM),
  "minimax/MiniMax-H3/2k": maker("H3 2K", 130_000, MM),
  "minimax/MiniMax-H3-Highspeed/480p": maker("H3 Highspeed 480P", 40_000,
    MM),
  "minimax/MiniMax-H3-Highspeed/768p": maker("H3 Highspeed 768P", 60_000,
    MM, " (Higgsfield lists 0.040)"),
  "minimax/MiniMax-H3-Lite/480p": maker("H3 Lite 480P", 25_000, MM),
  "minimax/MiniMax-H3-Lite/768p": maker("H3 Lite 768P", 40_000, MM),
  "minimax/MiniMax-H3-Max/480p": maker("H3 Max 480P (fal)", 50_000, MM),
  "minimax/MiniMax-H3-Max/768p": maker("H3 Max 768P (fal)", 80_000, MM),
  "minimax/MiniMax-H3-Max-Turbo/480p": maker("H3 Max-Turbo 480P", 25_000,
    MM),
  "minimax/MiniMax-H3-Max-Turbo/768p": maker("H3 Max-Turbo 768P", 40_000,
    MM),
  "minimax/MiniMax-H3-MG/768p": maker("H3 MG 768P", 40_000, MM),
  "minimax/MiniMax-H3-MG/2k": maker("H3 MG 2K", 100_000, MM),
  "minimax/MiniMax-H3-NC/480p": maker("H3 NC 480P", 22_000, MM),
  "minimax/MiniMax-H3-NC/768p": maker("H3 NC 768P", 30_000, MM),
};
