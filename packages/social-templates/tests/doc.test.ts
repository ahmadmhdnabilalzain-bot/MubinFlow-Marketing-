import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingCheckDoc, marketingChromiumReady, marketingRenderFrame }
  from "../src/index";
import type { MarketingDesignDoc, MarketingFrameDoc } from "../src/index";

const frame = (): MarketingFrameDoc => ({ ground: "dark",
  text: { box: { x: 72, y: 300, w: 936, h: 700 }, stack: [
    { slot: "headline", size: 120 }, { slot: "support", size: 36 }] },
  mark: { corner: "top-start", size: 34 } });
const doc = (f = frame()): MarketingDesignDoc => ({ v: 1, frames: [f] });
const want = { frames: 1, height: 1350, screens: [], photo: true };
const brand = { name: "Sample", colours: { ground: "#10151c",
  ink: "#f4f6f8", accent: "#f7c948" } };
const copy = { headline: "One clear idea", body: "A supporting line." };

describe("design document schema", () => {
  it("accepts a sound document", () => {
    expect(marketingCheckDoc(doc(), want)).toEqual([]);
  });
  it("refuses words outside the safe area and a weak hierarchy", () => {
    const f = frame();
    f.text.box.x = 10;
    f.text.stack[0]!.size = 64;
    const why = marketingCheckDoc(doc(f), want).join(" ");
    expect(why).toMatch(/safe area/);
    expect(why).toMatch(/at least 92 px/);
    expect(why).toMatch(/1.9 times/);
  });
  it("refuses a source it was not given and a wrong frame count", () => {
    const f = frame();
    f.picture = { source: "screen:nope", box: { x: 0, y: 0, w: 9, h: 9 } };
    expect(marketingCheckDoc(doc(f), want).join()).toMatch(/source/);
    expect(marketingCheckDoc(doc(), { ...want, frames: 3 }).join())
      .toMatch(/exactly 3 frames/);
  });
});

describe.skipIf(!marketingChromiumReady())("design document render", () => {
  const out = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), "d-")),
    "f.png");
  const draw = (f: MarketingFrameDoc, lang: "en" | "ar" = "en") =>
    marketingRenderFrame({ frame: f, lang, brand, height: 1350, copy:
      lang === "en" ? copy : { headline: "فكرة واحدة واضحة",
        body: "سطر داعم." } }, out());
  it("draws a sound frame in both languages with no fault", async () => {
    expect((await draw(frame())).faults).toEqual([]);
    expect((await draw(frame(), "ar")).faults).toEqual([]);
  }, 60_000);
  it("names words that cannot be read on their ground", async () => {
    const f = frame();
    f.ground = "light";
    f.text.stack[0]!.tone = "accent";
    expect((await draw(f)).faults.join()).toMatch(/to 1 against/);
  }, 60_000);
  it("names words that do not fit their box", async () => {
    const f = frame();
    f.text.box.h = 90;
    expect((await draw(f)).faults.join()).toMatch(/do not fit/);
  }, 60_000);
});
