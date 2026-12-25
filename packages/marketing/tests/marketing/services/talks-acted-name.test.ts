// Two long task names are two matters: the alarm names each whole.
import { describe, expect, it } from "vitest";
import { marketingActHeld } from
  "../../../src/marketing/services/talks-acted";

describe("the held-order alarm", () => {
  it("names a long task whole", async () => {
    const named: string[] = [];
    const store = { create: async (_c: string, _k: string, r: unknown) => {
      named.push((r as { subject: string }).subject);
      return { ok: true };
    } } as never;
    for (const end of ["one", "two"]) {
      await marketingActHeld(store, { id: `t-${end}`, client: "demo-co",
        channel: "consult", to: "copywriter",
        consultTask: `${"x".repeat(90)}-${end}` } as never,
      "2026-12-25T10:00:00.000Z");
    }
    expect(named).toEqual([`act ${"x".repeat(90)}-one`,
      `act ${"x".repeat(90)}-two`]);
  });
});
