// The one number of rounds between two agents (LEDGER 5dg): after this
// many without agreement the manager above rules, and a signer's returns
// go up a seat. No imports: the tools' plain node reads this file.

/** After this many answers not confirmed, the talk goes up; after this
 * many rulings refused, it holds. */
import { z } from "zod";

export const MARKETING_TALK_ROUNDS = 3;

/** A seat that says nothing is asked this often in all, then held. */
export const MARKETING_TALK_ASKS = 3;

/** A ruler that does not say whether the work stands is asked this often
 * in all, then the talk waits for a person. */
export const MARKETING_TALK_RULING_ASKS = 2;

/** The manager's paid questions on one text of the Arabic review, rulings
 * and take-backs together. At the ceiling nothing more is asked and the
 * text is held: it never approves one. It is the most one text needed. */
export const MARKETING_ARABIC_RULER_ASKS = 13;

/** No seat is asked to be short (5dp). The same words as in tools/. */
export const MARKETING_SAY_FULL =
  "Give everything the other needs to do the work: each point, in full.";
/** A vague point is asked about, never guessed at (LEDGER 5df). */
export const MARKETING_ASK_UNCLEAR = "If a point does not tell you which "
  + "part, what is wrong there and what it becomes, do not guess: ask about "
  + "that one thing.";
/** What every ask of a side shown a ruling says of it (LEDGER 5df). */
export const MARKETING_RULING_STANDS = "The ruling stands: say what you "
  + "now do by it, or the one thing that is unclear to you. "
  + MARKETING_ASK_UNCLEAR;
export const MARKETING_SAY_RULING = "Reply with one JSON object only: "
  + '{"confirmed": true or false, "words": "what you now do, or your '
  + 'question about the ruling"}. The ruling stands; you do not refuse '
  + 'it. "confirmed": false means it is not clear to you yet: put your '
  + 'question in "words", and the manager answers it. '
  + MARKETING_SAY_FULL;

/** The take-back, a question of its own with a field of its own, so that
 * a "stands" can never be read as one. */
export const MARKETING_SAY_TAKE_BACK = "Reply with one JSON object only: "
  + '{"takeBack": true or false, "words": "why, point by point"}. '
  + '"takeBack" is true only where you take your earlier decision back; '
  + "false keeps it in force. " + MARKETING_SAY_FULL;

/** One claim of a paid question, written once. The id is a key and is
 * built from a subject cut to 100 (bound: id, a record's key). */
export const MarketingArabicAsk = z.strictObject({
  client: z.string().min(1), id: z.string().min(1).max(200) });
