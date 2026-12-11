// Higgsfield's price table: one row for each documented workflow whose
// family the console shows a rate for (`prices-hf-*.ts`). The date is
// the day the console was read. A row with `floor` is a starting rate:
// an estimate on it needs the host's multiple (`ceilings.
// higgsfieldFromMultiple`), and the provider's own quote is read
// before every paid call.
import type { PriceTable } from "./prices";
import { HF_NEW_PRICES } from "./prices-hf-new";
import { HF_FILM_PRICES } from "./prices-hf-film";
import { HF_PICTURE_PRICES } from "./prices-hf-picture";

export const HIGGSFIELD_PRICES: PriceTable = {
  provider: "higgsfield", currency: "USD", readAt: "2026-12-06",
  rows: { ...HF_PICTURE_PRICES, ...HF_FILM_PRICES, ...HF_NEW_PRICES },
};
