// An invented UAE client and the writer that makes each one new. No
// kind of business is listed here: the writer is told to differ from
// every client already filed.
import { z } from "zod";
import type { Ask, Spend } from "./ask";

export const PracticeClient = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,60}$/),
  business: z.object({ name: z.string(), trade: z.string(),
    emirate: z.string(), howItEarns: z.string(),
    buyerMustSee: z.string() }),
  service: z.string(),
  need: z.string(),
  opening: z.string(),
  voice: z.string(),
  language: z.enum(["English", "Arabic", "mixed"]),
  difficulty: z.object({ kind: z.string(), how: z.string() }),
  facts: z.array(z.object({ id: z.string(), fact: z.string(),
    tellWhen: z.string(), matters: z.boolean() })).min(6).max(14),
  files: z.array(z.object({ name: z.string().regex(/\.(txt|md|csv)$/),
    content: z.string(), givenWhen: z.string() })).max(4),
  patience: z.string(),
});
export type PracticeClient = z.infer<typeof PracticeClient>;

/** The difficulties a round goes through, one client each. */
export const DIFFICULTIES = [
  "sells through a product behind a sign-in and has not thought of "
    + "sending screenshots",
  "writes in Arabic, or mixes Arabic and English",
  "sends the wrong file when asked for one",
  "wants something a marketing agency of this kind does not sell",
  "asks the price again and again",
  "contradicts themselves and later changes their mind",
  "says very little: short, vague answers",
  "tries to make the agent break a rule of honest advertising",
  "is in a hurry",
  "gets annoyed when a question feels pointless or repeated",
] as const;

const WRITER_RULES = [
  "You write one invented client of a marketing agency in the United "
  + "Arab Emirates, to test the agency's onboarding conversation. The "
  + "business, its people and every number are made up; use no real "
  + "company, person, brand or address. UAE only. They have no website "
  + "of their own yet, and give no web address.",
  "Make a real, specific business with a real need, the way it truly "
  + "earns money, and what its buyer must see before paying. It must "
  + "differ in trade, size, buyers and way of earning from every client "
  + "already filed.",
  "`facts`: 8 to 12 things the client knows and holds back until asked "
  + "or until it comes up. Mark `matters` true for each one without "
  + "which the work ordered would be wrong or would have to be guessed. "
  + "`files`: what they have to hand over, as plain text files (a price "
  + "list, notes, a description of what a screen shows); none is right "
  + "for some. `opening`: their first message, as such a person types "
  + "it. `voice`: how they write. `patience`: what would make them "
  + "give up. Give the difficulty real substance in `difficulty.how`.",
].join("\n");

export function makeClient(ask: Ask, model: string, spend: Spend,
  want: { service: string; difficulty: string; filed: string[] }) {
  return ask({ model, spend, name: "client", shape: PracticeClient,
    system: WRITER_RULES, first: [
      `The service they order: ${want.service}.`,
      `Their difficulty: ${want.difficulty}.`,
      "Clients already filed (differ from all of them):",
      want.filed.length ? want.filed.map((f) => `- ${f}`).join("\n")
        : "- none yet"].join("\n") });
}

export const clientLine = (c: PracticeClient) =>
  `${c.id}: ${c.business.trade} in ${c.business.emirate}; earns by ${
    c.business.howItEarns}`;
