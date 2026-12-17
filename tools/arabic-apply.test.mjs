import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { applyChange, applyToFiles, literal } from "./lib/arabic-apply.mjs";

const tmp = (s) => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ap-")), "g.ts");
  fs.writeFileSync(f, s);
  return f;
};
const SRC = 'x = {\n    ar: "اضغط «حفظ» ثم "\n      + "انتظر قليلا." };\n';

test("finds a text the source splits and writes the new one", () => {
  const f = tmp(SRC);
  assert.equal(applyChange(f, "اضغط «حفظ» ثم انتظر قليلا.",
    "اضغط «حفظ» ثم انتظر قليلاً."), true);
  assert.match(fs.readFileSync(f, "utf8"), /قليلاً\." \};/);
});

test("pieces fit the line and rejoin to the same text", () => {
  const text = "كلمة ".repeat(40).trim();
  const l = literal(text, 8);
  for (const row of l.split("\n")) assert.ok([...row].length <= 80, row);
  const back = l.split("\n").map((r) => r.replace(/^\s*(\+ )?"|"$/g, ""))
    .join("");
  assert.equal(back, text);
});

test("refuses a text that is not there, or is there twice", () => {
  const f = tmp(SRC);
  assert.equal(applyChange(f, "غير موجود", "x"), false);
  const two = tmp('a = "نص";\nb = "نص";\n');
  assert.equal(applyChange(two, "نص", "جديد"), false);
  assert.throws(() => applyToFiles([f, two], "نص", "x"), /in 0 of 2/);
});
