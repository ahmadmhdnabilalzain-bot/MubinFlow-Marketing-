// Right to left: the drifting wall never runs out of names, and the
// compare knob sits on its line.
import type { Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openView, startGallery } from "./harness";

let browser: Browser;
let file: string;
beforeAll(async () => { ({ file, browser } = await startGallery()); });
afterAll(async () => { await browser?.close(); });

const open = (only: string, lang: "en" | "ar") => openView(browser, file,
  { lang, mode: "light", width: 1024, only });

describe.each(["en", "ar"] as const)("in %s", (lang) => {
  it("the marquee covers its window all the way round", async () => {
    const p = await open("logo-marquee", lang);
    try {
      const gaps = await p.evaluate(() => {
        const view = document.querySelector(".mf-marquee-view")!;
        const track = view.querySelector(".mf-marquee-track")!;
        const run = track.getAnimations()[0]!;
        run.pause();
        const length = run.effect!.getTiming().duration as number;
        return [0, 0.25, 0.5, 0.75, 0.999].map((t) => {
          run.currentTime = t * length;
          const v = view.getBoundingClientRect();
          const r = track.getBoundingClientRect();
          return Math.max(0, r.left - v.left, v.right - r.right);
        });
      });
      for (const gap of gaps) expect(gap).toBeLessThan(2);
    } finally { await p.close(); }
  });
  it("the compare knob is centred on the line", async () => {
    const p = await open("before-after", lang);
    try {
      const off = await p.evaluate(() => {
        const line = document.querySelector(".mf-ba-line") as HTMLElement;
        const knob = getComputedStyle(line, "::after");
        const m = new DOMMatrix(knob.transform);
        const centre = parseFloat(knob.left) + m.m41
          + parseFloat(knob.width) / 2;
        return Math.abs(centre - line.clientWidth / 2);
      });
      expect(off).toBeLessThan(4);
    } finally { await p.close(); }
  });
});
