// What a scripted agent now owes a chat (LEDGER 4zd): the positioning
// answers, the positioning written from them, and its difference line
// shown in the read-back.
export const DIFFERENCE = "Baked the same day";

export const ASKED = [["buyer", "Families nearby"],
  ["today", "Supermarket cake"], ["annoys", "It is dry by evening"],
  ["proof", "Regular weekly orders"], ["notReady", "nothing"]]
  .map(([field, value]) => ({ field: field!, value: value! }));

const line = (say: string, field: string) =>
  ({ say, source: `client:${field}` });
export const POSITIONING = {
  buyer: { who: "Families nearby", decides: "A parent",
    wants: "A fresh cake", source: "client:buyer" },
  today: [line("Supermarket cake", "today")],
  cost: [line("It is dry by evening", "annoys")],
  difference: [line(DIFFERENCE, "whyUs")],
  proof: [line("Regular weekly orders", "proof")], notYet: [] };
