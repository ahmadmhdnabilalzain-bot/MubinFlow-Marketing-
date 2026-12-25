// A ruling really changes what happens next, and every turn of a talk is
// its seat's own words or a stated fact.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { askRich } from "./lib/rich-ask.mjs";
import { comparedWithBar, readBar } from "./lib/film-bar.mjs";
import { ruled } from "./lib/had-testkit.mjs";

const CONCEPT = { id: "c1", name: "n" };

test("a ruling on the motion choice is carried out", async () => {
  const chosen = [];
  const ask = async (a) => {
    chosen.push(a.task);
    // the maker changes its choice once it is told the ruling
    const why = a.task.includes("Keep it still.") ? "stills" : "motion";
    return { costUsd: 0, text: `{"routes":[{"kind":"film","why":"${why}"}],`
      + '"pages":[],"references":["https://example.ae"]}' };
  };
  const have = '{"confirmed":true,"words":"I have the ruling."}';
  const say = async (_role, step) => ({ rule: ruled("Keep it still.", false),
    have,
    read: '{"settled":false,"words":"Why none?"}',
    confirm: '{"settled":true,"words":"Stills, as ruled."}' })[step];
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
    // the makers have nothing to say of their own go
    barSay: async (_role, step) => ({ answer: "{}", shot: "{}",
      rule: ruled("Record the pour sound.", false),
    })[step] ?? '{"confirmed":true,"words":"I have the ruling."}' };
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
  // a remade film is a fact: the maker is given no words
  assert.equal(rec.talks[0].turns.some((t) => t.kind === "answer"), false);
});
