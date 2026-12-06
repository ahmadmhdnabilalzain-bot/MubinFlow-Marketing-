// OpenAI's image prices, read on 2026-12-06 from
// https://developers.openai.com/api/docs/pricing (standard rates) and
// /api/docs/guides/image-generation. Billed by tokens: a dollar per
// million tokens is the same number as micros per token. The pages
// do not give output tokens per size and quality (a calculator that
// needs a script does), so no such figure is here.
import type { PriceTable } from "./prices";

const P = "https://developers.openai.com/api/docs/pricing";
const row = (micros: number, unit: string, note: string) =>
  ({ micros, unit, source: P, note });

/** The OpenAI table: GPT Image 2.6 and 2.5 share their rates. */
export const OPENAI_PRICES: PriceTable = {
  provider: "openai", currency: "USD", readAt: "2026-12-06",
  rows: {
    "image:in-image": row(8, "image input token", "USD 8.00 per million"),
    "image:in-text": row(5, "text input token", "USD 5.00 per million"),
    "image:out": row(30, "image output token", "USD 30.00 per million"),
  },
};
