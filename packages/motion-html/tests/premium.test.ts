import { describe, expect, it } from "vitest";
import { endCard, kineticType, logoReveal, lowerThird } from "../src";
import { brand, brandAr, arabicLine } from "./fixtures";

const logo = '<svg viewBox="0 0 10 10"><title>x</title><path d="M0 0"/>' +
  '<path d="M1 1"/></svg>';
const withLogo = { ...brand, logoSvg: logo };
const all = (img?: string) => {
  const i = img ? { image: img } : {};
  return {
    "logo reveal": logoReveal(withLogo, i),
    "kinetic type": kineticType(withLogo, { text: "Fresh roast daily",
      ...i }),
    "end card": endCard(withLogo, { headline: "Book today", cta: "Call",
      ...i }),
    "lower third": lowerThird(withLogo, { title: "Sara", ...i }),
  };
};

describe("brand mark", () => {
  it.each(Object.entries(all()))("animates the mark in %s", (_n, p) => {
    const marks = p.anims.filter((a) => /svg>:nth-child/.test(a.sel));
    expect(marks.length).toBeGreaterThanOrEqual(4);
    expect(p.html).toContain("<path");
    expect(p.html).not.toContain("<title>");
  });

  it("sets the name as a wordmark only beside the mark", () => {
    const p = logoReveal(withLogo);
    expect(p.html.indexOf('id="mk"')).toBeLessThan(p.html.indexOf("word"));
  });
});

describe("imagery and device", () => {
  it.each(Object.entries(all("/tmp/a.jpg")))("uses a picture in %s",
    (_n, p) => {
      expect(p.assets).toEqual(["/tmp/a.jpg"]);
      expect(p.html).toMatch(/assets\/a-[0-9a-f]{8}\.jpg/);
    });

  it("draws the ring device and pushes the picture in", () => {
    const p = kineticType(brand, { text: "Fresh roast", image: "/x/a.jpg" });
    expect(p.html).toContain('id="r1"');
    const push = p.anims.find((a) => a.sel === "#bg")!;
    expect(push.to.scale).toBeGreaterThan(1.05);
    expect(push.dur).toBe(p.duration);
  });
});

describe("timing and easing", () => {
  it("staggers words on a hard exponential ease", () => {
    const p = kineticType(brand, { text: "one two three four five" });
    const rises = p.anims.filter((a) => /^#w\d/.test(a.sel) && a.to.y === 0);
    expect(new Set(rises.map((a) => a.start)).size).toBe(5);
    expect(rises.every((a) => a.ease === "expo" && a.dur >= 0.8)).toBe(true);
  });

  it("never enters on a linear ease and holds a beat", () => {
    for (const p of Object.values(all())) {
      const ins = p.anims.filter((a) => a.to.opacity === 1
        && a.from.opacity === 0 && a.dur > 0.2);
      expect(ins.length).toBeGreaterThan(0);
      expect(ins.every((a) => a.ease !== "linear")).toBe(true);
      const cut = p.duration - 0.7;
      const early = p.anims.filter((a) => a.start < cut
        && a.sel !== "#bg" && a.sel !== "#dev");
      const inEnd = Math.max(...early.map((a) => a.start + a.dur));
      const outAt = Math.min(...p.anims.filter((a) => a.start >= cut)
        .map((a) => a.start));
      expect(outAt - inEnd).toBeGreaterThan(0.5);
    }
  });

  it("keeps Arabic whole words, right to left, no tracking", () => {
    const p = kineticType(brandAr, { text: arabicLine, kicker: "كل جمعة" });
    expect(p.dir).toBe("rtl");
    expect(p.css).toContain("letter-spacing:0");
    expect(p.css).not.toMatch(/\.kick\{[^}]*uppercase/);
  });
});

describe("kinetic title lines", () => {
  const lines = (html: string): number[] => html
    .split('<span class="br"></span>')
    .map((l) => (l.match(/class="w[ "]/g) ?? []).length);
  it.each([
    ["en", brand, "Fresh roast every Friday in Dubai"],
    ["ar", brandAr, "تحميص طازج كل جمعة في دبي"],
    ["ar short", brandAr, arabicLine],
    ["en long", brand, "One two three four five six seven eight nine ten"],
  ])("never leaves a lone word on a line (%s)", (_n, b, text) => {
    const p = kineticType(b, { text });
    const n = lines(p.html.slice(p.html.indexOf('id="ln"')));
    expect(n.length).toBeGreaterThanOrEqual(2);
    if (text.split(" ").length > 2) {
      expect(Math.min(...n)).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("brand device stays clear of the lockup", () => {
  // The lockup (mark and name) sits at the start edge and ends within
  // 40 units of it; every device shape must show no more than 46 units
  // from the end edge in a 9:16 frame (100 units wide).
  it("shows at most 46 units of each device shape", () => {
    const p = kineticType(brand, { text: "Fresh roast daily",
      image: "/x/a.jpg" });
    for (const cls of [".dev", ".r1", ".r2"]) {
      const rule = new RegExp(`\\${cls}\\{([^}]*)\\}`).exec(p.css)![1]!;
      const w = Number(/width:calc\(var\(--u\)\*([\d.]+)\)/.exec(rule)![1]);
      const off = Number(/inset-inline-end:calc\(var\(--u\)\*(-[\d.]+)\)/
        .exec(rule)![1]);
      expect(w + off).toBeLessThanOrEqual(46);
    }
  });
});

describe("kicker never repeats the headline", () => {
  const html = (b: typeof brand, kicker: string, text: string): string =>
    kineticType(b, { kicker, text }).html;
  it.each([
    [brand, "Fridays only", "Fresh roast every Friday in Dubai"],
    [brandAr, "كل جمعة", "تحميص طازج كل جمعة في دبي"],
    [brand, "Fresh", "Fresh roast every Friday"],
  ])("drops a repeating kicker (%#)", (b, kicker, text) => {
    expect(html(b, kicker, text)).not.toContain('id="kick"');
  });
  it("keeps a kicker that adds something", () => {
    expect(html(brand, "Small batch", "Fresh roast every Friday"))
      .toContain('id="kick"');
    expect(html(brandAr, "دفعات صغيرة", "تحميص طازج كل جمعة"))
      .toContain('id="kick"');
  });
});
