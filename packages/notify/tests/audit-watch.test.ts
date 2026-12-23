// One client whose records cannot be read does not stop the others.
import { describe, expect, it } from "vitest";
import { doublePort, notifyStore, runNotifyWatch } from "../src";

describe("the watch over every client", () => {
  it("tells the next client when one client's read fails", async () => {
    const read: string[] = [];
    const ops = {
      list: async (client: string) => {
        if (client === "a") throw new Error("records cannot be read");
        read.push(client);
        return { ok: true, records: [] };
      },
      get: async () => ({ ok: false }),
    };
    await expect(runNotifyWatch({ store: notifyStore(),
      port: doublePort(), ops: ops as never,
      clients: async () => ["a", "b"] })).rejects.toThrow(/a: /);
    expect(read).toContain("b");
  });
});
