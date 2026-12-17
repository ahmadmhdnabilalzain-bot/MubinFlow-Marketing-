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
      expect(p.html).toContain("assets/a.jpg");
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
