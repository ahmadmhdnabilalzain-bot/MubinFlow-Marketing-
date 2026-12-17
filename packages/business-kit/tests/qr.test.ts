import { describe, expect, it } from "vitest";
import { encode, minSideMm, qrColours, qrSvg, scanBack } from "../src/qr";
import { KitRefused } from "../src/types";

describe("qr", () => {
  it("reads back a site address and a vCard with Arabic", () => {
    for (const text of ["https://kuthban.example",
      "BEGIN:VCARD\nFN:مريم الحوسني\nEND:VCARD"]) {
      const svg = qrSvg(encode(text));
      expect(scanBack(svg, text)).toEqual({ ok: true, got: text });
    }
  });
  it("fails the scan-back when the payload differs", () => {
    const svg = qrSvg(encode("https://a.example"));
    expect(scanBack(svg, "https://b.example").ok).toBe(false);
  });
  it("fails the scan-back on a damaged code", () => {
    const svg = qrSvg(encode("https://a.example")).replace(
      /<path fill="#000000" d="M\d+ \d+h\d+v1h-\d+z/,
      '<path fill="#000000" d="M0 0h1v1h-1z');
    expect(scanBack(svg, "https://a.example").ok).toBe(false);
  });
  it("refuses level L and empty text", () => {
    expect(() => encode("x", "L" as never)).toThrow(KitRefused);
    expect(() => encode("")).toThrow(KitRefused);
  });
  it("uses a quiet zone of four modules", () => {
    const q = encode("https://a.example");
    expect(qrSvg(q)).toContain(`viewBox="0 0 ${q.size + 8} ${q.size + 8}"`);
    expect(minSideMm(q)).toBeCloseTo((q.size + 8) * 0.4, 5);
  });
  it("wants dark on light", () => {
    expect(qrColours("#000000", "#FFFFFF")).toEqual([]);
    expect(qrColours("#C9921B", "#F6F2E9")).toHaveLength(1);
  });
});
