import { describe, expect, it } from "vitest";
import { logoState } from "../src/logo-order";
import {
  deliveryZip, kitFiles, standInMakers, STAND_IN, workOf,
} from "../src/logo-standin";
import { logoEvents, markLogoPaid, openLogoOrder } from "../src/logo-store";
import { licenceGaps, stampFiles } from "../src/logo-stamp";
import { memoryRecords } from "../src/records";

const AT = "2026-12-20T06:00:00.000Z";
const pay = { paid: true, event: { id: "evt_1", amount: 150000,
  currency: "AED", at: AT } };

describe("the stamp builder", () => {
  const lic = { nameEn: "Demo Bakery", nameAr: "مخبز", licenceNo: "123",
    emirate: "Dubai" };
  it("makes each shape in blue and black from the licence", () => {
    const f = stampFiles(lic);
    expect(f.map((x) => x.path).sort()).toEqual(["stamp/rect-black.svg",
      "stamp/rect-blue.svg", "stamp/round-black.svg",
      "stamp/round-blue.svg"]);
    expect(f.every((x) => x.text.startsWith("<svg"))).toBe(true);
    expect(f.find((x) => x.path.endsWith("round-blue.svg"))!.text)
      .toContain("#1d3f8f");
  });
  it("refuses a licence with a gap, never guessing", () => {
    expect(licenceGaps({ ...lic, emirate: " " })).toEqual(["emirate"]);
    expect(() => stampFiles({ ...lic, licenceNo: "" })).toThrow(/licence/);
  });
});

describe("the logo order's stand-in machine", () => {
  it("is paid only by a verified event, once", async () => {
    const r = memoryRecords();
    await openLogoOrder(r, { client: "c", order: "o", at: AT,
      regulated: true });
    expect(await markLogoPaid(r, "c", "o", { ...pay, paid: false }))
      .toBe(false);
    expect(await markLogoPaid(r, "c", "o", pay)).toBe(true);
    expect(await markLogoPaid(r, "c", "o", pay)).toBe(false);
    const ev = await logoEvents(r).list("c", "o");
    expect(ev.filter((e) => e.kind === "paid")).toHaveLength(1);
    expect(logoState(ev, AT).step).toBe("brief");
  });
  it("labels every concept and file as a stand-in and zips the guides",
    async () => {
      const r = memoryRecords();
      await openLogoOrder(r, { client: "c", order: "o", at: AT,
        regulated: true, business: "Demo Bakery" });
      const ev = logoEvents(r);
      await markLogoPaid(r, "c", "o", pay);
      const m = standInMakers(r, ev.list);
      expect((await m.routes("c", "o", 1)).ok).toBe(true);
      const w = await workOf(r, "c", "o");
      expect(w.sets[0]!.concepts).toHaveLength(5);
      expect(w.sets[0]!.concepts.every((c) => c.note === STAND_IN))
        .toBe(true);
      await ev.add("c", "o", { kind: "picked", concept: "c1-1", at: AT });
      expect((await m.kit("c", "o")).ok).toBe(true);
      expect((await m.gates("c", "o")).ok).toBe(true);
      const files = await kitFiles(r, "c", "o", "c1-1");
      expect(Object.values(files).every((t) => t.includes("stand-in")
        || t.includes("STAND-IN"))).toBe(true);
      expect((await m.deliver("c", "o")).ok).toBe(true);
      const z = (await workOf(r, "c", "o")).zip!;
      expect(z.paths.some((p) => p.startsWith("stamp/"))).toBe(true);
      expect(z.paths.some((p) => /guide/i.test(p))).toBe(true);
      expect((await deliveryZip(files)).sha256).toHaveLength(64);
    });
  it("the spend rule asks for payment only", async () => {
    const r = memoryRecords();
    const m = standInMakers(r, async () => []);
    expect((await m.maySpend("c", "o", "routes")).ok).toBe(false);
  });
});
