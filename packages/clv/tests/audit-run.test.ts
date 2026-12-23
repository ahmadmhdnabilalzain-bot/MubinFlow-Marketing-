// A job that dies before reading its input is an error the caller gets,
// never a crash of the host.
import { describe, expect, it } from "vitest";
import { ClvError, runClv } from "../src";

describe("a job that exits at once", () => {
  it("rejects with the job's own error", async () => {
    const input = { transactions: Array.from({ length: 20000 }, () => ({
    customerId: "c", date: "2026-01-01", amount: 1 })) };
    await expect(runClv(input, { python: "/bin/false" }))
      .rejects.toBeInstanceOf(ClvError);
  });
});
