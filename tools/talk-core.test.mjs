// A reply in a client talk carries a small core: the rules that bind a
// reply, not the whole rule set of the service.
import assert from "node:assert/strict";
import { test } from "node:test";

import { assemble } from "./lib/model-door.mjs";

const call = (step) => assemble("client-onboarding", undefined,
  { step, service: "website" });
const size = (k) => [k.prefix, k.text]
  .filter(Boolean).join("").length;

test("a talk call is small and says what binds a reply", () => {
  const k = call("intake-chat");
  assert.ok(k.prefix.length < 24_000, String(k.prefix.length));
  assert.match(k.prefix, /shown before anything is paid/);
  assert.match(k.prefix, /Never promise or guarantee/);
  assert.match(k.prefix, /password/);
  assert.match(k.prefix, /compliant/);
  assert.equal(k.rules.sent, "talk-core");
});

test("other steps of the same role carry the service's whole rules", () => {
  const k = call("onboarding");
  assert.ok(size(k) > 2 * size(call("intake-chat")), String(size(k)));
  assert.equal(k.rules.sent, undefined);
});
