import { describe, expect, it } from "vitest";
import { cardPage, nfcRecord, NTAG215_BYTES } from "../src/card-page";
import { cardPageCheck } from "../src/card-check";
import { viewOf } from "../src/gate";
import { buildBusinessKit } from "../src/kit";
import { identity, rawSheet, sheet } from "./fixtures";

const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");

describe("digital card page", () => {
  const html = cardPage(identity, en, en, ar, 0);
  it("passes its own check, in both languages", () => {
    expect(cardPageCheck("en", html, "en", [en.people[0]!.name]).ok)
      .toBe(true);
    const pa = cardPage(identity, ar, en, ar, 0);
    expect(cardPageCheck("ar", pa, "ar", [ar.people[0]!.name]).ok)
      .toBe(true);
    expect(pa).toContain('dir="rtl"');
  });
  it("has save, call, email and WhatsApp, and no script", () => {
    expect(html).toContain('href="tel:+971501111111"');
    expect(html).toContain("mailto:");
    expect(html).toContain("https://wa.me/971500000000");
    expect(html).toContain("download=");
    expect(html).not.toMatch(/<script/i);
  });
  it("fails on a planted script", () => {
    const bad = html.replace("</body>", "<script>1</script></body>");
    expect(cardPageCheck("x", bad, "en", []).ok).toBe(false);
  });
  it("fails on an outside image and on a wrong direction", () => {
    const img = html.replace("<main>", '<main><img src="https://x.test/a">');
    expect(cardPageCheck("x", img, "en", []).ok).toBe(false);
    expect(cardPageCheck("x", html, "ar", []).ok).toBe(false);
  });
  it("fails when the QR no longer matches the button's vCard", () => {
    const bad = html.replace(/(<path fill="[^"]+" d=")M\d+ \d+h\d+/,
      "$1M0 0h1");
    expect(cardPageCheck("x", bad, "en", []).ok).toBe(false);
  });
});

describe("NFC record", () => {
  it("carries the vCard and says whether an NTAG215 holds it", () => {
    const r = JSON.parse(nfcRecord(en, ar, 0));
    expect(r.mime.type).toBe("text/vcard");
    expect(r.mime.payload).toContain("BEGIN:VCARD");
    expect(r.mime.fitsNtag215).toBe(r.mime.bytes <= NTAG215_BYTES);
    expect(r.uri).toBe(en.web);
  });
});

describe("kit wiring", () => {
  it("writes a page per person and language and a tag record", async () => {
    const kit = await buildBusinessKit({ identity, sheet: rawSheet });
    const paths = kit.files.map((f) => f.path);
    expect(paths).toContain("card/1-en.html");
    expect(paths).toContain("card/1-ar.html");
    expect(paths).toContain("nfc/1.json");
    expect(kit.checks.some((c) => c.name.startsWith("card-page:")))
      .toBe(true);
  }, 120_000);
});
