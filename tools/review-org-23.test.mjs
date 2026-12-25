// Review of w-org-23: what the finder of removed seats let through, and
// the blind judge's call after the door's role aliases went. Names are
// put together here so that no file shows one.
import assert from "node:assert/strict";
import test from "node:test";
import { goneLines, textOf } from "./lib/gone-names.mjs";
import { JUDGE_SEAT } from "./lib/bar-judge.mjs";
import { assemble, REPO } from "./lib/model-door.mjs";

const found = (s) => goneLines(s).length > 0;
const one = "colo" + "urist";
const two = ["so" + "und", "desig" + "ner"];
const trend = ["tre" + "nd", "and", "cul" + "ture", "ana" + "lyst"];
const mail = ["em" + "ail", "c" + "rm", "and", "auto" + "mation",
  "spec" + "ialist"];
const ar = ["\u0645\u062F" + "\u064A\u0631",
  "\u0627\u0644\u0645\u062C" + "\u062A\u0645\u0639"];

test("vowel marks and full-width letters do not hide a name", () => {
  assert.ok(found(`\u0645\u064F${ar[0].slice(1)} ${ar[1]}`), "marks");
  const wide = [...one].map((c) =>
    String.fromCharCode(c.charCodeAt(0) + 0xfee0)).join("");
  assert.ok(found(`ask ${wide} now`), "full width");
  assert.ok(found(`ask ${one.slice(0, 4)}\u00ad${one.slice(4)}`), "soft");
});

test("escapes and entities do not hide a name", () => {
  for (const s of [`"ask the\\n${one}"`, `a\\t${two.join(" ")}`,
    two.join("\\n"), two.join("&nbsp;"), two.join("%20")]) {
    assert.ok(found(s), s);
  }
});

test("run-together words and full old titles are found", () => {
  for (const w of [two, trend, mail]) {
    assert.ok(found(`ask ${w.join(" ")} now`), w.join(" "));
    assert.ok(found(`id: ${w.join("")}`), w.join(""));
    assert.ok(found(`ask ${w.join(" ")}s now`), "plural");
  }
  assert.ok(found(`ask ${mail.filter((x) => x !== "and").join(" & ")}`));
});

test("a name over several lines is found once, on its first", () => {
  assert.deepEqual(goneLines(`x\n${trend.join("\n")}\ny`), [2]);
  assert.deepEqual(goneLines(`x\n\n${two.join(" ")}`), [3]);
});

test("a file with a zero byte is still read", () => {
  const bytes = Buffer.from(`\0\0 ask the ${one} now`);
  assert.ok(found(textOf("docs/a.md", bytes)));
  assert.equal(textOf("docs/a.png", bytes), "");
});

test("the blind judge gets the rules and no output check", () => {
  const seat = assemble(JUDGE_SEAT, REPO, { service: "website" });
  const blind = assemble(JUDGE_SEAT, REPO,
    { service: "website", blind: true });
  assert.ok(seat.checks.length > 0);
  assert.deepEqual(blind.checks, []);
});
