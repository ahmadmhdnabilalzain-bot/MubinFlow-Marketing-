// Review of w-org-23: what the finder of removed seats let through, and
// the blind judge's call after the door's role aliases went. Names are
// put together here so that no file shows one.
import assert from "node:assert/strict";
import test from "node:test";
import { goneLines, textOf } from "./lib/gone-names.mjs";
import { JUDGE_SEAT } from "./lib/bar-judge.mjs";
import { assemble, REPO } from "./lib/model-door.mjs";

const found = (s, f) => goneLines(s, f).length > 0;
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

const mixer = ["desig" + "ner", "and", "mix" + "er"];
const soft = "compo" + "sitor";

test("an old pipeline name is found, spaced, joined or cased", () => {
  const p = ["Em" + "ail", "C" + "RM", "Ag" + "ent"];
  for (const s of [`${p[0]}/${p[1]} ${p[2]}`, p.join(""),
    p.join("_").toUpperCase()]) {
    assert.ok(found(s), s);
  }
  assert.ok(found(`ask ${two[0]} ${mixer.join(" ")}`));
  assert.ok(found(`ask ${two[0]} ${mixer.join(" ").replace("and", "&amp;")}`));
});

test("strings are read unescaped, entities and all spaces", () => {
  const u = (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`;
  for (const s of [[...one].map(u).join(""), two.join("\\u0020"),
    two.join("\\x20"), two.join("&#160;"), two.join("&#xA0;"),
    two.join("&ensp;"), two.join("%C2%A0"), two.join("\u2003")]) {
    assert.ok(found(`ask "${s}" now`), s);
  }
});

test("a word broken by a hyphen at the line's end is found", () => {
  const cut = `${one.slice(0, 4)}-\n  ${one.slice(4)}`;
  assert.deepEqual(goneLines(`x\n ask the ${cut} now`), [2]);
  assert.ok(found(`// ${two[0]} desig-\n// ner`), "comment");
});

test("the software word passes only in its listed phrases", () => {
  const person = `ask the ${soft} to fix it`;
  for (const f of ["skills/compositing/SKILL.md", "org/knowledge-pool.json",
    "skills/web-developer/SKILL.md", "knowledge-index/blender.json"]) {
    assert.ok(found(person, f), f);
  }
  const hand = "packages/edit/src/blender.ts";
  assert.ok(!found(`// the sequencer and ${soft} without a screen`, hand));
  assert.ok(found(person, hand), "the same file, a person");
  assert.ok(found(`our Blender ${soft} will look`), "a person");
  assert.ok(found(`the ${soft} node's owner`), "a possessive");
});

test("two listed phrases that share words both pass", () => {
  const line = `device ${soft}: job device ${soft} calls`;
  assert.ok(!found(line, "engines/blender-image/test_runner.py"), line);
});

test("a filed record may cite a software guide by its file name", () => {
  const f = "jobs/x/usage.jsonl";
  for (const s of [`skills/blender/${soft}-keying-masks.md#L47`,
    `skills/blender/three-d-${soft}-handoffs.md#L1`]) {
    assert.ok(!found(s, f), s);
  }
});
