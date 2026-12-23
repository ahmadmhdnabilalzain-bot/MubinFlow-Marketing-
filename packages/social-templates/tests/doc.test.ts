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
  it("shades a bright photograph until the words read", async () => {
    const photo = path.join(path.dirname(out()), "white.png");
    // a one-pixel white picture
    fs.writeFileSync(photo, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB"
      + "CAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
    "base64"));
    const f = frame();
    f.picture = { source: "photo", box: { x: 0, y: 0, w: 1080, h: 1350 } };
    f.text.box = { x: 72, y: 80, w: 936, h: 400 };
    f.mark = { corner: "bottom-end", size: 32 };
    const r = await marketingRenderFrame({ frame: f, lang: "en", brand,
      copy, height: 1350, photo }, out());
    expect(r.faults).toEqual([]);
  }, 60_000);
  it("names words that do not fit their box", async () => {
    const f = frame();
    f.text.box.h = 90;
    expect((await draw(f)).faults.join()).toMatch(/do not fit/);
  }, 60_000);

  // 22 December: a long product name left the label no room beside it
  it("finds the example label a free place beside a long name", async () => {
    const file = path.join(path.dirname(out()), "s.png");
    await draw(frame(), "en").then((d) => fs.copyFileSync(d.file, file));
    for (const corner of ["top-start", "top-end", "bottom-start",
      "bottom-end"] as const) {
      const f = frame();
      f.mark = { corner, size: 44 };
      f.text.box = { x: 72, y: corner.startsWith("top") ? 220 : 72, w: 936,
        h: 420 };
      f.picture = { source: "screen:s", crop: [0, 0, 1, 0.5],
        box: { x: 72, y: 660, w: 936, h: 440 } };
      const d = await marketingRenderFrame({ frame: f, lang: "en",
        height: 1350, copy, brand: { ...brand, name: "Sample Company "
          + "Insurance Brokers" }, screens: [{ id: "s", file, shows: "a list",
          label: { en: "Example screen, made-up data", ar: "مثال" } }] },
      out());
      expect(d.faults.filter((x) => /label/.test(x)), corner).toEqual([]);
    }
  }, 90_000);
});
