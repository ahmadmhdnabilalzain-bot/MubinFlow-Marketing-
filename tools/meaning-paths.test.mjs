// The meaning reader on each road (LEDGER 5br), with a stand-in for the
// model: a breach with no listed word is refused on that road, and an
// innocent sentence with a listed word gets through it.
import test from "node:test";
import assert from "node:assert/strict";
import { filmOrder, reviseScript } from "./lib/social-film-script.mjs";
import { makePeopleSet } from "./lib/social-people.mjs";
import { pageMeant, productFaults } from "./lib/site-product-page.mjs";

const f = filmOrder({ business: "Kestrel Bakery", offer: "Bread",
  positioning: { buyer: { say: "A cafe owner" } }, mustNotSay: [],
  facts: {} });
const shot = (more) => ({ seconds: 3, motif: true, still: "s", words: "",
  happens: "Bread comes out", heard: "An oven door", text: "", screen: "",
  ...more });
const script = (caption) => ({ caption, motif: "an empty tray",
  person: { who: "a cafe owner", sex: "man", age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false,
      text: "Kestrel Bakery" })] });
const door = (step, _role, fn) => (step === "social-script-read"
  ? Promise.resolve({}) : fn());

const revise = (caption, faults) => reviseScript({ brief: { business:
  "Kestrel Bakery", offer: "Bread", positioning: { buyer: { say: "A" } },
  mustNotSay: [], facts: {} }, got: { script: script("Bread."), base: "" },
notes: "x", door, write: async () => JSON.stringify(script(caption)),
ask: async () => ({ text: JSON.stringify({ faults }) }) });

test("film script: the reader refuses what no word names", async () => {
  const quote = "Cheaper than your lunch.";
  await assert.rejects(revise(quote, [{ rule: 1, quote, why: "a price" }]),
    /the reader: "Cheaper than your lunch\."/);
});

test("film script: a listed word, innocently used, passes", async () => {
  const got = await revise("A compliant little tray.", []);
  assert.equal(got.script.caption, "A compliant little tray.");
});

const people = (scene, faults) => {
  const made = [];
  const make = async () => {
    made.push(scene);
    return { bytes: Buffer.from("p"), costUsd: 0 };
  };
  return makePeopleSet({ character: { id: "c", sheet: "One adult." },
    scenes: [scene], make, edit: make,
    meaning: async () => faults }).then((r) => ({ r, made }));
};

test("people pictures: refused by the reader, nothing made", async () => {
  const { r, made } = await people("a man, chest bare at a till",
    ["the reader: immodest"]);
  assert.equal(r.why, "the reader: immodest");
  assert.deepEqual(made, []);
});

test("people pictures: a listed word, innocent, is made", async () => {
  const { r, made } = await people("a tailor folding shorts", []);
  assert.equal(r.ok, true);
  assert.equal(made.length, 1);
});

const F = { footer: { lines: [] }, pages: ["Marketing"],
  products: [{ name: "Suite - Marketing", short: "Marketing" }] };
const page = (english, faults) => {
  const seen = [];
  return pageMeant(async (kind, piece) => {
    seen.push(piece);
    return faults;
  }, F, "Marketing", productFaults(F, "Marketing", english), english)
    .then((got) => ({ got, seen }));
};

test("site page: the reader refuses what no word names", async () => {
  const { got } = await page("Nothing is left for you to run.",
    ["the reader: claims all"]);
  assert.deepEqual(got, [{ field: "english",
    fault: "the reader: claims all" }]);
});

test("site page: a listed word, innocent, passes", async () => {
  const text = "Check everything twice before you send it.";
  assert.match(productFaults(F, "Marketing", text)[0].fault, /everything/);
  const { got, seen } = await page(text, []);
  assert.deepEqual(got, []);
  assert.equal(seen[0].page, text);
});
