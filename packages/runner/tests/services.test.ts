// The services of a task: the scope stored for its client and period.
import { describe, expect, it } from "vitest";
import { storedServices } from "../src/services";
import { TASK } from "./kit";

const WEBSITE = ["website"];

describe("the services of a task", () => {
  it("reads the services of a task from its stored scope", async () => {
    const store = { get: async (_c: string, col: string) => col === "scope"
      ? { ok: true as const, record: { inScope: WEBSITE }, version: 1 }
      : { ok: false as const, message: "no" } };
    expect(await storedServices(store as never)(TASK)).toEqual(WEBSITE);
    // and nothing bought: no order and no intake chat
    const none = { get: async () => ({ ok: false as const,
      message: "not found" }),
    list: async () => ({ ok: true as const, records: [] }) };
    await expect(storedServices(none as never)(TASK)).rejects
      .toThrow(/no scope stored/);
  });
});
