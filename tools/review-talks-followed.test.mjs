// A ruling really changes what happens next, and every turn of a talk is
// its seat's own words or a stated fact.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { askRich } from "./lib/rich-ask.mjs";
import { comparedWithBar, readBar } from "./lib/film-bar.mjs";

const CONCEPT = { id: "c1", name: "n" };

test("a ruling on the motion choice is carried out", async () => {
  const chosen = [];
  const ask = async (a) => {
    chosen.push(a.task);
    return { costUsd: 0, text: '{"routes":[{"kind":"film","why":"motion"}],'
      + '"pages":[],"references":["https://example.ae"]}' };
  };
  const have = '{"confirmed":true,"words":"I have the ruling."}';
  const rule = '{"stands":false,"words":"Keep it still."}';
  const say = async (_role, step) => ({ rule, have,
    read: '{"settled":false,"words":"Why none?"}' })[step];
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
      ? '{"stands":false,"words":"Record the pour sound."}'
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
  // a remade film is a fact: the maker is given no words
  assert.equal(rec.talks[0].turns.some((t) => t.kind === "answer"), false);
});

test("a ruling nobody confirms holds the choice", async () => {
  const ask = async () => ({ costUsd: 0, text:
    '{"routes":[{"kind":"film","why":"motion"}],"pages":[],'
    + '"references":["https://example.ae"]}' });
  const say = async (_role, step) => ({
    rule: '{"stands":false,"words":"Keep it still."}',
    have: '{"confirmed":false,"words":"I do not have it."}',
    read: '{"settled":false,"words":"Why none?"}' })[step];
  await assert.rejects(
    askRich(CONCEPT, ask, undefined, undefined, { talks: [], say }),
    /not confirmed/);
});
