// LEDGER 4no, 4ea: nobody signs up on terms that lack a plain point.
import { describe, expect, it } from "vitest";
import {
  MARKETING_TERMS_POINTS, marketingTermsPlainProblems,
} from "../src";
import { world } from "./kit";

let proof = "";
const join = (w: ReturnType<typeof world>) => ({ mobile: "0500000001",
  email: "o@y.test", proof, business: "Co", terms: w.texts.terms.version,
  privacy: w.texts.privacy.version });
async function proved(w: ReturnType<typeof world>) {
  const s = await w.flow.start("o@y.test");
  if (!s.ok) throw new Error(s.message);
  await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
  proof = s.proof;
}

describe("the terms the client accepts before paying", () => {
  it("state every plain point, and are not a placeholder", () => {
    const { texts } = world();
    expect(marketingTermsPlainProblems(texts.terms.body, "en")).toEqual([]);
    expect(texts.terms.placeholder).toBe(false);
  });
  it("let a client sign up when whole", async () => {
    const w = world();
    await proved(w);
    expect(await w.flow.complete(join(w))).toMatchObject({ ok: true });
  });
  it.each(MARKETING_TERMS_POINTS.map((p) => p.id))(
    "refuse sign-up when the %s point is gone", async (id) => {
      const w = world();
      const p = MARKETING_TERMS_POINTS.find((x) => x.id === id)!;
      w.texts.terms.body = w.texts.terms.body
        .split("\n").filter((l) => !p.en.includes(l)).join("\n");
      await proved(w);
      expect(await w.flow.complete(join(w))).toMatchObject({
        ok: false, code: "terms-incomplete" });
    });
  it("name no compliance, certification or regulator", () => {
    const { texts } = world();
    expect(texts.terms.body).not.toMatch(/complian|certif|regulator/i);
  });
});
