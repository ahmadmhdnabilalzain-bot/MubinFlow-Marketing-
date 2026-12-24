// Review of the meaning check: a revision asked without a `door` still
// gets its reading, as a first script and a mend do.
import test from "node:test";
import assert from "node:assert/strict";
import { reviseScript } from "./lib/social-film-script.mjs";

const shot = (more) => ({ seconds: 3, motif: true, still: "s", words: "",
  happens: "Bread comes out", heard: "An oven door", text: "", screen: "",
  ...more });
const script = { caption: "Cheaper than your lunch.", motif: "a tray",
  person: { who: "a cafe owner", sex: "man", age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false,
      text: "Kestrel Bakery" })] };
const faults = [{ rule: 1, quote: "Cheaper than your lunch.",
  why: "a price" }];

test("a revision with no door is still read, and refused", async () => {
  await assert.rejects(reviseScript({ notes: "x",
    brief: { business: "Kestrel Bakery", offer: "Bread",
      positioning: { buyer: { say: "A" } }, mustNotSay: [], facts: {} },
    got: { script, base: "" },
    write: async () => JSON.stringify(script),
    ask: async () => ({ text: JSON.stringify({ faults }) }) }),
  /the reader: "Cheaper than your lunch\."/);
});
