import { describe, expect, it } from "vitest";
import {
  aed, checkTalent, ibanLast4, ibanOk, sniff, type Raw,
} from "../src/lib/talent";
import { SHOOT_OPTIONS, UGC_OPTIONS } from "../src/lib/talent-options";

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 1, 2, 3]);
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2]);
const MP4 = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 1]);
const IBAN = "AE07 0331 2345 6789 0123 456";

const prices = (list: readonly { id: string }[]) =>
  Object.fromEntries(list.map((o) => [o.id, "250"]));
const base = (over: Partial<Raw> = {}): Raw => ({
  name: "Noor Example", age: "27", nationality: "Jordanian",
  languages: "English, Arabic", availability: "weekdays",
  line: "Flat 4, Building 9", city: "Dubai Marina", emirate: "Dubai",
  postcode: "", iban: IBAN,
  accounts: [{ platform: "Instagram", handle: "noor.example",
    followers: "12000", engagement: "3.4" }],
  prices: prices(UGC_OPTIONS), permit: { name: "p.pdf", bytes: PDF },
  samples: [], consent: true, ...over });

describe("the IBAN", () => {
  it("accepts a UAE IBAN with or without spaces", () => {
    expect(ibanOk(IBAN)).toBe(true);
    expect(ibanOk(IBAN.replace(/ /g, "").toLowerCase())).toBe(true);
  });
  it("refuses a wrong check, length, country or characters", () => {
    expect(ibanOk("AE08 0331 2345 6789 0123 456")).toBe(false);
    expect(ibanOk("AE07 0331 2345 6789 0123 45")).toBe(false);
    expect(ibanOk("GB82 WEST 1234 5698 7654 32")).toBe(false);
    expect(ibanOk("")).toBe(false);
  });
  it("shows its last four characters only", () => {
    expect(ibanLast4(IBAN)).toBe("3456");
  });
});

describe("prices", () => {
  it("are positive AED amounts with at most two decimals", () => {
    expect(aed("250")).toBe("250.00");
    expect(aed("1,250.5")).toBe("1250.50");
    for (const v of ["0", "-5", "abc", "", "1.234", "10000000"]) {
      expect(aed(v), v).toBeNull();
    }
  });
});

describe("a UGC creator's sign-up", () => {
  it("passes whole, and keeps what was stated", () => {
    const r = checkTalent("creator", base());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.draft.prices).toHaveLength(UGC_OPTIONS.length);
      expect(r.draft.accounts[0]).toMatchObject({ followers: 12000 });
    }
  });
  it("is refused without the permit", () => {
    expect(checkTalent("creator", base({ permit: null })))
      .toEqual({ ok: false, code: "no-permit" });
    expect(checkTalent("creator", base({ permit:
      { name: "p.pdf", bytes: new Uint8Array() } })))
      .toEqual({ ok: false, code: "no-permit" });
  });
  it("is refused a permit that is not a PDF or a picture", () => {
    const text = new TextEncoder().encode("not a permit at all");
    expect(checkTalent("creator", base({ permit:
      { name: "p.pdf", bytes: text } })))
      .toEqual({ ok: false, code: "bad-permit" });
    expect(checkTalent("creator", base({ permit:
      { name: "p.mp4", bytes: MP4 } })))
      .toEqual({ ok: false, code: "bad-permit" });
  });
  it("is refused under 18, or a age that is not a number", () => {
    expect(checkTalent("creator", base({ age: "17" })))
      .toEqual({ ok: false, code: "under-age" });
    expect(checkTalent("creator", base({ age: "18" })).ok).toBe(true);
    expect(checkTalent("creator", base({ age: "x" })))
      .toEqual({ ok: false, code: "bad-age" });
  });
  it("is refused a bad IBAN, a missing or bad price, no account", () => {
    expect(checkTalent("creator", base({ iban: "AE00" })))
      .toEqual({ ok: false, code: "bad-iban" });
    const p = prices(UGC_OPTIONS);
    expect(checkTalent("creator", base({ prices: { ...p,
      "story-only": "" } }))).toEqual({ ok: false, code: "missing-price" });
    expect(checkTalent("creator", base({ prices: { ...p,
      "story-only": "-3" } }))).toEqual({ ok: false, code: "bad-price" });
    expect(checkTalent("creator", base({ accounts: [] })))
      .toEqual({ ok: false, code: "no-account" });
  });
  it("is refused without consent", () => {
    expect(checkTalent("creator", base({ consent: false })))
      .toEqual({ ok: false, code: "no-consent" });
  });
});

describe("a photographer's or videographer's sign-up", () => {
  const shooter = (over: Partial<Raw> = {}) => base({ accounts: [],
    permit: null, prices: { "product-photo": "900" },
    samples: [{ name: "a.jpg", bytes: JPG, category: "product" }],
    ...over });
  it("needs no permit and prices only what they take", () => {
    expect(checkTalent("shooter", shooter()).ok).toBe(true);
  });
  it("needs at least one price and one sample, with a category", () => {
    expect(checkTalent("shooter", shooter({ prices:
      prices([]) }))).toEqual({ ok: false, code: "missing-price" });
    expect(checkTalent("shooter", shooter({ samples: [] })))
      .toEqual({ ok: false, code: "no-sample" });
    expect(checkTalent("shooter", shooter({ samples:
      [{ name: "a.jpg", bytes: JPG, category: "nonsense" }] })))
      .toEqual({ ok: false, code: "bad-sample" });
  });
  it("takes photos and videos; refuses other files", () => {
    const ok = checkTalent("shooter", shooter({ samples: [
      { name: "a.jpg", bytes: JPG, category: "food" },
      { name: "b.mp4", bytes: MP4, category: "events" }] }));
    expect(ok.ok && ok.draft.samples.map((s) => s.media))
      .toEqual(["photo", "video"]);
    expect(checkTalent("shooter", shooter({ samples:
      [{ name: "a.pdf", bytes: PDF, category: "food" }] })))
      .toEqual({ ok: false, code: "bad-sample" });
  });
  it("knows what a file is from its bytes", () => {
    expect([sniff(PDF), sniff(JPG), sniff(MP4), sniff(new Uint8Array(3))])
      .toEqual(["pdf", "jpg", "mp4", null]);
    expect(SHOOT_OPTIONS.length).toBeGreaterThan(3);
  });
});
