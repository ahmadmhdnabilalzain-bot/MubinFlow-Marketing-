import test from "node:test";
import assert from "node:assert/strict";
import { captionTiming, countChars, endCard } from "./caption-timing.mjs";

test("marks are counted apart", () => {
  const c = countChars("مَرْحَبًا بكم");
  assert.equal(c.withMarks - c.without, 4);
});

test("34 chars in 2 s: 2.0 s at 17, 1.7 at 20; stricter fails", () => {
  const t = "a".repeat(34);
  const o = captionTiming(t, 1.8);
  assert.equal(o.needed[17], 2);
  assert.equal(o.needed[20], 1.7);
  assert.equal(o.verdict, "fail");
  assert.ok(Math.abs(o.short - 0.2) < 1e-9);
  assert.equal(captionTiming(t, 2).verdict, "pass");
});

test("a line that passes at 20 but not 17 is judged at 17", () => {
  const o = captionTiming("x".repeat(36), 2);
  assert.equal(o.verdict, "fail");
});

test("end card: tagline 28, number 13 via price flag", () => {
  const o = endCard(28, 0, { price: true, film: 30 });
  assert.ok(Math.abs(o.single - (28 / 17 + 4)) < 1e-9);
  assert.ok(Math.abs(o.share - o.bilingual / 30) < 1e-9);
});

test("bilingual takes the longer, never the sum; number floor 4 s", () => {
  const o = endCard(17, 51, {});
  assert.equal(o.bilingual, 51 / 17 + 2);
  const n = endCard(5, 0, { number: true });
  assert.equal(n.bilingual, 4);
});
