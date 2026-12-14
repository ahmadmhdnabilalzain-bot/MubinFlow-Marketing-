import test from "node:test";
import assert from "node:assert/strict";
import { checkLog } from "./clearance-log-check.mjs";

const good = {
  id: "L1", timecode: "00:03", document: "permit-12", status: "cleared",
  territory: "UAE", expiry: "2027-06-30",
};

test("a complete row passes", () => {
  assert.equal(checkLog([good], "2027-03-31").ok, true);
});

test("a short term, a missing document and open status fail", () => {
  const rows = [
    { ...good, id: "L2", expiry: "2027-01-31" },
    { ...good, id: "L3", document: "" },
    { ...good, id: "L4", status: "open" },
  ];
  const o = checkLog(rows, "2027-03-31");
  assert.equal(o.ok, false);
  assert.equal(o.issues.length, 3);
});

test("edge: a term ending on the campaign end date passes", () => {
  const r = { ...good, expiry: "2027-03-31" };
  assert.equal(checkLog([r], "2027-03-31").ok, true);
});

test("edge: a replaced row needs no document, a bad date throws", () => {
  const r = { id: "L5", timecode: "00:09", status: "replaced" };
  assert.equal(checkLog([r], "2027-03-31").ok, true);
  assert.throws(() => checkLog([good], "not-a-date"));
});
