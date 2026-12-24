// The QR on a finished card is read back from the picture of the page,
// not from the drawing it was made from.
import { describe, expect, it } from "vitest";
import { buildBusinessKit } from "../src/index";
import { qrPrintCheck } from "../src/print-scan";
import { cardFace, printPdf } from "../src/print";
import { viewOf } from "../src/gate";
import { encode } from "../src/qr";
import { identity, rawSheet, sheet } from "./fixtures";

const view = viewOf(sheet, "en");
const back = (text: string | null) => printPdf(cardFace(identity, view, 0,
  text ? { qr: encode(text), qrSideMm: 14, face: "back" }
    : { face: "back" }), "card").rgb;

describe("the QR read from the finished card", () => {
  it("passes when the picture carries the address", async () => {
    const c = await qrPrintCheck("card", back(view.web!), view.web!);
    expect(c.detail.join()).toContain("read from the page");
    expect(c.ok).toBe(true);
  });
  it("fails on another address, and says both", async () => {
    const c = await qrPrintCheck("card", back("https://wrong.example"),
      view.web!);
    expect(c.ok).toBe(false);
    expect(c.detail.join()).toContain("https://wrong.example");
  });
  it("fails when the page has no code to read", async () => {
    const c = await qrPrintCheck("card", back(null), view.web!);
    expect(c.ok).toBe(false);
    expect(c.detail.join()).toContain("no QR");
  });
  it("fails, and says why, with no page renderer", async () => {
    const c = await qrPrintCheck("card", back(view.web!), view.web!,
      "no-such-renderer");
    expect(c.ok).toBe(false);
    expect(c.detail.join()).toContain("no-such-renderer");
  });
  it("is run on every card back of a built kit", async () => {
    for (const writer of ["classic", undefined] as const) {
      const kit = await buildBusinessKit({ identity, sheet: rawSheet,
        ...(writer ? { writer } : {}) });
      const ran = kit.checks.filter((c) => c.name.startsWith("qr-print:"));
      expect(ran.length).toBeGreaterThan(0);
      expect(ran.every((c) => c.ok)).toBe(true);
    }
  }, 120000);
});
