import { test } from "node:test";
import assert from "node:assert/strict";
import { earnedValue, credit } from "./earned-value.mjs";

const base = { pv: 30000, ac: 20000, bac: 60000 };

test("silence past 48 hours counts; before it does not", () => {
  assert.equal(credit({ service: "social", state: "preview",
    hoursSince: 50 }).c, 1);
  assert.equal(credit({ service: "social", state: "preview",
    hoursSince: 47 }).c, 0);
});

test("a final preview also counts from hour 48", () => {
  const early = credit({ service: "social", state: "preview",
    hoursSince: 47, final: true });
  assert.equal(early.c, 0);
  const c = credit({ service: "social", state: "preview",
    hoursSince: 48, final: true });
  assert.equal(c.c, 1);
  assert.match(c.why, /counted hour 48/);
});

test("a regulated review gets no silence rule", () => {
  const c = credit({ service: "social", state: "preview",
    hoursSince: 200, regulated: true });
  assert.equal(c.c, 0);
});

test("full set from items", () => {
  const r = earnedValue({ ...base, items: [
    { name: "film", weight: 20000, state: "accepted" },
    { name: "s1", weight: 10000, state: "preview", hoursSince: 60,
      service: "social" },
    { name: "s2", weight: 10000, state: "conditional" },
  ] });
  assert.equal(r.ev, 39000);
  assert.equal(r.sv, 9000);
  assert.equal(r.cv, 19000);
  assert.equal(r.spi, 1.3);
  assert.equal(Math.round(r.eac), 30769);
  assert.equal(Math.round(r.vac), 29231);
});

test("bottom-up ETC sets EAC", () => {
  const r = earnedValue({ ...base, etc: 45000, items: [
    { name: "a", weight: 10000, state: "accepted" } ] });
  assert.equal(r.eac, 65000);
  assert.equal(r.vac, -5000);
});

test("a website or logo preview is never approved by silence (4rm)", () => {
  for (const service of ["website", "logo", undefined]) {
    assert.equal(credit({ service, state: "preview", hoursSince: 200 }).c, 0);
  }
});
