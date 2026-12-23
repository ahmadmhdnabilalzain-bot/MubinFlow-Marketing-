// Every piece: markup and styles, motion limited to transform and
// opacity, both languages, hostile input kept out.
import { describe, expect, it } from "vitest";
import { clientGroupShown, clientLine, filedArabic }
  from "../../../org/client-arabic/lines";
import { UI_MOTION_IDS, animatedProperties, uiMotionPage, uiMotionPiece }
  from "../src/index";

describe("catalogue", () => {
  it("lists loaders, thinking, pill, orb, glow card and chart", () => {
    expect(UI_MOTION_IDS).toEqual(expect.arrayContaining(["loader-dots",
      "loader-bar", "loader-ring", "thinking", "assistant-pill", "orb",
      "glow-card", "chart-bars"]));
  });
  it("throws on an unknown id", () => {
    expect(() => uiMotionPiece("nope" as never)).toThrow(/unknown/);
  });
});

describe.each(UI_MOTION_IDS)("piece %s", (id) => {
  it("animates only transform and opacity", () => {
    const p = uiMotionPiece(id);
    const props = animatedProperties(p.css);
    expect(props.length).toBeGreaterThan(0);
    for (const k of props) expect(["transform", "opacity"]).toContain(k);
  });
  it("turns animation off for reduced motion", () => {
    expect(uiMotionPiece(id).css)
      .toContain("prefers-reduced-motion:reduce");
  });
  it("sets direction and language, left to right and right to left", () => {
    expect(uiMotionPiece(id, { lang: "en" }).html).toContain('dir="ltr"');
    const ar = uiMotionPiece(id, { lang: "ar" });
    const shown = clientGroupShown("motion.loading");
    expect(ar.html).toContain(shown ? 'dir="rtl"' : 'dir="ltr"');
    expect(ar.html).toContain(shown ? 'lang="ar"' : 'lang="en"');
  });
  it("has one root with the mfu class and no script", () => {
    const h = uiMotionPiece(id).html;
    expect(h).toMatch(/class="mfu[ "]/);
    expect(h).not.toMatch(/<script|on\w+=/i);
  });
  it("adds the still class on request", () => {
    expect(uiMotionPiece(id, { still: true }).html).toContain("mfu-still");
    expect(uiMotionPiece(id).html).not.toContain("mfu-still");
  });
});

describe("words and safety", () => {
  it("speaks Arabic in the thinking state and the pill", () => {
    expect(uiMotionPiece("thinking", { lang: "ar" }).html)
      .toContain(clientLine("motion.thinking").ar);
    expect(uiMotionPiece("assistant-pill", { lang: "ar" }).html)
      .toContain(clientLine("motion.askTheAssistant").ar);
    expect(filedArabic("motion.thinking")).toMatch(/[\u0600-\u06FF]/);
  });
  it("escapes a custom label", () => {
    const h = uiMotionPiece("thinking", { label: '<img onerror=x>"' }).html;
    expect(h).not.toContain("<img");
    expect(h).toContain("&lt;img");
  });
  it("refuses a hostile accent colour", () => {
    const h = uiMotionPiece("orb", { accent: 'red;}</style><script>' }).html;
    expect(h).toContain("--mfu-accent:#3b82f6");
    expect(h).not.toContain("<script");
    expect(uiMotionPiece("orb", { accent: "#0a7" }).html)
      .toContain("--mfu-accent:#0a7");
  });
  it("clamps chart values and keeps the UAE locale digits", () => {
    const h = uiMotionPiece("chart-bars",
      { lang: "ar", values: [250, -4, 50] }).html;
    expect(h).toContain("height:100%");
    expect(h).toContain("height:0%");
    expect(h).toContain(`${clientLine("motion.day.mon").ar} 50`);
  });
  it("builds a page with each piece once", () => {
    const page = uiMotionPage(["orb", "loader-ring"]);
    expect(page.match(/data-piece=/g)).toHaveLength(2);
    expect(page.match(/@keyframes mfu-spin/g)).toHaveLength(1);
  });
});
