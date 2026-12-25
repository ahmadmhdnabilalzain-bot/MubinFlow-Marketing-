import { describe, expect, it } from "vitest";
import { sheetGaps, viewOf } from "../src/gate";
import { KitRefused, parseSheet } from "../src/types";
import { edit, sheet } from "./fixtures";

describe("confirm-items gate", () => {
  it("keeps unconfirmed facts out and lists them as held", () => {
    const v = viewOf(sheet, "en");
    expect(v.trn).toBeUndefined();
    expect(v.credentials).toEqual([]);
    expect(v.held).toContain("TRN (to-confirm)");
    expect(v.held.some((h) => h.includes("certificate"))).toBe(true);
  });
  it("prints a licence line only when number and authority are confirmed",
    () => {
      expect(viewOf(sheet, "en").licence)
        .toBe("Example Economic Authority 000000");
      const s = parseSheet(edit((r) => {
        r.licence.number.status = "to-confirm";
      }));
      expect(viewOf(s, "en").licence).toBeUndefined();
    });
  it("prints a TRN and a certificate once confirmed", () => {
    const s = parseSheet(edit((r) => {
      r.trn.status = "confirmed";
      r.credentials[0]!.status = "confirmed";
    }));
    const v = viewOf(s, "en");
    expect(v.trn).toBe("100000000000003");
    expect(v.credentials[0]!.number).toBe("QM-0000");
  });
  it("drops an address and a person that are not confirmed", () => {
    const s = parseSheet(edit((r) => {
      r.address.status = "to-confirm";
      r.people[0]!.status = "to-confirm";
    }));
    const v = viewOf(s, "en");
    expect(v.address).toBeUndefined();
    expect(v.people).toEqual([]);
  });
  it("refuses an unsigned sheet", () => {
    const s = parseSheet(edit((r) => { delete (r as any).signed; }));
    expect(sheetGaps(s)).toContain(
      "the client has not signed the data sheet");
    expect(() => viewOf(s, "en")).toThrow(KitRefused);
  });
  it("refuses an Arabic edition with a missing Arabic line, naming it",
    () => {
      const s = parseSheet(edit((r) => {
        delete (r.services[1] as any).ar;
        delete (r.about as any).ar;
      }));
      try { viewOf(s, "ar"); throw new Error("no refusal"); } catch (e) {
        expect((e as KitRefused).reasons).toEqual(expect.arrayContaining([
          "about text has no Arabic line",
          "service Interior fit-out has no Arabic line"]));
      }
      expect(() => viewOf(s, "en")).not.toThrow();
    });
  it("holds health wording until the business states it is approved", () => {
    const health = edit((r) => { r.sector = "health" as never; });
    expect(() => viewOf(parseSheet(health), "en"))
      .toThrow(/has not stated/);
    // the yes to the stamp's words is another matter
    expect(() => viewOf(parseSheet({ ...health, wordingCleared: true }),
      "en")).toThrow(/has not stated/);
    const ok = parseSheet({ ...health, publicWordingApproved: true });
    expect(() => viewOf(ok, "en")).not.toThrow();
  });
  it("refuses a sheet with a bad field, naming the field", () => {
    expect(() => parseSheet(edit((r) => { r.email = "nope"; })))
      .toThrow(/email/);
  });
});
