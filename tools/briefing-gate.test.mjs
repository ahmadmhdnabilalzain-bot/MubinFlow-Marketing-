// The briefing chat's door output check (LEDGER 4uk, 4ul): planted
// faults are refused, the price step and other calls are not touched,
// and the door really carries the check for the social service.
import assert from "node:assert/strict";
import test from "node:test";
import { briefingFaults, passwordAsks, showsPrice } from
  "./lib/briefing-gate.mjs";
import { assemble, checkOutput } from "./lib/model-door.mjs";

const brief = { gate: "briefing" };
const price = { gate: "briefing-price" };

test("a password, code or login ask is refused in both gates", () => {
  for (const t of ["Please send me your Instagram password.",
    "Can you share your login so we can post?",
    "Type the verification code you receive.",
    "أرسل لنا كلمة المرور من فضلك."]) {
    assert.ok(briefingFaults(t, brief).length, t);
    assert.ok(briefingFaults(t, price).length, t);
  }
});

test("a refusal to take a password is not refused", () => {
  assert.equal(briefingFaults("We never ask you to send a password; you "
    + "press Connect on the platform's page.", brief).length, 0);
  assert.equal(passwordAsks("لا ترسل كلمة المرور، لا نحتاجها.").length, 0);
});

test("a price before the price step is refused, at the step it is not", () => {
  for (const t of ["It is AED 5,000.", "The price is 8,000 dirhams.",
    "السعر ٨٬٠٠٠ درهم", "The fee starts from AED 3000."]) {
    assert.ok(showsPrice(t), t);
    assert.ok(briefingFaults(t, brief).length, t);
    assert.equal(briefingFaults(t, price).length, 0, t);
  }
  assert.equal(briefingFaults("Calm music, or none?", brief).length, 0);
});

test("a call that names no gate is not touched", () => {
  assert.equal(briefingFaults("Send me your password. AED 5,000.", {})
    .length, 0);
  assert.equal(briefingFaults("AED 5,000", { gate: "other" }).length, 0);
});

test("the door carries the check for the social service only", async () => {
  const k = assemble("social-media-manager", undefined, { service:
    "social-content", gate: "briefing" });
  assert.ok(k.checks.some((c) => c.fn === "briefingFaults"));
  const f = await checkOutput(k, "Send me your password. It is AED 5,000.");
  assert.ok(f.some((x) => /password/.test(x)));
  assert.ok(f.some((x) => /price/.test(x)));
  const web = assemble("social-media-manager", undefined, { service:
    "website" });
  assert.ok(!web.checks.some((c) => c.fn === "briefingFaults"));
});
