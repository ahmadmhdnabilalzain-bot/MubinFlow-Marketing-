// The stored email ledger claims each recipient with one conditional
// write, and closing a send keeps every step.
import { describe, expect, it } from "vitest";
import { ledgerService } from "../src";
import { CLIENT, freshDb, host } from "./kit";

describe("the stored email ledger", () => {
  it("claims once, keeps steps through the close, lets one go",
    async () => {
      const h = await host(await freshDb());
      const l = ledgerService(h.ports.store, h.time.iso).email();
      await l.claim(CLIENT, "mail-9", { shape: "s", op: "send",
        steps: {} });
      const both = await Promise.all([l.claimStep(CLIENT, "mail-9", "a"),
        l.claimStep(CLIENT, "mail-9", "a")]);
      expect(both.sort()).toEqual([false, true]);
      await l.claimStep(CLIENT, "mail-9", "b");
      await l.setStep(CLIENT, "mail-9", "a", "sent:1");
      await l.releaseStep(CLIENT, "mail-9", "b");
      await l.close(CLIENT, "mail-9", { ok: true, value: { n: 1 } });
      const e = await l.get(CLIENT, "mail-9");
      expect(e?.steps).toEqual({ a: "sent:1" });
      expect(e?.outcome).toEqual({ ok: true, value: { n: 1 } });
      await h.close();
    });
});
