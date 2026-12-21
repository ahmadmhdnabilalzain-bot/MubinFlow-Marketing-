// The worker's side of the one error logger: the same line, and ids
// made from a job's parts that stay plain and repeat for the same job.
import { describe, expect, it } from "vitest";
import { errorLine, idFrom, logError } from "../src/error-log";

describe("worker error log", () => {
  it("makes the same plain id for the same job", () => {
    const a = idFrom("client 1", "walk", "2026-12-21T10:00:00.000Z");
    expect(a).toBe(idFrom("client 1", "walk", "2026-12-21T10:00:00.000Z"));
    expect(a).toMatch(/^[A-Za-z0-9._-]{8,64}$/);
  });
  it("falls back to a new id when the parts give none", () => {
    expect(idFrom("", "?")).toMatch(/^[a-f0-9]{16}$/);
  });
  it("writes a line a person can search by id", () => {
    const out: string[] = [];
    logError(new Error("lease lost"), { correlationId: "job-ab12cd34",
      client: "c1" }, (l) => out.push(l));
    expect(JSON.parse(out[0]!)).toMatchObject({ correlationId:
      "job-ab12cd34", client: "c1", level: "error" });
    expect(errorLine("plain text").msg).toBe("plain text");
  });
});
