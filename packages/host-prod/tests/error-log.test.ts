// The one error logger: a JSON line for each failure, a correlation id
// for each request or job, a handler wrap that logs and changes nothing.
import { describe, expect, it } from "vitest";
import type { Handler, Unit } from "@payroll/marketing-queue";
import {
  correlationOf, currentCorrelation, errorLine, logError, logged,
  withCorrelation,
} from "../src/error-log";

const unit = { id: "unit-0123456789", client: "c1", kind: "k",
  priority: 1 } as unknown as Unit;
const ctx = {} as never;
const iso = () => "2026-12-21T10:00:00.000Z";

describe("error logger", () => {
  it("writes one JSON line with a correlation id", () => {
    const out: string[] = [];
    const line = logError(new Error("boom\nsecond line"),
      { correlationId: "req-12345678", route: "/client" },
      (l) => out.push(l));
    expect(out).toHaveLength(1);
    const back = JSON.parse(out[0]!);
    expect(back).toMatchObject({ level: "error", msg: "boom second line",
      correlationId: "req-12345678", route: "/client", name: "Error" });
    expect(out[0]).not.toContain("\n");
    expect(line.ts).toMatch(/^\d{4}-\d\d-\d\dT/);
  });
  it("carries the page's digest as the reference code", () => {
    const e = Object.assign(new Error("x"), { digest: "1234567890" });
    expect(errorLine(e).ref).toBe("1234567890");
  });
  it("never trusts an id from outside", () => {
    expect(correlationOf("abc def\n{")).toMatch(/^[a-f0-9]{16}$/);
    expect(correlationOf("req-12345678")).toBe("req-12345678");
    expect(correlationOf(undefined)).toMatch(/^[a-f0-9]{16}$/);
  });
  it("keeps the id of the job in scope", async () => {
    await withCorrelation("job-abcdef12", async () => {
      await Promise.resolve();
      expect(currentCorrelation()).toBe("job-abcdef12");
      expect(errorLine("late").correlationId).toBe("job-abcdef12");
    });
    expect(currentCorrelation()).toBeUndefined();
  });
  it("survives a sink that throws", () => {
    expect(() => logError("x", {}, () => { throw new Error("full"); }))
      .not.toThrow();
  });
  it("logs a throwing unit under its own id and rethrows", async () => {
    const out: string[] = [];
    const h: Handler = { plan: () => ({ needs: [], costCeilingMicros: 0 }),
      run: async () => { throw new Error("vendor down"); } };
    await expect(logged("agent-run", h, iso, (l) => out.push(l)).run(unit, ctx))
      .rejects.toThrow("vendor down");
    expect(JSON.parse(out[0]!)).toMatchObject({ correlationId: unit.id,
      kind: "agent-run", client: "c1", msg: "vendor down",
      ts: "2026-12-21T10:00:00.000Z" });
  });
  it("logs a refusal as a warning and returns it unchanged", async () => {
    const out: string[] = [];
    const h: Handler = { plan: () => ({ needs: [], costCeilingMicros: 0 }),
      run: async () => ({ ok: false, cause: "unavailable",
        retryable: true }) };
    const r = await logged("k", h, iso, (l) => out.push(l)).run(unit, ctx);
    expect(r).toEqual({ ok: false, cause: "unavailable", retryable: true });
    expect(JSON.parse(out[0]!)).toMatchObject({ level: "warn",
      msg: "unavailable", retryable: true });
  });
  it("is quiet when a unit succeeds", async () => {
    const out: string[] = [];
    const h: Handler = { plan: () => ({ needs: [], costCeilingMicros: 0 }),
      run: async () => ({ ok: true, done: true }) };
    await logged("k", h, iso, (l) => out.push(l)).run(unit, ctx);
    expect(out).toEqual([]);
  });
});
