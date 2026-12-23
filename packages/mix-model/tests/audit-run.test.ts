// A job that dies before reading its input is an error the caller gets,
// never a crash of the host.
import { describe, expect, it } from "vitest";
import { MixError, runMixModel } from "../src";

describe("a job that exits at once", () => {
  it("rejects with the job's own error", async () => {
    const input = { spend: Array.from({ length: 20000 }, () => ({
    date: "2026-01-01", network: "meta", spend: 1 })),
    revenue: [{ date: "2026-01-01", revenue: 1 }] };
    await expect(runMixModel(input, { python: "/bin/false" }))
      .rejects.toBeInstanceOf(MixError);
  });
});
