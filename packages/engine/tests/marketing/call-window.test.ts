// Calls are made 09:00 to 18:00 by default (org/settled/uae.json,
// Cabinet Resolution 56 of 2024); no written confirmation widens it.
import { describe, expect, it } from "vitest";
import { marketingPreflightConsent } from "../../src/marketing";

const call = (sendTime?: string, wider = false) => JSON.stringify(
  marketingPreflightConsent({ today: "2026-12-24", channel: "call",
    basis: "opt-in", withdrawnRemoved: true,
    widerWindowConfirmed: wider,
    record: { identity: "a@b.ae", capturedOn: "2026-10-01",
      wording: "Call me", source: "checkout", channel: "call" },
    ...(sendTime ? { sendTime } : {}) }));

describe("call hours", () => {
  it("passes inside 09:00 to 18:00", () => {
    expect(call("09:00")).not.toContain("outside-send-window");
    expect(call("17:59")).not.toContain("outside-send-window");
  });
  it("is held outside, even with a wider window confirmed", () => {
    expect(call("18:00")).toContain("outside-send-window");
    expect(call("08:59", true)).toContain("outside-send-window");
  });
  it("is held when no time is given", () => {
    expect(call()).toContain("send-time-missing");
  });
});
