// Independent review (LEDGER 4vd): this connector keeps no in-flight
// map; the ledger's atomic `open` holds each key's first shape, so a
// call with another plan is refused whether the first is running or
// done. This test holds that to account.
import { describe, expect, it } from "vitest";
import { memoryLedger } from "../src/ledger";
import { openKey } from "../src/once";

const ctx = () => ({ ledger: memoryLedger() }) as never;
const KEY = "key-00000001";

describe("review: one key, two plans at once", () => {
  it("the second plan is a conflict; the same plan is not", async () => {
    const c = ctx();
    const [a, b, d] = await Promise.all([
      openKey(c, "cl", KEY, "send", { to: "1", n: 1 }),
      openKey(c, "cl", KEY, "send", { to: "1", n: 2 }),
      openKey(c, "cl", KEY, "send", { to: "1", n: 1 })]);
    expect(a.ok).toBe(true);
    expect(b).toMatchObject({ ok: false, code: "idempotency-conflict" });
    expect(d.ok).toBe(true);
  });
});
