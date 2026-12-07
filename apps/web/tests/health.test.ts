import { describe, expect, it } from "vitest";
import type { Seat } from "../src/server/seat";

const seat = (reader: "operator" | "client") => ({ session: "s",
  signer: { name: "x", role: reader === "operator" ? "operator"
    : "client-owner" }, client: reader === "operator" ? null : "demo",
  reader }) as unknown as Seat;

describe("the health data", () => {
  it("is refused to a client's person", async () => {
    process.env.MARKETING_HEALTH = "quiet";
    const { healthView } = await import("../src/server/data/health");
    const r = await healthView(seat("client"));
    expect(r).toMatchObject({ ok: false, code: "wrong-role" });
  });
  it("says not-connected when nothing is joined", async () => {
    const g = globalThis as unknown as { __mubinHealth?: unknown };
    delete g.__mubinHealth;
    process.env.MARKETING_HEALTH = "unjoined";
    const { healthView } = await import("../src/server/data/health");
    const r = await healthView(seat("operator"));
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    delete g.__mubinHealth;
  });
  it("shows a quiet day with no alert", async () => {
    process.env.MARKETING_HEALTH = "quiet";
    const { healthView } = await import("../src/server/data/health");
    const r = await healthView(seat("operator"));
    expect(r.ok && r.value.alerts).toEqual([]);
  });
});
