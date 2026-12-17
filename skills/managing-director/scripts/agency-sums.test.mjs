import { test } from "node:test";
import assert from "node:assert/strict";
import { costToServe, breakEvenChurn, ageing, sourceLoss, tally, run }
  from "./agency-sums.mjs";

test("cost-to-serve: gap and zero gap", () => {
  const a = costToServe({ sheet: 100, price: 500, checks: 30,
    reruns: 40, pieces: 10 });
  assert.equal(a.price, 500); assert.equal(a.cost, 170);
  assert.equal(a.gap, 0);
  const b = costToServe({ sheet: 101, price: 510, checks: 400,
    reruns: 10, pieces: 8 });
  assert.equal(b.price, 510); assert.equal(b.cost, 511);
  assert.equal(b.gap, 1); assert.equal(b.perPiece, 0.125);
  assert.equal(costToServe({ sheet: 900, price: 510, pieces: 8 }).price,
    510); // the price never follows the sheet (4ml)
  assert.throws(() => costToServe({ sheet: 100, pieces: 10 }),
    /no price: the owner sets it/);
});

test("break-even churn puts p back into both sides", () => {
  const r = breakEvenChurn({ fee: 120000, cut: 0.1, cost: 60000 });
  assert.ok(Math.abs(r.p - 0.2) < 1e-9);
  assert.ok(Math.abs(r.keep - r.hold) < 1e-6);
  const z = breakEvenChurn({ fee: 100000, cut: 0, cost: 40000 });
  assert.equal(z.p, 0);
});

test("ageing: due today is not overdue", () => {
  const r = ageing("2026-03-31",
    ["a:2026-03-01:30:100", "b:2026-01-15:30:250", "c:2026-03-20:30:80"]);
  assert.equal(r.rows[0].overdue, false);
  assert.equal(r.rows[1].late, 45);
  assert.equal(r.overdue, 250); assert.equal(r.notDue, 180);
});

test("source-loss: gross profit over the full year", () => {
  const r = sourceLoss({ revenue: 480000, gp: 40, profit: 150000 });
  assert.equal(r.gp, 192000); assert.equal(r.share, 128);
  assert.equal(sourceLoss({ revenue: 0, gp: 40, profit: 1 }).gp, 0);
});

test("tally: exactly on the limit passes, over fails", () => {
  const r = tally(5000, ["X:2000:2026-05-01", "X:3000:2026-05-03",
    "Y:2500:2026-05-02", "Y:2501:2026-05-04"]);
  assert.equal(r.res[0].over, false); assert.equal(r.res[0].total, 5000);
  assert.equal(r.res[1].over, true);
});

test("run prints inputs, working and answer", () => {
  const out = run(["tally", "--limit", "100", "Z:101:2026-01-01"]);
  assert.match(out, /CONTROL FAILURE/);
  assert.throws(() => run(["nope"]));
});
