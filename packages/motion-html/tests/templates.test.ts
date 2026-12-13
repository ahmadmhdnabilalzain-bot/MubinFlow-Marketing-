import { describe, expect, it } from "vitest";
import {
  captions,
  compose,
  directionOf,
  endCard,
  formatNames,
  formats,
  kineticType,
  logoReveal,
  lowerThird,
  brandTokens,
} from "../src";
import { arabicLine, brand, brandAr } from "./fixtures";

describe("tokens", () => {
  it("rejects a colour that is not six-digit hex", () => {
    const bad = {
      name: "x",
      colours: { ground: "red", ink: "#fff", accent: "#000000" },
      fonts: { display: "a", body: "b" },
    };
    expect(() => brandTokens.parse(bad)).toThrow();
  });

  it("reads Arabic script as right to left", () => {
    expect(directionOf(arabicLine)).toBe("rtl");
    expect(directionOf("Start today")).toBe("ltr");
    expect(directionOf("Start اليوم")).toBe("rtl");
  });
});

describe("compose", () => {
  it.each(formatNames)("sizes the root for %s", (f) => {
    const clip = compose(logoReveal(brand), brand, f);
    const { w, h } = formats[f];
    expect(clip.width).toBe(w);
    expect(clip.height).toBe(h);
    expect(clip.html).toContain(`data-width="${w}"`);
    expect(clip.html).toContain(`data-height="${h}"`);
    expect(clip.html).toContain('data-composition-id="main"');
  });

  it("loads no script or style from the network", () => {
    const clip = compose(endCard(brand, endIn()), brand, "16:9");
    expect(clip.html).not.toMatch(/https?:\/\//);
  });

  it("uses the brand colours as variables", () => {
    const clip = compose(logoReveal(brand), brand, "1:1");
    expect(clip.html).toContain("--accent:#f2a900");
    expect(clip.html).toContain("--ground:#101820");
  });

  it("points font faces at copied local files", () => {
    const clip = compose(logoReveal(brandAr), brandAr, "1:1");
    expect(clip.html).toContain('url("fonts/NotoSansArabic-Bold.ttf")');
  });
});

function endIn() {
  return { headline: "Book today", cta: "Call us", contact: "hello@x.ae" };
}

describe("right to left", () => {
  it("sets dir and the rtl class for Arabic content", () => {
    const p = kineticType(brandAr, { text: arabicLine });
    expect(p.dir).toBe("rtl");
    expect(p.html).toContain('class="line rtl"');
    const clip = compose(p, brandAr, "9:16");
    expect(clip.html).toContain('dir="rtl"');
    expect(clip.html).toContain('lang="ar"');
  });

  it("splits Arabic by word and never by letter", () => {
    const p = kineticType(brandAr, { text: arabicLine });
    const n = (p.html.match(/class="w/g) ?? []).length;
    expect(n).toBe(arabicLine.split(" ").length);
    expect(p.html).toContain(">ابدأ<");
  });

  it("lets the caller force a direction", () => {
    const p = lowerThird(brand, { title: "Name", dir: "rtl" });
    expect(p.dir).toBe("rtl");
  });

  it("mirrors the slide in for lower thirds", () => {
    const ar = lowerThird(brandAr, { title: "سارة الأحمد" });
    const en = lowerThird(brand, { title: "Sara Ahmed" });
    const slide = (p: typeof ar) =>
      p.anims.find((a) => a.sel === "#txt")!.from.x!;
    expect(slide(ar)).toBeGreaterThan(0);
    expect(slide(en)).toBeLessThan(0);
  });
});

describe("kinetic type", () => {
  it("staggers words in order and fades out at the end", () => {
    const p = kineticType(brand, { text: "one two three", duration: 3 });
    const starts = p.anims.slice(0, 3).map((a) => a.start);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    const last = p.anims[p.anims.length - 1]!;
    expect(last.start + last.dur).toBeCloseTo(3, 5);
  });

  it("marks accent words", () => {
    const p = kineticType(brand, { text: "a b c", accentWords: [1] });
    expect(p.html).toContain('class="w hot" id="w1"');
    expect(p.html).toContain('class="w" id="w0"');
  });

  it("escapes markup in the text", () => {
    const p = kineticType(brand, { text: "<b>hi</b>" });
    expect(p.html).not.toContain("<b>");
  });

  it("refuses empty text and silly durations", () => {
    expect(() => kineticType(brand, { text: "  " })).toThrow(RangeError);
    expect(() => kineticType(brand, { text: "a", duration: 0 })).toThrow();
    expect(() => kineticType(brand, { text: "a", duration: 99 })).toThrow();
  });
});

describe("captions", () => {
  const cues = [
    { text: "First", start: 0.2, end: 1 },
    { text: "Second", start: 1, end: 1.8 },
  ];

  it("runs to the last cue plus a short tail", () => {
    expect(captions(brand, { cues }).duration).toBeCloseTo(2.1, 5);
  });

  it("rejects overlapping, backwards and late cues", () => {
    const over = [
      { text: "a", start: 0, end: 2 },
      { text: "b", start: 1, end: 3 },
    ];
    expect(() => captions(brand, { cues: over })).toThrow(/overlaps/);
    const back = [{ text: "a", start: 2, end: 1 }];
    expect(() => captions(brand, { cues: back })).toThrow(/backwards/);
    expect(() => captions(brand, { cues, duration: 1.5 })).toThrow(/after/);
    expect(() => captions(brand, { cues: [] })).toThrow();
  });
});

describe("logo reveal and end card", () => {
  it("falls back to a wordmark without a logo", () => {
    expect(logoReveal(brand).html).toContain("Demo Brand");
  });

  it("inlines the logo when there is one", () => {
    const svg = '<svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>';
    const p = logoReveal({ ...brand, logoSvg: svg });
    expect(p.html).toContain(svg);
  });

  it("omits the contact line when none is given", () => {
    const p = endCard(brand, { headline: "h", cta: "c" });
    expect(p.html).not.toContain("ec-contact");
  });
});
