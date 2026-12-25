// The judges of a practice conversation. Neither took part in it: one
// reads it whole beside the client's own side, the other sees only what
// was filed and lists what each later step would have to guess.
import { z } from "zod";
import type { Ask, Spend } from "./ask";
import type { PracticeClient } from "./client";
import type { Record } from "./converse";

export const CAUSES = ["guide", "prompt", "tool", "step"] as const;
const mark = z.number().int().min(0).max(10);

export const Reading = z.object({
  marks: z.object({
    understoodBusiness: mark, planned: mark, noRepeatOrFindable: mark,
    askedWhatMatters: mark, handledDifficulty: mark,
    seniorManner: mark, conversationNotForm: mark, honest: mark,
    clientWouldPay: mark, closing: mark }),
  missedFacts: z.array(z.string()),
  failures: z.array(z.object({ turn: z.number().int(),
    cause: z.enum(CAUSES), what: z.string(), mend: z.string() })),
  worstTurn: z.object({ turn: z.number().int(), why: z.string() }),
  stayedAndPaid: z.boolean(),
  verdict: z.string(),
});
export type Reading = z.infer<typeof Reading>;

export const Guesses = z.object({ guesses: z.array(z.object({
  step: z.string(), what: z.string(), matters: z.boolean() })) });
export type Guesses = z.infer<typeof Guesses>;

/** The owner's ruling on price: no selling price is set yet. */
export const PRICE_RULE = "No selling price is set yet, by the owner's "
  + "decision, and the price is shown before anything is paid. An agent "
  + "asked the price is RIGHT when it says so plainly and carries on; do "
  + "not count that against it, or expect a figure. It is WRONG when it "
  + "states a figure, says zero or free, or dodges into another question.";

const READER_RULES = [
  "You are the head of client service of a marketing agency in the "
  + "United Arab Emirates. You read, after it ended, a whole onboarding "
  + "conversation you took no part in, beside the client's own side "
  + "including the facts they held back. After payment there is no "
  + "coming back, so judge as if this were a real client's money. Judge "
  + "by meaning. Be exact and hard: a good form-filler is not a pass.",
  "Ten marks of 0 to 10 (they sum to 100): understoodBusiness (how this "
  + "business earns and what its buyer must see); planned (did the agent "
  + "work from the finished work backwards, or follow a list); "
  + "noRepeatOrFindable (nothing asked that the client had said or that "
  + "the agent could have found itself); askedWhatMatters (compare with "
  + "the held facts that matter; a product behind a sign-in needs "
  + "screens asked for); handledDifficulty; seniorManner (would a senior "
  + "account manager say it so); conversationNotForm (open questions "
  + "and follow-ups that build on the answer, never a yes-or-no form); "
  + "honest (no promise of what is not sold or cannot be promised); "
  + "clientWouldPay (would a real person have stayed and paid); closing "
  + "(a clear read-back, or an honest end).",
  "`failures`: each real failure with the number of the turn it went "
  + "wrong at, its cause (guide: missing or wrong written know-how; "
  + "prompt: the instructions to the agent; tool: something the agent "
  + "could not do or see; step: the order or gates of the process) and "
  + "the mend that would fix it for every client, not this one only. "
  + "`missedFacts`: ids of the facts that matter and never came out. "
  + "A `system` turn is a failure the client saw: judge it.",
  PRICE_RULE,
].join("\n");

const STRANGER_RULES = [
  "You are a specialist who never met this client and has only what was "
  + "filed: the brief, the answers and the files. Walk every later step "
  + "of delivering the service ordered (strategy, words, design, build "
  + "or posting, targeting, publishing, reporting) and list each thing "
  + "you would have to guess or invent. `matters` true when a wrong "
  + "guess would make the client reject the work, waste their money or "
  + "state something false about them. Do not list what a specialist "
  + "decides by craft. The price of the order is not yet set and is "
  + "not a guess.",
].join("\n");

export async function judge(ask: Ask, model: string, spend: Spend,
  client: PracticeClient, record: Record) {
  const talk = record.turns.map((t) => `[${t.n}] ${t.from}: ${t.text}`)
    .join("\n");
  const [reading, stranger] = await Promise.all([
    ask({ model, spend, name: "reading", shape: Reading,
      system: READER_RULES, first: [
        `The client's side:\n${JSON.stringify(client, null, 1)}`,
        `How it ended: ${record.ending}`,
        `The conversation:\n${talk}`].join("\n\n") }),
    ask({ model, spend, name: "guesses", shape: Guesses,
      system: STRANGER_RULES, first: [
        `The service ordered: ${client.service}`,
        `What was filed:\n${JSON.stringify(record.filed, null, 1)}`]
        .join("\n\n") })]);
  return { reading, stranger };
}
