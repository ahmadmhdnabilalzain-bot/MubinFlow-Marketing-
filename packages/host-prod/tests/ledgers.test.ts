import { describe, expect, it } from "vitest";
import { ledgerService } from "../src";
import { CLIENT, freshDb, host } from "./kit";

describe("one ledger service for every connector", () => {
  it("the platform form takes a key once and lets a lapsed one go",
    async () => {
      const h = await host(await freshDb());
      const l = ledgerService(h.ports.store, h.time.iso).connector();
      const mine = { shape: "s", op: "publish", steps: {}, owner: "a",
        until: 100 };
      expect((await l.claim(CLIENT, "key-1", mine, 50)).mine).toBe(true);
      const late = { ...mine, owner: "b", until: 300 };
      expect((await l.claim(CLIENT, "key-1", late, 60)).mine).toBe(false);
      expect((await l.claim(CLIENT, "key-1", late, 150)).mine).toBe(true);
      await l.put(CLIENT, "key-1", { shape: "s", op: "publish", steps: {},
        outcome: { ok: true, value: { id: "1" } } });
      const done = await l.claim(CLIENT, "key-1", late, 9999);
      expect(done.mine).toBe(false);
      expect(done.entry.outcome.ok).toBe(true);
      await h.close();
    });
});
