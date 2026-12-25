// Review (d): the logo order's kit step makes the full kit through the
// real maker when one is joined, and stays the stand-in when none is.
import { describe, expect, it } from "vitest";
import { buildKitFull } from "@payroll/marketing-brand-kit";
import {
  logoEvents, logoWorkOf, markLogoPaid, memoryRecords, openLogoOrder,
  standInMakers, REAL_KIT_FOLDERS, type RealKit,
} from "@payroll/marketing-worker-service";
import { sidra } from "../../brand-kit/tests/brands";

const AT = "2026-12-21T06:00:00.000Z";
const pay = { paid: true, event: { id: "evt_1", amount: 150000,
  currency: "AED", at: AT } };

async function order(real?: RealKit) {
  const r = memoryRecords();
  await openLogoOrder(r, { client: "c", order: "o", at: AT,
    regulated: false, business: "Sidra Tea House" });
  await markLogoPaid(r, "c", "o", pay);
  await logoEvents(r).add("c", "o", { kind: "picked", concept: "c1-1",
    at: AT });
  const ev = logoEvents(r);
  return { r, m: standInMakers(r, ev.list, undefined, real) };
}

describe("the kit step with the real maker joined", () => {
  it("reaches the logo files, no signage or packaging, and passes its gates",
    async () => {
      const real: RealKit = { identityOf: async () => sidra,
        build: (id) => buildKitFull(id) };
      const { r, m } = await order(real);
      expect(await m.kit("c", "o")).toMatchObject({ ok: true });
      const w = await logoWorkOf(r, "c", "o");
      const paths = Object.keys(w.kitBin ?? {});
      for (const d of REAL_KIT_FOLDERS) {
        expect(paths.some((p) => p.startsWith(d))).toBe(true);
      }
      // no drawn mock-up scene is written (5ad, 4sf, 4tn)
      expect(paths.filter((p) => /mockups\/.*\.png$/.test(p))).toEqual([]);
      expect(paths.filter((p) => /signage/.test(p))).toEqual([]);
      expect(paths.filter((p) => /packaging/.test(p))).toEqual([]);
      expect(Object.keys(w.kit ?? {})).not.toContain("logo/logo.txt");
      expect(await m.gates("c", "o")).toMatchObject({ ok: true });
      expect(await m.deliver("c", "o")).toMatchObject({ ok: true });
      const z = (await logoWorkOf(r, "c", "o")).zip!;
      expect(z.paths.filter((p) => /signage/.test(p))).toEqual([]);
      expect(z.paths.filter((p) => /packaging|strategy/.test(p)))
        .toEqual([]);
    }, 240_000);
  it("holds when the maker refuses the identity, with its reason",
    async () => {
      const real: RealKit = { identityOf: async () => ({ nope: true }),
        build: (id) => buildKitFull(id) };
      const { m } = await order(real);
      const k: any = await m.kit("c", "o");
      expect(k.ok).toBe(false);
      expect(k.message).toMatch(/kit was refused/);
    }, 120_000);
  it("holds when the picked concept has no identity", async () => {
    const real: RealKit = { identityOf: async () => undefined,
      build: (id) => buildKitFull(id) };
    const { m } = await order(real);
    expect(await m.kit("c", "o")).toMatchObject({ ok: false });
  });
});

describe("the kit step with no real maker (paused)", () => {
  it("keeps the labelled stand-in kit", async () => {
    const { r, m } = await order();
    expect(await m.kit("c", "o")).toMatchObject({ ok: true });
    const w = await logoWorkOf(r, "c", "o");
    expect(w.kitBin).toBeUndefined();
    expect(Object.keys(w.kit ?? {})).toContain("logo/logo.txt");
  });
});
