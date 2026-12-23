// A page left open for days still sends: the time it was open is
// counted as under a day.
import { describe, expect, it } from "vitest";
import { MAX_FILL_MS } from "@payroll/marketing-site-forms";
import { serverTimes } from "../src/adapters/cloudflare-form";

describe("a form page left open", () => {
  it("is never older than the day the guard allows", () => {
    const now = 10 * MAX_FILL_MS;
    const out = serverTimes({ filledMs: String(3 * MAX_FILL_MS) }, now);
    expect(now - Number(out.openedAt)).toBeLessThan(MAX_FILL_MS);
    expect(serverTimes({ filledMs: "5000" }, now).openedAt)
      .toBe(String(now - 5000));
  });
});
