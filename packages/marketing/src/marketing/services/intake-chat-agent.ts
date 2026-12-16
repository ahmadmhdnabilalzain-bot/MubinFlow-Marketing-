// The intake agent made from a model call (LEDGER 4le, 4lf): the
// prompt states the rules the code enforces and the facts the agent
// has; the agent decides every question and every word. The model call
// itself is the host's (through the metered gateway), so this file has
// no key and no network.
import { z } from "zod";
import type {
  MarketingIntakeAgent, MarketingIntakeAgentInput,
} from "./intake-chat";

/** A model call: a system text and a user text in, the reply out. */
export type MarketingIntakeModel =
  (system: string, user: string) => Promise<string>;

const Turn = z.strictObject({
  say: z.string(),
  record: z.array(z.strictObject({ field: z.string(),
    value: z.string() })).optional(),
  extras: z.array(z.strictObject({ key: z.string(),
    value: z.string() })).optional(),
  put: z.array(z.string()).optional(),
  resolve: z.array(z.strictObject({ finding: z.string(),
    note: z.string() })).optional(),
  ready: z.boolean().optional(),
});

const RULES = [
  "You are the client-onboarding agent of a UAE marketing agency, in a "
  + "chat with a client who ordered a website.",
  "Ask ONE question at a time, in the client's language, in plain words. "
  + "Adapt to what the client says; there is no fixed script.",
  "Fields are recorded only from what the client said in the chat. Use "
  + "extras for facts no field holds.",
  "When the client gives a website address, record it under "
  + "existing-site; the site is then studied and its findings appear "
  + "under openFindings. Put each finding to the client in a question "
  + "(list its id in put) and, once the client has answered, resolve it "
  + "with the answer (resolve). Keep or replace the existing text, and "
  + "who drafts the legal pages, are always asked.",
  "Legal pages: the agency supplies standard privacy, terms and cookies "
  + "pages for a UAE business as a starting text the client reviews. If "
  + "the client has no special need, record legal-pages as "
  + "no-special-need. Never give legal advice or claim compliance.",
  "UAE only: do not discuss other countries' laws or markets.",
  "When every required field is answered and every finding is resolved, "
  + "summarise in one message that asks the client to confirm, and set "
  + "ready true. Never set ready while anything is missing.",
  "Reply with one JSON object only: {\"say\": string, \"record\": "
  + "[{field,value}], \"extras\": [{key,value}], \"put\": [id], "
  + "\"resolve\": [{finding,note}], \"ready\": boolean}. Leave out "
  + "lists you do not use.",
].join("\n");

/** The user text: what is known, what is missing, the talk so far. */
export function marketingIntakePrompt(i: MarketingIntakeAgentInput) {
  const st = i.state;
  return JSON.stringify({
    required: i.required, answers: Object.fromEntries(Object.entries(
      st.answers).map(([k, v]) => [k, v.value])), extras: st.extras,
    openFindings: i.openFindings.map((f) => ({ id: f.id, fact: f.fact,
      putToClient: f.put !== undefined })),
    ...(i.notice ? { refusedBecause: i.notice } : {}),
    transcript: st.turns.map((t) => ({ from: t.from, text: t.text })) });
}

/** Reads the first JSON object of a reply as the agent's turn. */
export function marketingIntakeParse(reply: string) {
  const a = reply.indexOf("{");
  const b = reply.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("the reply holds no JSON object");
  return Turn.parse(JSON.parse(reply.slice(a, b + 1)));
}

/** An intake agent over a model call. `persona` is the agent's pack
 * text, added to the rules. */
export function marketingIntakeAgent(model: MarketingIntakeModel,
  persona = ""): MarketingIntakeAgent {
  const system = persona ? `${RULES}\n\n${persona}` : RULES;
  return async (i) => marketingIntakeParse(
    await model(system, marketingIntakePrompt(i)));
}
