import test from "node:test";
import assert from "node:assert/strict";
import { checkClaims } from "./check-culture-claims.mjs";

test("a sourced claim with a base passes", () => {
  const r = checkClaims([
    { text: "Family weighs more than feeds [S6608]; sample stated" },
    { text: "Parents lead the school scene [judgment]" },
  ]);
  assert.equal(r.ok, true);
});

test("edge: sweeping, unsourced and baseless claims are flagged", () => {
  const r = checkClaims([
    { text: "All Emiratis love falcons [judgment]" },
    { text: "Gen Z buys on TikTok [S6606]" },
    { text: "Eid is on 27 May 2026" },
    { text: "" },
  ]);
  assert.equal(r.ok, false);
  assert.ok(r.issues.some((i) => i.includes("sweeping")));
  assert.ok(r.issues.some((i) => i.includes("without base")));
  assert.ok(r.issues.some((i) => i.includes("no source")));
});
