// The offers gate: an offer shows its price, its terms and its end
// date, and an earlier price is backed by a record. Sources: S12
// Cabinet Decision 66 of 2023 (price display, retrieved 6 Dec 2026);
// skills/compliance/free-delivery-and-dated-claims.md (period, stock).
import {
  MARKETING_RUNAWAY_CHARS, MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import { z } from "zod";
import {
  marketingPreflightBad, marketingPreflightDate,
  marketingPreflightFinding, marketingPreflightResult,
  marketingPreflightScan, marketingPreflightText,
} from "./preflight-common";
import type {
  MarketingGateResult, MarketingPreflightFinding,
  MarketingPreflightRefusal,
} from "./preflight-common";
import { marketingPreflightTermsCheck, marketingStripClientQuotes }
  from "./preflight-terms";
import { MARKETING_OFFER_WORDS, MARKETING_WAS_WORDS,
  marketingSaveIsKeep } from
  "./preflight-words-more";

const SRC = "S12 Cabinet Decision 66 of 2023 (price display)";
const PERIOD = "skills/compliance/free-delivery-and-dated-claims.md";
const Offer = z.strictObject({
  price: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS).optional(),
  termsShown: z.boolean().optional(),
  endsOn: marketingPreflightDate.optional(),
  stockCount: z.number().int().positive().optional(),
  /** The earlier price and the date it was last charged. */
  earlierPrice: z.strictObject({ price: z.string()
    .min(1).max(MARKETING_RUNAWAY_ITEMS),
    lastChargedOn: marketingPreflightDate }).optional(),
});
const Input = z.strictObject({
  text: z.string().max(MARKETING_RUNAWAY_CHARS),
  today: marketingPreflightDate,
  offer: Offer.optional(),
  /** The client's refund and returns terms, as evidence. */
  terms: z.array(z.unknown()).max(MARKETING_RUNAWAY_ITEMS).optional(),
});
const CUR = "(?:aed|dhs?|dirhams?|درهم|د ا)";
const PRICE_RE = new RegExp(`${CUR}\\s*\\d|\\d[\\d.,]*\\s*${CUR}`);

/** Checks an offer: a piece with offer words and no record of the
 * offer holds; a missing price, terms or end date holds. */
export function marketingPreflightOffers(input: unknown):
  MarketingGateResult | MarketingPreflightRefusal {
  const p = Input.safeParse(input);
  if (!p.success) return marketingPreflightBad();
  const { today, offer } = p.data;
  const text = marketingPreflightText(
    marketingStripClientQuotes(p.data.text));
  const words = marketingPreflightScan(text, MARKETING_OFFER_WORDS)
    .filter((w) => !(w.entry.term === "save"
      && (marketingSaveIsKeep(text, w.place.end)
        || text.slice(w.place.end).trim() === "")));
  const first = words[0];
  const tf = marketingPreflightTermsCheck(text, today,
    p.data.terms ?? [], ["refund", "returns"]);
  const reads = tf.filter((x) => x.rule === "terms-out-of-date");
  const holds: MarketingPreflightFinding[] = tf.filter(
    (x) => !reads.includes(x));
  if (first === undefined) return marketingPreflightResult("offers",
    holds, reads);
  const add = (rule: string, reason: string, source = SRC) =>
    holds.push({ rule, reason, source, place: first.place });
  if (offer === undefined) {
    add("offer-without-record", "The piece reads as an offer and no "
      + "offer record (price, terms, end date) is attached.");
    return marketingPreflightResult("offers", holds, reads);
  }
  if (!PRICE_RE.test(text) && offer.price === undefined) add(
    "offer-price-not-shown", "No price is shown with the offer.");
  if (offer.termsShown !== true) add("offer-terms-not-shown",
    "The terms of the offer are not shown or linked.");
  const stock = words.some((w) => w.entry.topic === "stock");
  if (offer.endsOn === undefined && !(stock && offer.stockCount)) add(
    "offer-end-date-missing", "The offer has no end date.", PERIOD);
  else if (offer.endsOn !== undefined && offer.endsOn < today) add(
    "offer-ended", `The offer ended on ${offer.endsOn}.`, PERIOD);
  const was = marketingPreflightScan(text, MARKETING_WAS_WORDS);
  if (was.length > 0 && offer.earlierPrice === undefined) add(
    "earlier-price-not-recorded", "An earlier price is named and no "
    + "record of when it was charged is attached.");
  return marketingPreflightResult("offers", holds, reads);
}

/** The reasons an offer piece holds, as one line for a submit
 * refusal, or null when it holds none. A piece that carries no offer
 * word holds nothing here. */
export function marketingOffersHold(input: unknown): string | null {
  const r = marketingPreflightOffers(input);
  if (!r.ok) return r.message;
  const holds = r.findings.filter((f) => r.outcome === "hold");
  return holds.length === 0 ? null
    : holds.map((f) => f.reason).join(" ");
}
