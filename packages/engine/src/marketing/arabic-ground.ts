// Whether Arabic content may be proposed and made for a client, and on
// what ground (`LEDGER.md` 4bm). Two grounds only: the client's own
// social accounts already carry posts in Arabic, as observed on those
// accounts; or the client ticked "Consider Arabic for content
// creation" at set-up. A site with Arabic pages is not a ground, and
// the languages a client writes in are not either. One function
// answers, and every other rule asks it.
import { z } from "zod";
import { marketingParse } from "./common";

const Input = z.object({
  considerArabic: z.boolean().optional(),
  observedArabic: z.object({
    posts: z.number().int().min(0), ofPosts: z.number().int().min(0),
    accounts: z.array(z.string()).optional(),
    at: z.string().optional(),
  }).optional(),
});
export type MarketingArabicInput = z.input<typeof Input>;

/** The answer, the ground it rests on and the evidence kept with it
 * for the operator. */
export type MarketingArabicGround =
  | { allowed: true; ground: "observed-posts"; evidence: string }
  | { allowed: true; ground: "ticked"; evidence: string }
  | { allowed: false; ground: "none"; evidence: string };

/** The answer for a client's record. Observed posts come first: they
 * are what the client already does. A box ticked is the other ground;
 * an input that cannot be read gives no ground. */
export function marketingArabicGround(input: MarketingArabicInput):
  MarketingArabicGround {
  const r = marketingParse(Input, input);
  if (!r.ok) {
    return { allowed: false, ground: "none",
      evidence: "the client's record could not be read" };
  }
  const seen = r.data.observedArabic;
  if (seen !== undefined && seen.posts > 0) {
    return { allowed: true, ground: "observed-posts",
      evidence: `${seen.posts} of ${seen.ofPosts} posts read on the `
        + `client's own accounts are in Arabic${seen.at === undefined ? ""
          : ` (read ${seen.at})`}` };
  }
  if (r.data.considerArabic === true) {
    return { allowed: true, ground: "ticked", evidence: "the client "
      + "ticked \"Consider Arabic for content creation\" at set-up" };
  }
  return { allowed: false, ground: "none", evidence: seen === undefined
    ? "the box is not ticked and no post of the client's accounts has "
      + "been read for its language"
    : `the box is not ticked and none of ${seen.ofPosts} posts read on the `
      + "client's accounts is in Arabic" };
}
