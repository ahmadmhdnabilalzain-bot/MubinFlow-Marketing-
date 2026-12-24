// The lead's rulings on the review: a film script no reader has read
// never goes on (5br), the readers get the owner's words on app names
// (4sv), a film's title words are in its script, and the word-check
// table holds each row once.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { systemOf } from "./lib/meaning-reader.mjs";
import { mendScript, reviseScript, writeFilmScript }
  from "./lib/social-film-script.mjs";
import { scriptOf } from "./lib/social-order-script.mjs";

const brief = { business: "Kestrel Bakery", offer: "Bread",
  positioning: { buyer: { say: "A cafe owner" } }, mustNotSay: [],
  facts: {} };
const shot = (more) => ({ seconds: 3, motif: true, still: "s", words: "",
  happens: "Bread comes out", heard: "An oven door", text: "", screen: "",
  ...more });
const script = { caption: "Fully compliant bread.", motif: "a tray",
  person: { who: "a cafe owner", sex: "man", age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false,
      text: "Kestrel Bakery" })] };
const write = async () => JSON.stringify(script);
const got = { script, base: "", reading: { myBusiness: false,
  offered: "cakes" } };

// every way a reader can fail to have read
const NOT_READ = {
  "an empty answer": { ask: async () => ({ text: "" }) },
  "an unreadable answer": { ask: async () => ({ text: "all fine" }) },
  "no verdict": { ask: async () => ({ text: "{}" }) },
  "a failed call": { ask: async () => { throw new Error("down"); } },
  "a door that skips the call": { ask: async () => ({ text: "" }),
    door: async (step) => (step === "social-script-meaning" ? {} : {}) },
};
const roads = {
  write: (r) => writeFilmScript({ brief, write, onFile: "bread", ...r }),
  mend: (r) => mendScript({ brief, write, got, ...r }),
  revise: (r) => reviseScript({ brief, write, got, notes: "x", ...r }),
};

for (const [road, run] of Object.entries(roads)) {
  for (const [how, reader] of Object.entries(NOT_READ)) {
    test(`${road}: ${how} lets no script on`, async () => {
      await assert.rejects(run(reader),
        /meaning reading|down|the reader/);
    });
  }
}

test("page and script readers get the words on app names", () => {
  for (const kind of ["page", "script"]) {
    const s = systemOf(kind);
    assert.ok(s.includes("All apps are labelled this way"), kind);
    assert.ok(s.includes("MubinFlow - Insurance Brokers"), kind);
    assert.ok(s.includes("MubinFlow - Marketing"), kind);
    assert.ok(s.includes("names the company only"), kind);
  }
});

test("a film's script holds its title and ad words", () => {
  const { en, ar } = scriptOf({ adScript: { onScreen: "Order today" },
    film: { shots: [{ scene: "an oven", line: "صباح الخير" }],
      title: { words: "Daily Bread", sub: "since dawn",
        cards: [{ shot: 2, words: "Warm" }],
        closing: { words: "Come in" } } } });
  for (const w of ["صباح الخير", "Daily Bread", "since dawn", "Warm",
    "Come in", "Order today"]) {
    assert.ok(en.includes(w) && ar.includes(w), w);
  }
});

test("the word-check table holds each file once", () => {
  const t = JSON.parse(readFileSync(new URL(
    "./fixtures/word-checks.json", import.meta.url), "utf8"));
  for (const list of Object.values(t).filter(Array.isArray)) {
    const files = list.filter((x) => typeof x === "string");
    assert.deepEqual(files.filter((x, i) => files.indexOf(x) !== i), []);
  }
});
