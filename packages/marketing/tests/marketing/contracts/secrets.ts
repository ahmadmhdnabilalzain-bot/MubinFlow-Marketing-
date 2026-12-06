import { describe, expect, it } from "vitest";
import { MarketingSecretRef } from "@payroll/contract";
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "../../../src/marketing";
import { demoToken } from "../kit";

const A = "demo-bakery", B = "demo-cafe";

/** Every Secrets must pass these. `adapter` covers `platform-token`
 * and no other purpose. */
export function secretsContract(make: () => Promise<{
  secrets: MarketingSecrets; adapter: MarketingAdapterCapability;
}>) {
  describe("secrets contract", () => {
    it("seals a value and returns only a reference of the shape",
      async () => {
        const { secrets } = await make();
        const v = demoToken();
        const r = (await secrets.seal(A, { purpose: "platform-token",
          value: v })) as any;
        expect(MarketingSecretRef.safeParse(r.ref).success).toBe(true);
        expect(JSON.stringify(r)).not.toContain(v);
      });
    it("opens for an adapter that covers the purpose", async () => {
      const { secrets, adapter } = await make();
      const v = demoToken();
      const r = (await secrets.seal(A, { purpose: "platform-token",
        value: v })) as any;
      expect(await secrets.open(A, r.ref, adapter))
        .toEqual({ ok: true, value: v });
    });
    it("does not open for a caller without the capability", async () => {
      const { secrets } = await make();
      const r = (await secrets.seal(A, { purpose: "platform-token",
        value: demoToken() })) as any;
      for (const cap of [undefined, {}, { purposes: ["platform-token"] }]) {
        expect(await secrets.open(A, r.ref, cap as never))
          .toMatchObject({ ok: false, code: "not-permitted" });
      }
    });
    it("does not open a purpose the capability does not cover",
      async () => {
        const { secrets, adapter } = await make();
        const r = (await secrets.seal(A, { purpose: "own-key",
          value: demoToken() })) as any;
        expect(await secrets.open(A, r.ref, adapter))
          .toMatchObject({ code: "not-permitted" });
      });
    it("keeps one client's secret from another", async () => {
      const { secrets, adapter } = await make();
      const r = (await secrets.seal(A, { purpose: "platform-token",
        value: demoToken() })) as any;
      expect(await secrets.open(B, r.ref, adapter))
        .toMatchObject({ code: "client-mismatch" });
      expect(await secrets.forget(B, r.ref, adapter))
        .toMatchObject({ code: "client-mismatch" });
    });
    it("forgets for good", async () => {
      const { secrets, adapter } = await make();
      const r = (await secrets.seal(A, { purpose: "platform-token",
        value: demoToken() })) as any;
      expect(await secrets.forget(A, r.ref, adapter)).toEqual({ ok: true });
      expect(await secrets.open(A, r.ref, adapter))
        .toMatchObject({ code: "not-found" });
    });
    it("refuses a purpose or value that is not valid", async () => {
      const { secrets } = await make();
      expect(await secrets.seal(A, { purpose: "Bad Purpose", value: "x" }))
        .toMatchObject({ code: "invalid-input" });
      expect(await secrets.seal(A, { purpose: "own-key", value: "" }))
        .toMatchObject({ code: "invalid-input" });
    });
    it("tells a caller without the capability nothing at all", async () => {
      const { secrets } = await make();
      const r = (await secrets.seal(A, { purpose: "platform-token",
        value: demoToken() })) as any;
      for (const cap of [undefined, null, {}, 7]) {
        for (const [client, ref] of [[A, r.ref], [B, r.ref],
          [A, "secret:none:abcdef"], [B, "nonsense"]]) {
          const o = await secrets.open(client as string, ref as string,
            cap as never);
          const f = await secrets.forget(client as string, ref as string,
            cap as never);
          expect(o).toMatchObject({ ok: false, code: "not-permitted" });
          expect(f).toMatchObject({ ok: false, code: "not-permitted" });
        }
      }
    });
    it("forgets only for the purpose the capability covers", async () => {
      const { secrets, adapter } = await make();
      const r = (await secrets.seal(A, { purpose: "own-key",
        value: demoToken() })) as any;
      expect(await secrets.forget(A, r.ref, adapter))
        .toMatchObject({ code: "not-permitted" });
    });
    it("has no way to list or return a value but open", async () => {
      const { secrets } = await make();
      expect(Object.keys(secrets).sort()).toEqual(["forget", "open", "seal"]);
    });
  });
}
