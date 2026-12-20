// The agent named on sign-up and on payment (LEDGER 4lx): the step's
// own result says who received or watches it, from the one constant.
import { describe, expect, it } from "vitest";
import { signedUp, world } from "./kit";

describe("the agent on sign-up and payment", () => {
  it("the account manager receives the sign-up", async () => {
    const w = world();
    const s = await w.flow.start("owner@example.test");
    if (!s.ok) throw new Error(s.message);
    await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
    const c = await w.flow.complete({ mobile: "0500000001",
      email: "owner@example.test", proof: s.proof, business: "Rimal Cafe",
      terms: w.texts.terms.version, privacy: w.texts.privacy.version });
    expect(c.ok && c.receivedBy).toMatchObject({ kind: "agent",
      id: "account-manager", step: "sign-up", verb: "receives" });
  });
  it("the account manager watches the order and its payment", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    const p = await w.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    expect(p.ok && p.watchedBy).toMatchObject({ id: "account-manager",
      step: "payment", verb: "watches" });
  });
});
