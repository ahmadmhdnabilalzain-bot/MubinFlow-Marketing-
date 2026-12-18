// Higgsfield's price table for the two video models (LEDGER 4pa).
// Happy Wan: `POST /estimate/alibaba/happy-wan/<workflow>` answers on
// 2026-12-18 with a description, not a number: "USD per second by
// resolution: 480p $0.05; 720p $0.10; 1080p $0.20. Price = (total
// measured input video seconds + output seconds) x rate" (the same
// for the three workflows). `hf-quote.ts` reads that text and refuses
// a call when it no longer matches these rows. Muse Video 2.0: the
// lead's quote of 2026-12-18, 10 s at 9:16 = 10 credits; a credit is
// USD 0.05 (Happy Wan 720p, 10 s = 20 credits = USD 1.00). A row key
// is `<model>@<tier>`.
import type { PriceRow, PriceTable } from "./prices";

const EST = "POST https://api.higgsfield.ai/estimate/";
const HW = ["text-to-video", "image-to-video", "reference-to-video"];
const RATE = { "480p": 50_000, "720p": 100_000, "1080p": 200_000 };

const rows: Record<string, PriceRow> = {};
for (const w of HW) {
  for (const [tier, micros] of Object.entries(RATE)) {
    rows[`alibaba/happy-wan/${w}@${tier}`] = { micros, unit: "second",
      source: `${EST}alibaba/happy-wan/${w}`,
      note: `USD ${micros / 1e6} a second at ${tier}; input film seconds `
        + "are billed at the same rate" };
  }
}
rows["muse_video_2_0@720p"] = { micros: 50_000, unit: "second",
  source: "lead's quote on the Higgsfield connector, 2026-12-18",
  note: "10 s at 9:16 = 10 credits; 1 credit = USD 0.05" };

export const HIGGSFIELD_RATES = RATE;
export const HIGGSFIELD_PRICES: PriceTable = {
  provider: "higgsfield", currency: "USD", readAt: "2026-12-18", rows,
};
