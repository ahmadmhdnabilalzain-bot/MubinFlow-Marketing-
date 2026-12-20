import test from "node:test";
import assert from "node:assert/strict";
import { consistency } from "./lib/order-consistency.mjs";
import { registry, REPO } from "./lib/agent-door.mjs";

const MODS = registry(REPO).modules.map((m) => ({ id: m.id,
  sha256: "x" }));
const call = (step, over = {}) => ({ step, agent: step, provider:
  "anthropic", outcome: "ok", at: "2026-12-20T09:00:00+04:00",
rules: { version: "r1", modules: MODS }, brief: { sha256: "b1" }, ...over });

test("calls with one rules version and one brief are consistent", () => {
  assert.deepEqual(consistency([call("writer"), call("account-manager"),
    call("web-developer")]), []);
});

test("planted: a seat with an old brief is named", () => {
  const f = consistency([call("writer"), call("seat", { brief: {
    sha256: "old" } })]);
  assert.equal(f.length, 1);
  assert.match(f[0], /brief old.*differs.*no amendment/);
});

test("a changed brief is allowed when an amendment came between", () => {
  const f = consistency([call("a"), call("b", { at:
    "2026-12-21T09:00:00+04:00", brief: { sha256: "new" } })],
  [{ date: "2026-12-21" }]);
  assert.deepEqual(f, []);
});

test("planted: a seat with no rules is named", () => {
  const f = consistency([call("writer"), call("seat", { rules: undefined })]);
  assert.deepEqual(f, ["seat (seat): no rules carried"]);
});

test("planted: a seat with a sliced rule set is named", () => {
  const f = consistency([call("seat", { rules: { version: "r1",
    modules: MODS.slice(0, 1) } })]);
  assert.match(f[0], /a sliced rule set/);
});

test("a different rules version between two seats is named", () => {
  const f = consistency([call("a"), call("b", { rules: { version: "r2",
    modules: MODS } })]);
  assert.match(f[0], /rules version r2 differs from r1/);
});

test("a call on an order with no brief is named", () => {
  assert.match(consistency([call("a", { brief: undefined })])[0],
    /no brief carried/);
});

test("a call that makes the brief is not a fault", () => {
  assert.deepEqual(consistency([call("intake", { brief: { pending: true } }),
    call("writer")]), []);
});
