// A long business name is taken or refused in words, never a crash.
import { describe, expect, it } from "vitest";
import { world } from "./kit";

describe("a business name longer than most", () => {
  it("is answered, not thrown", async () => {
    for (const length of [120, 121, 300, 301]) {
      const w = world();
      const s = await w.flow.start("o@example.test");
      if (!s.ok) throw new Error();
      await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
      const c = await w.flow.complete({ mobile: "0500000001",
        email: "o@example.test", proof: s.proof,
        business: "b".repeat(length), terms: w.texts.terms.version,
        privacy: w.texts.privacy.version });
      expect(c.ok ? "ok" : c.code, String(length))
        .toBe(length <= 300 ? "ok" : "too-long");
    }
  });
});
