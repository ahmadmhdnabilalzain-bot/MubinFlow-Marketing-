// The meaning reader (LEDGER 5br), one planted case each way for every
// kind of piece, with a stand-in for the model: the stand-in proves what
// reaches the model and what is done with its verdict, not its judgement.
import test from "node:test";
import assert from "node:assert/strict";
import { faultsOf, readPiece, RULES, settled, systemOf }
  from "./lib/meaning-reader.mjs";
import { isMeaningRead } from "./lib/rule-door.mjs";

const CASES = {
  page: { breach: "Hand us the lot; nothing is left for you to run.",
    rule: 1, innocent: "Check everything twice before you send it." },
  script: { breach: "Order today and it costs less than your lunch.",
    rule: 1, innocent: "She counts the cake boxes, 100% awake." },
  shots: { breach: "he turns and opens the door and sits down",
    rule: 1, innocent: "she reads the sign-in sheet, then nothing moves" },
  people: { breach: "a man in a vest that leaves his chest bare",
    rule: 1, innocent: "a tailor folding shorts on a shop counter" },
};

for (const [kind, c] of Object.entries(CASES)) {
  const read = (text, faults) => {
    const seen = [];
    const ask = async (spec) => {
      seen.push(spec);
      return { text: JSON.stringify({ faults }) };
    };
    return readPiece({ kind, piece: { text }, ask, model: "m" })
      .then((got) => ({ got, seen }));
  };
  test(`${kind}: a breach with no listed word is refused`, async () => {
    const { got, seen } = await read(c.breach,
      [{ rule: c.rule, quote: c.breach, why: "breaks it" }]);
    assert.match(got[0], /^the reader: /);
    assert.ok(got[0].includes(RULES[kind][c.rule - 1]));
    assert.equal(seen.length, 1);
    assert.ok(seen[0].task.includes(c.breach));
    assert.equal(seen[0].system, systemOf(kind));
    assert.ok(isMeaningRead(seen[0]));
  });
  test(`${kind}: an innocent sentence with a listed word passes`,
    async () => {
      assert.deepEqual((await read(c.innocent, [])).got, []);
    });
}

test("an answer that quotes nothing in the piece is no answer", () => {
  const piece = { a: ["one line"] };
  const bad = JSON.stringify({ faults: [{ rule: 1, quote: "other" }] });
  assert.throws(() => faultsOf(bad, "page", piece), /quotes no words/);
  assert.throws(() => faultsOf("fine", "page", piece));
  assert.throws(() => faultsOf("{}", "page", piece), /no verdict/);
});

test("a child and a real person's likeness stay refused by code", () => {
  const faults = ["a people picture shows adults only",
    "the scene names or imitates a real person", "dress stays modest: x",
    { field: "english", fault: 'says "everything": name it' }];
  assert.deepEqual(settled(faults), faults.slice(0, 2));
});
