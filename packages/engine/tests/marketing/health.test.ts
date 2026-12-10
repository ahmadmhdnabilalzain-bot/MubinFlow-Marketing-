import { describe, expect, it } from "vitest";
import { marketingHealth } from "../../src/marketing";

const good = { delivery: { due: 10, onTime: 10 },
  response: { received: 8, inWindow: 8 },
  results: { targets: 4, met: 4 }, payment: { oldestOverdueDays: 0 } };

describe("account health", () => {
  it("scores a clean account 100 and opens nothing", () => {
    expect(marketingHealth(good)).toMatchObject({ score: 100,
      level: "healthy", escalate: false });
  });
  it("opens an escalation under the watch threshold", () => {
    const h = marketingHealth({ ...good,
      delivery: { due: 10, onTime: 2 }, results: { targets: 4, met: 0 } });
    expect(h.escalate).toBe(true);
    expect(h.level).not.toBe("healthy");
  });
  it("opens one for an invoice at day 15 whatever the score", () => {
    const h = marketingHealth({ ...good,
      payment: { oldestOverdueDays: 15 } });
    expect(h.escalate).toBe(true);
    expect(h.reasons.join()).toContain("15 days");
  });
  it("leaves out parts with no records", () => {
    const h = marketingHealth({ ...good, results: { targets: 0, met: 0 } });
    expect(h.parts.results).toBeNull();
    expect(h.score).toBe(100);
  });
  it("scores payment alone when nothing else is recorded", () => {
    const h = marketingHealth({ delivery: { due: 0, onTime: 0 },
      response: { received: 0, inWindow: 0 },
      results: { targets: 0, met: 0 },
      payment: { oldestOverdueDays: 0 } });
    expect(h.parts.payment).toBe(1);
    expect(h.score).toBe(100);
  });
});
