// What the client reads from the order rules (LEDGER 4rg, 4rh, 4rm):
// plain words in English and in formal Arabic. No ids, no jargon.
import { marketingArabicOr } from "@payroll/contract";
type Note = { en: string; ar: string };

export const OWES_WORDS: Note = { en: "reply to our last question",
  ar:
    marketingArabicOr("site-deploy-scheduler-words.k001",
      "reply to our last question") };

export const NOTES = {
  nudge: (owes: Note): Note => ({
    en: `A reminder from us: to carry on with your order we need you to ${
      owes.en}. We will remind you once a day until you do.`,
    ar:
      marketingArabicOr("site-deploy-scheduler-words.k002",
        `A reminder from us: to carry on with your order we need you to ${
      owes.en}. We will remind you once a day until you do.`,
        { s0: owes.ar }) }),
  closed: { en: "Your order is now closed: we have not heard from you "
    + "for 30 days since you paid. As the terms say, there is no refund. "
    + "To go ahead, please place a new order.",
  ar:
    marketingArabicOr("site-deploy-scheduler-words.k003",
      "Your order is now closed: we have not heard from you for 30 days "
      + "since you paid. As the terms say, there is no refund. To go "
      + "ahead, please place a new order.") } as Note,
  issue: { en: "You have used both rounds of changes and we have not "
    + "received your approval. What exactly is the issue? Please reply "
    + "and tell us. A senior member of our team will read your answer.",
  ar:
    marketingArabicOr("site-deploy-scheduler-words.k004",
      "You have used both rounds of changes and we have not received "
      + "your approval. What exactly is the issue? Please reply and tell "
      + "us. A senior member of our team will read your answer.") } as Note,
};
