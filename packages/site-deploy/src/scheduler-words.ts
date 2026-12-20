// What the client reads from the order rules (LEDGER 4rg, 4rh, 4rm):
// plain words in English and in formal Arabic. No ids, no jargon.
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/site-deploy-scheduler-words.json";
const arIn = marketingArabicIn("site-deploy-scheduler-words", arGroup);
type Note = { en: string; ar: string };

export const OWES_WORDS: Note = { en: "reply to our last question",
  ar: arIn("k001", "reply to our last question") };

export const NOTES = {
  nudge: (owes: Note): Note => ({
    en: `A reminder from us: to carry on with your order we need you to ${
      owes.en}. We will remind you once a day until you do.`,
    ar:
      arIn("k002",
        `A reminder from us: to carry on with your order we need you to ${
      owes.en}. We will remind you once a day until you do.`,
        { s0: owes.ar }) }),
  closed: { en: "Your order is now closed: we have not heard from you "
    + "for 30 days since you paid. As the terms say, there is no refund. "
    + "To go ahead, please place a new order.",
  ar:
    arIn("k003",
      "Your order is now closed: we have not heard from you for 30 days "
      + "since you paid. As the terms say, there is no refund. To go "
      + "ahead, please place a new order.") } as Note,
  issue: (link?: string): Note => ({
    en: "You have used both rounds of changes and we have not received "
      + "your approval. What exactly is the issue? Please reply and tell "
      + "us. A senior member of our team will read your answer."
      + (link ? ` You can also write to us here: ${link}` : ""),
    ar:
      arIn("k004",
        "You have used both rounds of changes and we have not received "
      + "your approval. What exactly is the issue? Please reply and tell "
      + "us. A senior member of our team will read your answer."
      + (link ? ` You can also write to us here: ${link}` : ""),
        { s0: link ? arIn("k901", ` You can also write to us here: ${link}`,
          { s0: link }) : "" }) }),
};
