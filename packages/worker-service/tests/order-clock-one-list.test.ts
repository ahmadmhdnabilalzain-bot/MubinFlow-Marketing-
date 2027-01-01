// A held order is asked on the talk's own waits: one list, in the engine.
// With another first wait there, the order's clock follows it.
import { expect, it, vi } from "vitest";

vi.mock("@payroll/engine/marketing", async (real) => ({
  ...await real<object>(), MARKETING_TALK_GAPS: [20, 40, 300, 360],
}));

it("asks a silent hold again by the talk's waits", async () => {
  const { dueAfter } = await import("../src/order-held");
  // 20, then 40 more, then 300 more, then every 360
  expect([0, 1, 2, 3, 4].map(dueAfter))
    .toEqual([20, 60, 360, 720, 1080]);
});
