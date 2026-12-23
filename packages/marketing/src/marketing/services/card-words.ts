// A card number typed into a post or a chat (LEDGER 4za, plain words):
// it is seen, nothing of the message is kept, and the person is told to
// take it out. Asked at every door that keeps a person's own words.
import { marketingLooksLikeCardNumber } from "@payroll/contract";
import { marketingRefuse } from "../ports";

export const MARKETING_CARD_SEEN = "We saw a card number. It was not kept: "
  + "take it out of your message and send it again.";

/** A refusal when the words hold a card number, else null. */
export function marketingCardRefusal(...words: (string | undefined)[]) {
  return words.some((w) => w !== undefined && marketingLooksLikeCardNumber(w))
    ? marketingRefuse("card-number-refused" as const, MARKETING_CARD_SEEN)
    : null;
}
