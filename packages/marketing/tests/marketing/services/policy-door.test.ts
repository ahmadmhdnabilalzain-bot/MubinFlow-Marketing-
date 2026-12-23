import { describe, expect, it } from "vitest";
import {
  marketingPolicyApplies, marketingPolicyDoor,
} from "../../../src/marketing/services/policy-door";

const store = (verdict: string, sectors: string[]) => ({
  get: async () => ({ ok: true, record: { regulated: { verdict, sectors } },
    version: 1 }) }) as never;
const TODAY = "2026-12-07";

describe("the policy gate at the outward doors", () => {
  it("passes plain words of an open client", async () => {
    const r = await marketingPolicyDoor(store("not-regulated", []), "c",
      "Fresh bread every morning.", TODAY);
    expect(r.kind).toBe("pass");
  });

  it("waits for a person on a sector that needs an approval", async () => {
    const r = await marketingPolicyDoor(store("regulated", ["health"]), "c",
      "Book a visit.", TODAY);
    expect(r.kind).toBe("person");
  });

  it("asks only where words reach people", () => {
    expect(marketingPolicyApplies("publish-post-in-released-calendar"))
      .toBe(true);
    expect(marketingPolicyApplies("send-one-off-campaign")).toBe(true);
    expect(marketingPolicyApplies("launch-or-unpause-campaign")).toBe(true);
    expect(marketingPolicyApplies("send-strategy-to-client")).toBe(false);
    expect(marketingPolicyApplies("pay-for-service")).toBe(false);
  });
});
