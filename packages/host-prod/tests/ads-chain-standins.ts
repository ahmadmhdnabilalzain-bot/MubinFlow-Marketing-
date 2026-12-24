// Stand-in answers for the ads' chain seats (LEDGER 5cm): the real
// prompts and parsing run, only the model's words are stood in.
import type { Ask } from "../src/search-doors";

const STRATEGY = { objective: "they order the day before", pillars: [{
  pillar: "Fresh", purpose: "bread goes stale", proofSources: ["not known"],
  formats: ["ad"], topics: ["dawn bake"], constraints: ["none"] }],
notMaking: [{ item: "stock scenes", reason: "fit any bakery" }],
rivals: { allShow: ["shelves"], weDoNot: "we show the oven" }, plain: {} };
const ROW = { pillar: "Fresh", buyer: "a family", change: "orders",
  whyForm: "one line" };
const SCENARIO = { who: "a parent", where: "the kitchen",
  happens: "the loaf is warm", turn: "baked at dawn", feel: "trust",
  next: "orders" };

/** `write` answers the ad writer; the chain seats are answered here. */
export const chainWriter = (write: Ask): Ask => async (a) => {
  const say = (x: unknown) => JSON.stringify(x);
  if (a.task.includes("file a short strategy")) return say(STRATEGY);
  if (a.task.includes("Plan each piece")) {
    const slots = /\[DATA the slots[^\n]*\n([^\n]*)/.exec(a.task)![1]!;
    return say({ pieces: (JSON.parse(slots) as unknown[]).map(() => ROW) });
  }
  if (a.task.includes("write the short scenario")) return say(SCENARIO);
  return write(a);
};

export const chainJudge = (anyFirm = false): Ask => async () =>
  JSON.stringify({ follows: true, anyFirm,
    why: anyFirm ? "any bakery could run it" : "" });
