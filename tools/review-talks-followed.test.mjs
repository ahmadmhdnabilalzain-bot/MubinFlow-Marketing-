// A ruling really changes what happens next, and every turn of a talk is
// its seat's own words or a stated fact.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ruled } from "./lib/had-testkit.mjs";
import { askRich } from "./lib/rich-ask.mjs";
import { comparedWithBar, readBar } from "./lib/film-bar.mjs";

const CONCEPT = { id: "c1", name: "n" };

test("a ruling on the motion choice is carried out", async () => {
  const chosen = [];
  const ask = async (a) => {
    chosen.push(a.task);
    // told the ruling, the maker chooses again, and otherwise
    const why = /ruling to follow/.test(a.task) ? "still" : "motion";
    return { costUsd: 0, text: `{"routes":[{"kind":"film","why":"${why}"}],`
      + '"pages":[],"references":["https://example.ae"]}' };
  };
  const have = '{"confirmed":true,"words":"I have the ruling."}';
  const say = async (_role, step) => ({ have,
    rule: ruled("Keep it still.", false),
    read: '{"settled":false,"words":"Why none?"}',
    confirm: '{"settled":true,"words":"It is still now."}' })[step];
  await askRich(CONCEPT, ask, undefined, undefined, { talks: [], say });
  assert.equal(chosen.length, 4, chosen.join().slice(0, 300));
  assert.match(chosen.at(-1), /ruling to follow: Keep it still\./);
});

test("a ruling on the film is told to whoever remakes it", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bar-"));
  const out = path.join(dir, "f.mp4");
  const bad = Object.fromEntries(readBar().aspects.map((a) => [a.id,
    { pass: false, seen: "no sound on the pour" }]));
  const d = { compareBar: async () => ({ aspects: bad }),
    barSay: async (_role, step) => (step === "rule"
      ? ruled("Record the pour sound.", false)
      : '{"confirmed":true,"words":"I have the ruling."}') };
  let why = "";
  for (let n = 0; n < 4; n += 1) {
    fs.writeFileSync(out, `film ${n}`);
    await comparedWithBar({ out, id: "x", dir, d }).catch((e) => {
      why = e.message;
    });
    if (why.includes("ruled:")) break;
  }
  assert.match(why, /ruled: Record the pour sound\./);
  const rec = JSON.parse(fs.readFileSync(path.join(dir, "x-bar.json")));
  // what the maker says in the talk is its seat's words, never code's
  const answers = rec.talks[0].turns.filter((t) => t.kind === "answer");
  assert.deepEqual([...new Set(answers.map((t) => t.text))],
    ["I have the ruling."]);
});
