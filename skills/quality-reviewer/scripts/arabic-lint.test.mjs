import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./arabic-lint.mjs";

const codes = (t) => lint(t).map((f) => f.code);

test("flags Latin question mark, extended yeh and mixed digits", () => {
  assert.deepEqual(codes("هل تريد؟").length, 0);
  assert.ok(codes("هل تريد?").includes("LATIN-PUNCT"));
  assert.ok(codes("مدینة دبي").includes("PERSIAN-LETTER"));
  const m = codes("٣ غرف و 4 حمامات");
  assert.ok(m.includes("MIXED-DIGITS"));
});

test("edge: clean text, empty text, and a lone Latin brand are clean", () => {
  assert.equal(lint("").length, 0);
  assert.equal(lint("مرحبا بكم في Daleel Home Care، اتصلوا بنا.").length, 0);
  assert.ok(codes("شكرا  لكم").includes("DOUBLE-SPACE"));
});
