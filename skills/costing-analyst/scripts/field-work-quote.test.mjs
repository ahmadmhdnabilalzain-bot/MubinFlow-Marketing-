import test from "node:test";
import assert from "node:assert/strict";
import { lineProblems, quotationProblems } from "./field-work-quote.mjs";

const src = (aed, n = 1) => ({ name: `source ${n}`, date: "2026-12-20", aed });
const shoot = { kind: "shoot", sanity: 2000, price: 2160,
  sources: [src(1500, 1), src(1800, 2), src(1600, 3)] };

test("4fz: a shoot is the higher end of three dated sources + 20%", () => {
  assert.deepEqual(lineProblems(shoot), []);
  assert.ok(lineProblems({ ...shoot, price: 1800 }).length, "no 20%");
  assert.ok(lineProblems({ ...shoot, price: 1500 * 1.2 }).length,
    "lower end taken");
});

test("4fz: fewer than three dated sources is refused", () => {
  assert.ok(lineProblems({ ...shoot, sources: shoot.sources.slice(0, 2) })
    .length);
  const undated = [src(1500), src(1800), { name: "x", aed: 1600 }];
  assert.ok(lineProblems({ ...shoot, sources: undated }).length);
});

test("4fz: a service takes the higher end, nothing added", () => {
  const v = { kind: "service", price: 900,
    sources: [src(700, 1), src(900, 2), src(800, 3)] };
  assert.deepEqual(lineProblems(v), []);
  assert.ok(lineProblems({ ...v, price: 1080 }).length, "margin added");
});

test("4fz: never x 5 on cost", () => {
  const v = { kind: "service", price: 900, cost: 180,
    sources: [src(700, 1), src(900, 2), src(800, 3)] };
  assert.ok(lineProblems(v).some((p) => /x 5/.test(p)));
});

test("4fz: a statutory fee needs one dated issuer source", () => {
  const p = { kind: "statutory", price: 1000,
    sources: [{ name: "issuer page", date: "2026-12-20", aed: 1000 }] };
  assert.deepEqual(lineProblems(p), []);
  assert.ok(lineProblems({ ...p, sources: [] }).length);
});

test("4fz: a far shoot price needs a note; reshoot is never free", () => {
  const far = { ...shoot, sanity: 4000 };
  assert.ok(lineProblems(far).length);
  assert.deepEqual(lineProblems({ ...far, note: "studio, 20 items" }), []);
  assert.deepEqual(quotationProblems({ lines: [shoot],
    shoot: { bookedBy: "2026-12-30" } }), []);
  assert.ok(quotationProblems({ lines: [shoot],
    freeRevisionIncludesReshoot: true,
    shoot: { bookedBy: "2026-12-30" } }).length);
  assert.ok(quotationProblems({ lines: [shoot], shoot: {} }).length);
});
