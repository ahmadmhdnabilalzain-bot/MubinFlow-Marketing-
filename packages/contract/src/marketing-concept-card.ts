// A concept card (LEDGER 4yg): the short form of a website concept the
// card path drafts, gates and chooses among before any long document is
// written. Seven fields, about 150 words. No model types a fact: names,
// status and actions are slots, filled by code from the order's records
// (tools/lib/concept-slots.mjs); a year, a web address or a licence
// number typed into a card is refused here, for every order.
import { z } from "zod";
import { text } from "./primitives";

/** The three lenses of the three writers, one each. */
export const MARKETING_CARD_LENSES = [
  "product-led", "sector-led", "brand-led"] as const;
/** The cards a writer returns in one call. */
export const MARKETING_CARDS_PER_WRITER = 4;
/** The cards shown to the client, and the cards kept before the fresh
 * reader. */
export const MARKETING_CARDS_KEPT = 6;
export const MARKETING_CARDS_SHOWN = 5;

/** The slots a card may carry: `{product:1}` the first live product,
 * `{status:1}` its status mark, `{action:primary}` and
 * `{action:secondary}` the brief's actions, `{brand}` the client's name. */
export const CARD_SLOT = new RegExp(
  String.raw`\{(?:product|status):[1-9]\d?\}|\{action:(?:primary|secondary)\}`
  + String.raw`|\{brand\}`, "g");

/** Facts that need no order to spot: refused wherever typed. */
const TYPED_FACTS: [RegExp, string][] = [
  [/\b(?:19|20)\d{2}\b/, "a year"],
  [/\bhttps?:\/\/|\bwww\.|\b[a-z0-9-]+\.(?:ae|com|net|org|io|co)\b/i,
    "a web address"],
  [/\blicen[cs]e\b|\btrade licen|\b(?:DET|TRN)\b|\bNo\.\s*\d/i,
    "a licence or registration"],
  [/\u00a9|\bcopyright\b/i, "a copyright line"],
];

/** The typed facts in one text: what each is. */
export const cardTypedFacts = (value: string): string[] => {
  const bare = value.replace(CARD_SLOT, "");
  return TYPED_FACTS.filter(([re]) => re.test(bare)).map(([, w]) => w);
};

const Field = (max: number) => text(1, max).superRefine((v, ctx) => {
  for (const what of cardTypedFacts(v)) {
    ctx.addIssue({ code: "custom", message: `${what} typed in a card: `
      + "facts are slots, filled by code" });
  }
});

/** One card. `id` and `lens` are set by code, never by the writer. */
export const MarketingConceptCard = z.strictObject({
  id: z.string().regex(/^card-[a-z]{1,3}[2-9]?-[1-9]$/),
  lens: z.enum(MARKETING_CARD_LENSES),
  /** The name and the angle, in one line. */
  idea: Field(160),
  /** What a visitor sees in three seconds: the real asset in view. */
  firstScreen: Field(480),
  headline: Field(120),
  lead: Field(260),
  /** Colour roles from the kept palette, type, material. */
  look: Field(320),
  /** The four moments of the opening, one short line each (5cd). */
  motion: Field(700),
  /** How the movement is made; the pick chooses it. A card filed
   * before this field has none. */
  suits: z.enum(["live-3d", "film", "made-3d"]).optional(),
  /** The study and the move taken from it: "<id>: <move>". */
  from: Field(200).optional(),
  /** One of the sheet's list, and why it fits. */
  sectorPattern: Field(200),
});
export type MarketingConceptCard = z.infer<typeof MarketingConceptCard>;

/** What a writer returns: asked for four cards. */
export const MarketingConceptCards = z.strictObject({
  cards: z.array(MarketingConceptCard.omit({ id: true, lens: true }))
    // bound: id: a card id carries one digit
    .min(1).max(9),
});
export type MarketingConceptCards = z.infer<typeof MarketingConceptCards>;
