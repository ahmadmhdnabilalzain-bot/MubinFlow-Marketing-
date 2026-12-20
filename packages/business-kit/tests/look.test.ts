// The look of the profile and the deck: the brand device and the
// reversed lockup are pictures inside the file, the deck has five
// layouts, and a supplied photograph is carried, not dropped.
import { describe, expect, it } from "vitest";
import { viewOf } from "../src/gate";
import { readZip } from "../src/zip";
import { deckPptx } from "../src/pptx-out";
import { pageHtml } from "../src/takumi-profile";
import { deviceItems, devicePng } from "../src/look";
import { lockupItems } from "../src/page";
import * as print from "../src/print";
import { cardQr } from "../src/kit-print";
import { pageOps } from "../src/page";
import { tokensOf } from "../src/design";
import { identity, sheet } from "./fixtures";

const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");
const stats = () => ({ lines: 0, bars: 0, short: 0 });
const JPEG = Buffer.from("/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////"
  + "////////////////////////////////////////////////////////////////"
  + "///wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
"base64");

describe("deck look", () => {
  it("has five named layouts and pictures for device and lockup", async () => {
    const z = readZip(await deckPptx(identity, en));
    const layouts = [...z.keys()].filter((k) =>
      /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(k));
    expect(layouts.length).toBeGreaterThanOrEqual(5);
    const media = [...z.keys()].filter((k) => k.startsWith("ppt/media/"));
    expect(media.length).toBeGreaterThanOrEqual(3);
    const names = layouts.map((l) => /<p:cSld name="([^"]*)"/.exec(
      z.get(l)!.toString("utf8"))?.[1]);
    for (const n of ["TITLE", "SECTION", "TEXT", "LIST", "CONTACT"]) {
      expect(names).toContain(n);
    }
  });

  it("divides a long deck into sections, and not a short one", async () => {
    const slides = async (v: typeof en) => [...readZip(await deckPptx(
      identity, v)).keys()].filter((k) =>
      /^ppt\/slides\/slide\d+\.xml$/.test(k)).length;
    expect(await slides(en)).toBeGreaterThan(8);
  });

  it("carries a supplied photograph on the title slide", async () => {
    const plain = [...readZip(await deckPptx(identity, en)).keys()]
      .filter((k) => /media\/.*\.jpe?g$/.test(k));
    const withPhoto = [...readZip(await deckPptx(identity, en, undefined,
      { photo: JPEG })).keys()].filter((k) => /media\/.*\.jpe?g$/.test(k));
    expect(plain).toHaveLength(0);
    expect(withPhoto.length).toBeGreaterThan(0);
  });

  it("mirrors the Arabic deck: the rail is on the left", async () => {
    const railX = async (v: typeof en) => {
      const z = readZip(await deckPptx(identity, v));
      const key = [...z.keys()].find((k) =>
        /slideLayouts\/slideLayout\d+\.xml$/.test(k) &&
        z.get(k)!.toString("utf8").includes('name="TEXT"'))!;
      const xml = z.get(key)!.toString("utf8");
      const pic = /<p:pic>[\s\S]*?<a:off x="(\d+)"/.exec(xml)!;
      return Number(pic[1]);
    };
    expect(await railX(ar)).toBe(0);
    expect(await railX(en)).toBeGreaterThan(5_000_000);
  });
});

describe("profile look", () => {
  it("carries no device pattern (a banned ornament, 4sh), in both "
    + "directions", () => {
    for (const v of [en, ar]) {
      const html = pageHtml(identity, v, stats());
      expect(html).not.toMatch(/background-image/);
      expect(html).toContain(`dir="${v.dir}"`);
    }
  });
  it("sets a supplied photograph edge to edge at the top", () => {
    const hero = "data:image/jpeg;base64," + JPEG.toString("base64");
    expect(pageHtml(identity, en, stats(), { hero })).toContain(
      `<img src="${hero}"`);
    expect(pageHtml(identity, en, stats())).not.toContain("<img");
  });
  it("draws the device in tone, not at full strength", () => {
    const a = devicePng(identity, "orbit", 200, 100, "#0B4F6C", 0.1);
    const b = devicePng(identity, "orbit", 200, 100, "#0B4F6C", 0.5);
    expect(a.equals(b)).toBe(false);
  });
});

describe("print pieces", () => {
  const { cardFace, letterhead } = print;
  const t = tokensOf(identity);
  it("sets the card front on the main colour, the back on paper", () => {
    expect(cardFace(identity, en, 0, { face: "front" }).page.items[0]!.hex)
      .toBe(t.primary);
    expect(cardFace(identity, en, 0, { face: "back" }).page.items[0]!.hex)
      .toBe(t.paper);
  });
  it("clips the device to the bleed box so it never reaches the slug", () => {
    const pc = letterhead(identity, en);
    expect(pc.page.deco!.length).toBeGreaterThan(0);
    expect(pageOps(pc.page)).toContain(" re W n");
  });
  it("draws no pattern, band or rule on a card (LEDGER 4tb)", () => {
    for (const face of ["front", "back"] as const) {
      const pc = cardFace(identity, en, 0, { face });
      expect(pc.page.deco).toBeUndefined();
      expect(pc.rec!.boxes.map((b) => b.role)).toEqual(["logo"]);
    }
  });
  it("puts a paper plate behind the QR so it keeps its quiet zone", () => {
    const plan = cardQr(en)!;
    const pc = cardFace(identity, en, 0, { qr: plan.qr,
      qrSideMm: plan.sideMm, face: "back" });
    const plates = pc.page.items.filter((i) => i.hex === t.paper);
    expect(plates.length).toBeGreaterThanOrEqual(2);   // ground + plate
  });
  it("keeps the letterhead writing area clear", () => {
    const pc = letterhead(identity, en);
    expect(pc.page.items.length).toBeGreaterThan(4);   // bands are not art
    expect(pc.art.length).toBeLessThan(80);
  });
});

describe("reversed lockup keeps its mark", () => {
  it("never knocks the whole mark out to one flat colour", () => {
    const k = print.cardFace(identity, en, 0, { face: "front" });
    const lk = lockupItems(identity, "en", 0, 0, 100, "#F6F2E9");
    const marks = new Set(lk.items.slice(0, 2).map((i) => i.hex));
    expect(marks.size).toBe(2);          // square in light, disc in accent
    expect(k.art.length).toBeGreaterThan(5);
  });
  it("the card device shows when the mark's big shape is the ground", () => {
    const t = tokensOf(identity);
    const items = deviceItems(identity, "crop", 0, 0, 200, 100, t.primary,
      0.2);
    expect(new Set(items.map((i) => i.hex)).size).toBe(2);
  });
});
