// LEDGER 4bs: a sign-up is a mobile number and an e-mail proved by a
// code. A sign-up without a mobile number is refused and nothing is
// stored.
import { describe, expect, it } from "vitest";
import { normalMobile } from "../src";
import { world } from "./kit";

const proofs = new Map<string, string>();
async function proved(w: ReturnType<typeof world>, email: string) {
  const s = await w.flow.start(email);
  if (!s.ok) throw new Error(s.message);
  await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
  proofs.set(email, s.proof);
}
const input = (w: ReturnType<typeof world>, email: string,
  mobile: string) => ({ email, proof: proofs.get(email) ?? "",
  business: "Rimal Cafe", mobile,
  terms: w.texts.terms.version, privacy: w.texts.privacy.version });

describe("sign-up needs a mobile number", () => {
  it("refuses a missing or blank number and stores nothing", async () => {
    const w = world();
    await proved(w, "a@example.test");
    for (const m of ["", "   ", undefined as unknown as string]) {
      expect(await w.flow.complete(input(w, "a@example.test", m)))
        .toMatchObject({ ok: false, code: "mobile-required" });
    }
    expect(await w.book.clientIds()).toEqual([]);
  });

  it("refuses a number that is not a UAE mobile", async () => {
    const w = world();
    await proved(w, "b@example.test");
    for (const m of ["12345", "+44 7700 900123", "04 123 4567",
      "050 123 456", "abc"]) {
      expect(await w.flow.complete(input(w, "b@example.test", m)), m)
        .toMatchObject({ ok: false, code: "bad-mobile" });
    }
    expect(await w.book.clientIds()).toEqual([]);
  });

  it("stores the number as +971 5xxxxxxxx, whatever the writing",
    async () => {
      const w = world();
      let n = 0;
      for (const m of ["050 000 0001", "+971 50 000 0001",
        "00971500000001", "500000001"]) {
        const email = `c${n++}@example.test`;
        await proved(w, email);
        const r = await w.flow.complete(input(w, email, m));
        if (!r.ok) throw new Error(`${m}: ${r.message}`);
        expect((await w.book.account(r.client))?.mobile)
          .toBe("+971500000001");
      }
    });

  it("reads the usual ways of writing a number", () => {
    expect(normalMobile("055-123-4567")).toBe("+971551234567");
    expect(normalMobile("+971 (0)55")).toBeNull();
    expect(normalMobile("")).toBeNull();
  });
});
