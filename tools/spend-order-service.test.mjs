// A live chat names the service the client ordered; the spend record
// files it under the roster's id (org/knowledge-map.json aliases).
// Without this, every intake but the website's was refused.
import assert from "node:assert/strict";
import { test } from "node:test";

import { assertClaude, withTruth } from "./lib/spend.mjs";

const line = { provider: "anthropic", job: "INT-intake-x", step: "s",
  units: {} };

test("an order's service id is filed under the roster's", () => {
  for (const [ordered, filed] of [["logo-identity", "logo-and-identity"],
    ["organic-social", "social-content"], ["paid-social",
      "social-campaigns"], ["search-optimisation", "seo-geo"],
    ["website", "website"]]) {
    const out = withTruth(line, ordered);
    assert.equal(out.service, filed);
    assert.doesNotThrow(() => assertClaude(out));
  }
});

test("a service that is neither is still refused", () => {
  assert.throws(() => assertClaude(withTruth(line, "plumbing")),
    /must name its service/);
});
