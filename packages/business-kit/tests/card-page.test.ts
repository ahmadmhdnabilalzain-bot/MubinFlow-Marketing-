import { describe, expect, it } from "vitest";
import { cardPage, nfcRecord, NTAG215_BYTES } from "../src/card-page";
import { cardPageCheck } from "../src/card-check";
import { viewOf } from "../src/gate";
import { buildBusinessKit } from "../src/kit";
import { parseSheet } from "../src/types";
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
    const img = html.replace("<body>", '<body><img src="https://x.test/a">');
    expect(cardPageCheck("x", img, "en", []).ok).toBe(false);
    expect(cardPageCheck("x", html, "ar", []).ok).toBe(false);
  });
  it("fails when the QR no longer matches the button's vCard", () => {
    const re = /(class="qr"><svg[\s\S]*?<path fill="[^"]+" d=")M\d+ \d+h\d+/;
    const bad = html.replace(re, "$1M0 0h1");
    expect(cardPageCheck("x", bad, "en", []).ok).toBe(false);
  });
});

describe("card page design and Arabic order", () => {
  const pa = cardPage(identity, ar, en, ar, 0);
  const html = cardPage(identity, en, en, ar, 0);
  it("carries the client's logo and kit colours", () => {
    expect(html).toContain('<div class="logo"><svg');
    expect(html).toContain("#0B4F6C");
    expect(html).toContain("Kuthban");
  });
  it("shows the portrait only when the sheet has one", () => {
    expect(html).not.toContain('class="ph"');
    const photo = "data:image/png;base64,iVBORw0KGgo=";
    const p2 = viewOf(parseSheet({ ...rawSheet, people:
      [{ ...rawSheet.people[0]!, photo }] }), "en");
    expect(cardPage(identity, p2, p2, undefined, 0))
      .toContain(`class="ph" src="${photo}"`);
    expect(cardPageCheck("x", cardPage(identity, p2, p2, undefined, 0),
      "en", []).ok).toBe(true);
  });
  it("sets numbers, emails and links left to right in Arabic", () => {
    expect(pa).toContain('<bdi dir="ltr">+971 50 111 1111</bdi>');
    expect(pa).toContain('<bdi dir="ltr">mariam@kuthban.example</bdi>');
  });
  it("uses the Arabic comma between Arabic title and name", () => {
    expect(pa).toContain("، ");
    expect(pa).not.toMatch(/[\u0600-\u06FF], /);
  });
  it("fails on a bare number, a Latin comma and a missing logo", () => {
    const bare = pa.replace('<bdi dir="ltr">+971 50 111 1111</bdi>',
      "+971 50 111 1111");
    expect(cardPageCheck("x", bare, "ar", []).ok).toBe(false);
    const comma = pa.replace("، ", ", ");
    expect(cardPageCheck("x", comma, "ar", []).ok).toBe(false);
    const nologo = html.replace(/<div class="logo">[\s\S]*?<\/svg>\s*<\/div>/,
      '<div class="logo"></div>');
    expect(cardPageCheck("x", nologo, "en", []).ok).toBe(false);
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

describe("rendered Arabic page", () => {
  it("reads the phone number in order in Chromium", async () => {
    const { createRequire } = await import("node:module");
    const { chromium } = createRequire(import.meta.url)("playwright");
    const b = await chromium.launch();
    const read = async (html: string) => {
      const page = await b.newPage({ viewport: { width: 390,
        height: 844 } });
      await page.setContent(html);
      const up = await page.evaluate(() => {
        const li = document.querySelector("ul li b")!;
        const t = (li.firstChild!.nodeType === 3 ? li.firstChild :
          li.firstChild!.firstChild) as Text;
        const xs: number[] = [];
        for (let i = 0; i < t.length; i++) {
          const g = document.createRange();
          g.setStart(t, i); g.setEnd(t, i + 1);
          xs.push(g.getBoundingClientRect().left);
        }
        return xs.every((x, i) => i === 0 || x >= xs[i - 1]!);
      });
      await page.close();
      return up;
    };
    const html = cardPage(identity, ar, en, ar, 0);
    const up = await read(html);
    const down = await read(html.replace(/<\/?bdi[^>]*>/g, ""));
    await b.close();
    expect(up).toBe(true);
    expect(down).toBe(false);   // the fault, planted: bare number
  }, 60_000);
});
