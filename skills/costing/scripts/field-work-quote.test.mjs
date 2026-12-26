import test from "node:test";
import assert from "node:assert/strict";
import { lineProblems, quotationProblems } from "./field-work-quote.mjs";

const src = (usd, n = 1) => ({ name: `source ${n}`, date: "2026-12-20", usd });
const shoot = { kind: "shoot", cost: 490,
  sources: [src(410, 1), src(490, 2), src(440, 3)] };

test("4fz: a shoot is the higher end of three dated sources", () => {
  assert.deepEqual(lineProblems(shoot), []);
  assert.ok(lineProblems({ ...shoot, cost: 410 }).length,
    "lower end taken");
});

test("4fz: no uplift on a source: the cost is the supplier's own", () => {
  assert.ok(lineProblems({ ...shoot, cost: 490 * 1.2 }).length,
    "uplift added");
});

test("4fz: fewer than three dated sources is refused", () => {
  assert.ok(lineProblems({ ...shoot, sources: shoot.sources.slice(0, 2) })
    .length);
  const undated = [src(410), src(490), { name: "x", usd: 440 }];
  assert.ok(lineProblems({ ...shoot, sources: undated }).length);
});

test("4fz: a service takes the higher end, nothing added", () => {
  const v = { kind: "service", cost: 250,
    sources: [src(190, 1), src(250, 2), src(220, 3)] };
  assert.deepEqual(lineProblems(v), []);
  assert.ok(lineProblems({ ...v, cost: 300 }).length, "margin added");
});

test("4fz: a statutory fee needs one dated issuer source", () => {
  const p = { kind: "statutory", cost: 270,
    sources: [{ name: "issuer page", date: "2026-12-20", usd: 270 }] };
  assert.deepEqual(lineProblems(p), []);
  assert.ok(lineProblems({ ...p, sources: [] }).length);
});

test("4fz: a reshoot is never free; a shoot has a booking date", () => {
  assert.deepEqual(quotationProblems({ lines: [shoot],
    shoot: { bookedBy: "2026-12-30" } }), []);
  assert.ok(quotationProblems({ lines: [shoot],
    freeRevisionIncludesReshoot: true,
    shoot: { bookedBy: "2026-12-30" } }).length);
  assert.ok(quotationProblems({ lines: [shoot], shoot: {} }).length);
});
