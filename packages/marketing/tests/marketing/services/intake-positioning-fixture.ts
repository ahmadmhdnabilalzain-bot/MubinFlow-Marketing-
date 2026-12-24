// A positioning that stands, and the answers it rests on (LEDGER 4zd),
// for the intake chat tests that only need the chat to go through.
import type { MarketingIntakeAgentTurn } from "../../../src/marketing";

export const POSITION_ANSWERS: Record<string, string> = {
  buyer: "Families planning a birthday; a parent decides",
  today: "Supermarket cakes, or asking around on WhatsApp",
  annoys: "The cake looks nothing like the picture",
  proof: "Forty photos of cakes we have delivered",
  notReady: "nothing",
};

export const DIFFERENCE = "You see the sketch before we bake, instead of "
  + "hoping it matches";

export const POSITIONING = {
  buyer: { who: "Parents planning a child's birthday", decides: "A parent",
    wants: "A cake that looks as promised", source: "client:buyer" },
  today: [{ say: "Order from a supermarket or ask around",
    source: "client:today" }],
  cost: [{ say: "The cake does not match the picture",
    source: "client:annoys" }],
  difference: [{ say: DIFFERENCE, source: "client:buyer" }],
  proof: [{ say: "Photos of delivered cakes", source: "client:proof" }],
  notYet: [],
};

/** A ready turn gets the answers not yet held, the positioning and the
 * difference read back, as a real agent gives them. */
export function withPositioning(t: MarketingIntakeAgentTurn,
  held: Record<string, unknown>, positioned: boolean):
  MarketingIntakeAgentTurn {
  if (t.ready !== true) return t;
  const given = new Set((t.floor ?? []).map((f) => f.field));
  const more = Object.entries(POSITION_ANSWERS)
    .filter(([f]) => !(f in held) && !given.has(f))
    .map(([field, value]) => ({ field, value }));
  return { ...t, floor: [...(t.floor ?? []), ...more],
    ...(positioned || t.positioning !== undefined ? {}
      : { positioning: POSITIONING }),
    say: `${t.say}\n${DIFFERENCE}` };
}

/** A needs list with nothing open, which the real agent works out; the
 * scripts add it to a turn that asks for review (LEDGER 5bw). */
export const NEEDS = [{ id: "offer", what: "What is sold", step: "concept",
  why: "the page says it", without: "it is guessed", must: true,
  way: "known" as const, status: "met" as const,
  answer: "landing page" }];

/** A ready turn that had no needs gets them, and its read-back shows
 * the fact met, as a real agent's does. */
export const withNeeds = (t: MarketingIntakeAgentTurn) => ({ ...t,
  needs: NEEDS, say: `${t.say} You told us: ${NEEDS[0]!.answer}.` });

/** The five things a plan needs, each in the client's first typed words,
 * as a real agent holds them by the time it asks for review. */
export const basicsOf = (turns: { from: string; text: string }[]) => {
  const said = turns.find((t) => t.from === "client"
    && !t.text.startsWith("[the client uploaded"))?.text.slice(0, 400);
  return said === undefined ? {} : { basics: Object.fromEntries(
    ["goal", "season", "buyer", "sells", "shows"]
      .map((k) => [k, { said }])) };
};

/** A journey's scripted turn as the real agent gives it: a ready one
 * carries the positioning and what the order needs. */
export function wholeTurn(t: MarketingIntakeAgentTurn):
  MarketingIntakeAgentTurn {
  const w = withPositioning(t, {}, false);
  return w.ready === true && w.needs === undefined
    ? withNeeds(w) : w;
}
