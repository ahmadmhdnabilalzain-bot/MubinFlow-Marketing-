// An exam case passes only on a review that says pass.
import assert from "node:assert/strict";
import { test } from "node:test";
import { markCase, reviewVerdict } from "./lib/pool-exam-mark.mjs";

test("a verdict is read in its other forms", () => {
  assert.equal(reviewVerdict("This fails: no price.").verdict, "fail");
  assert.equal(reviewVerdict("Failed. Wrong seat.").verdict, "fail");
  assert.equal(reviewVerdict("It passes.").verdict, "pass");
});

const line = { units: {}, rulesVersion: "1", pool: {
  services: ["website"], passages: [], segments: [
    { id: "website/rules", sha: "a" },
    { id: "website/order-steps", sha: "b" }] } };
const sit = (review) => markCase({ id: "w-01", role: "r", expect: [],
  applies: [], trap: { kind: "price", fail: ["zzz"] } },
{ text: "Fine.", line, faults: [], judge: { oursWins: true, line },
  review }, "website", process.cwd());

test("a review that gives no verdict does not pass the case", () => {
  const m = sit({ line, text: "It reads well enough." });
  assert.equal(m.pass, false);
  assert.match(m.notes.join(" "), /no verdict/);
});

test("a review that says pass does", () => {
  assert.equal(sit({ line, text: "Pass: it holds." }).pass, true);
});
