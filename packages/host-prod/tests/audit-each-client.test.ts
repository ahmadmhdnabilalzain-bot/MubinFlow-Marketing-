// One client's failure does not stop the step for the others.
import { describe, expect, it } from "vitest";
import { repliesStep } from "../src";
import { renewalStep } from "../src/runner-renewal";
import { freshDb, host } from "./kit";

describe("the steps that go over every client", () => {
  it("reads the next client's replies when one client fails",
    async () => {
      const h = await host(await freshDb());
      h.ports.store.operatorViewClientIds = async () =>
        ({ ok: true, clients: ["a", "b"] }) as never;
      const asked: string[] = [];
      const step = repliesStep(h, { order: { orders: async (c: string) => {
        asked.push(c);
        if (c === "a") throw new Error("records cannot be read");
        return [];
      } } } as never);
      await expect(step.run()).rejects.toThrow(/a: /);
      expect(asked).toEqual(["a", "b"]);
    });
  it("asks the next client's renewal when one client fails",
    async () => {
      const h = await host(await freshDb());
      h.ports.store.operatorViewClientIds = async () =>
        ({ ok: true, clients: ["a", "b"] }) as never;
      const asked: string[] = [];
      h.ports.store.list = async (c: string) => {
        asked.push(c);
        if (c === "a") throw new Error("records cannot be read");
        return { ok: true, records: [] } as never;
      };
      await expect(renewalStep(h).run()).rejects.toThrow(/a: /);
      expect(asked).toContain("b");
    });
});
