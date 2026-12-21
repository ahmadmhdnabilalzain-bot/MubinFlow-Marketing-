// Review of the brand kit part (parity-logo-kit-wire): the full kit is
// hundreds of files, so a store that fails part way must not brick the
// key. The retry makes the kit, once, and a replay follows.
import { describe, expect, it } from "vitest";
import { sidra } from "../../brand-kit/tests/brands";
import { brandKitPart } from "../src/kit-part";
import { CLIENT, freshDb, host } from "./kit";

const at = () => new Date().toISOString();

describe("the brand kit part after a failed store", () => {
  it("lets the same key finish once the store works again", async () => {
    const h = await host(await freshDb());
    const files = h.ports.files;
    let puts = 0;
    const flaky = { ...files,
      put: async (c: string, i: Parameters<typeof files.put>[1]) =>
        ++puts === 40 ? { ok: false as const, code: "invalid-input" as const,
          message: "the store dropped it" } : files.put(c, i),
      read: files.read, publicAddress: files.publicAddress,
      remove: files.remove };
    const first: any = await brandKitPart(h.ports.store, flaky as never, at)
      .build(CLIENT, { key: "kit-retry", identity: sidra });
    expect(first.ok).toBe(false);
    const again: any = await brandKitPart(h.ports.store, files, at)
      .build(CLIENT, { key: "kit-retry", identity: sidra });
    expect(again).toMatchObject({ ok: true, replayed: false });
    const third: any = await brandKitPart(h.ports.store, files, at)
      .build(CLIENT, { key: "kit-retry", identity: sidra });
    expect(third).toMatchObject({ ok: true, replayed: true });
    expect(third.files).toEqual(again.files);
    await h.close();
  }, 240_000);
});

describe("a repeat of a made key", () => {
  it("answers from the kept list without building the kit again",
    async () => {
      const h = await host(await freshDb());
      const part = brandKitPart(h.ports.store, h.ports.files, at);
      await part.build(CLIENT, { key: "kit-once", identity: sidra });
      const t = Date.now();
      const b: any = await part.build(CLIENT, { key: "kit-once",
        identity: sidra });
      expect(b).toMatchObject({ ok: true, replayed: true });
      expect(Date.now() - t).toBeLessThan(5000);
      await h.close();
    }, 240_000);
});
