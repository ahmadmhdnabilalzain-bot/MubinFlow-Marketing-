import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { messageLines, parse } from "./arabic-gate.mjs";

test("arguments are pairs of --flag value", () => {
  assert.deepEqual(parse(["run", "godaddy", "--job", "INT-x"]),
    { cmd: "run", subject: "godaddy", flags: { job: "INT-x" } });
  assert.throws(() => parse(["run", "x", "--job"]), /bad argument/);
});

test("the strings of a messages key become lines with their English", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "msg-"));
  const w = (n, o) => fs.writeFileSync(path.join(d, n), JSON.stringify(o));
  w("ar.json", { a: { b: "مرحبا", c: { d: "شكرا" }, n: 3 } });
  w("en.json", { a: { b: "Hello", c: { d: "Thanks" }, n: 3 } });
  const l = messageLines(path.join(d, "ar.json"), path.join(d, "en.json"),
    "a");
  assert.deepEqual(l, [{ id: "a.b", ar: "مرحبا", en: "Hello" },
    { id: "a.c.d", ar: "شكرا", en: "Thanks" }]);
  assert.throws(() => messageLines(path.join(d, "ar.json"),
    path.join(d, "en.json"), "zz"), /no key zz/);
});
