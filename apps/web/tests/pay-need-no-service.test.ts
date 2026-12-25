// An order with no service on record is refused aloud: no service stands
// in for it (LEDGER 4tz).
import { describe, expect, it, vi } from "vitest";

vi.mock("../src/server/signup", () => ({ signupWorld: async () => ({
  flow: { payState: async () => ({ ok: false,
    code: "list-not-complete" }) },
  book: { order: async () => ({ id: "o-1" }) } }) }));
import { payNeed } from "../src/server/data/order-truth";

describe("an order without a service", () => {
  it("is refused, never read as a website", async () => {
    await expect(payNeed({} as never, "c", "o-1"))
      .rejects.toThrow(/order o-1 has no service on record/);
  });
});
