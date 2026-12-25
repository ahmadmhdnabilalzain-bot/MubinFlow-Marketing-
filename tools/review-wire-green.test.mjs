// Review of the wire-green merge (W-REVIEW, wire-green): each test
// shows one bug found cold in the website wiring, order timing and the
// pool exam's spend filing.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { timeJob } from "./order-timing.mjs";

test("a deliverable with no stamp is said, never a NaN time", () => {
  const r = timeJob({ job: "J1", kind: "website", paidAt:
    "2026-12-20T10:00:00+04:00", events: [{ kind: "delivered" }] });
  assert.equal(r.minutes, null);
  assert.equal(r.status, "bad-deliverable-stamp");
});

test("a form field's placeholder attribute is no placeholder text",
  async () => {
    const { pageFaults } = await import("./lib/website-build-maker.mjs");
    const body = `<p>${"word ".repeat(450)}</p>`;
    const page = (extra) => `<!doctype html><html lang="en" dir="ltr">`
      + `<head><title>Site</title></head><body><h1>Hi</h1>${extra}${body}`
      + `</body></html>`;
    const has = (h) => pageFaults(h).includes("placeholder");
    assert.equal(has(page('<input placeholder="Your name">')), false);
    assert.equal(has(page("<p>mastodon</p>")), false);
    assert.equal(has(page("<p>TODO: write this</p>")), true);
    assert.equal(has(page("<p>placeholder text here</p>")), true);
  });
