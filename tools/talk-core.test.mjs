// A reply in a client talk carries a small core, not the whole pool: the
// rules that bind a reply ride with it, everything else is one search
// away (measured 24 December: about 170,000 tokens a reply before).
import assert from "node:assert/strict";
import { test } from "node:test";

import { assemble } from "./lib/model-door.mjs";

const call = (step) => assemble("client-onboarding", undefined,
  { step, service: "website", query: "a palm care firm wants a site" });
const size = (k) => [k.prefix, k.tail, k.guides, k.passageBlock, k.text]
  .filter(Boolean).join("").length;

test("a talk call is small and says what binds a reply", () => {
  const k = call("intake-chat");
  assert.ok(k.prefix.length < 24_000, String(k.prefix.length));
  assert.ok(!k.passageBlock);
  assert.match(k.prefix, /shown before anything is paid/);
  assert.match(k.prefix, /Never promise or guarantee/);
  assert.match(k.prefix, /password/);
  assert.match(k.prefix, /compliant/);
  assert.equal(k.rules.sent, "talk-core");
  assert.ok(k.packs.length > 0, "the packs stay the role's own");
});

test("other steps of the same role still carry the whole set", () => {
  const k = call("onboarding");
  assert.ok(size(k) > 300_000, String(size(k)));
  assert.equal(k.rules.sent, undefined);
});
